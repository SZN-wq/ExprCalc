package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"sync"
	"sync/atomic"
	"time"
)

// progressUI 是进度展示的跨平台抽象。
// Windows 下由原生窗口实现，其它平台（测试）由控制台实现。
type progressUI interface {
	// Update 更新进度：done 为已完成字节，total 为总字节，detail 为说明文字。
	Update(done, total int64, detail string)
	// Close 关闭进度展示。
	Close()
}

// ---- 用户取消（进度窗口的关闭按钮）----
// 进度窗口运行在独立的 Win32 消息线程上，下载循环运行在主 goroutine。
// 这些状态在两者之间共享，必须并发安全。
var (
	userCanceled atomic.Bool
	cancelMu     sync.Mutex
	cancelFn     context.CancelFunc // 由 main 注入，指向下载 context 的 cancel
	errCanceled  = errors.New("user canceled download")
)

// setCancelFunc 注入下载 context 的取消函数，供点叉时中断 HTTP 请求。
func setCancelFunc(fn context.CancelFunc) {
	cancelMu.Lock()
	cancelFn = fn
	cancelMu.Unlock()
	if userCanceled.Load() && fn != nil {
		fn()
	}
}

// requestCancel 由进度窗口关闭按钮调用：标记取消并中断进行中的 HTTP 下载。
func requestCancel() {
	if !userCanceled.CompareAndSwap(false, true) {
		return // 只触发一次
	}
	cancelMu.Lock()
	fn := cancelFn
	cancelMu.Unlock()
	if fn != nil {
		fn()
	}
}

func isCanceled() bool { return userCanceled.Load() }

// progressState 是并发安全的进度聚合器。
// 分片并行下载时，每个分片占用一个独立进度槽；重试时覆写该槽而非累加，
// 避免重复计数。整体进度 = 所有槽之和。
type progressState struct {
	ui     progressUI
	total  int64
	parts  []int64 // 每个分片当前已完成字节，索引对应分片序号
	detail string
	mu     sync.Mutex // 串行化 UI 更新，避免多线程同时 SendMessage

	// 速度统计：200ms 采样窗口 + 指数平滑，避免数字剧烈跳动。
	lastBytes int64
	lastTime  time.Time
	speed     float64 // 字节/秒，平滑后
	started   bool
}

func newProgressState(ui progressUI, total int64, partCount int, detail string) *progressState {
	return &progressState{ui: ui, total: total, parts: make([]int64, partCount), detail: detail}
}

// formatSpeed 把字节/秒格式化为易读的速度字符串。
func formatSpeed(bps float64) string {
	if bps >= 1<<20 {
		return fmt.Sprintf("%.1f MB/s", bps/(1<<20))
	}
	if bps >= 1<<10 {
		return fmt.Sprintf("%.0f KB/s", bps/(1<<10))
	}
	if bps > 0 {
		return fmt.Sprintf("%.0f B/s", bps)
	}
	return "计算中…"
}

// setPart 覆写第 idx 个分片的已完成字节数（含断点续传的起始偏移），并刷新整体进度与速度。
func (s *progressState) setPart(idx int, bytes int64) {
	if s == nil || s.ui == nil {
		return
	}
	s.mu.Lock()
	s.parts[idx] = bytes
	var sum int64
	for _, v := range s.parts {
		sum += v
	}

	// 计算实时速度：采样间隔至少 200ms，用 EMA 平滑。
	now := time.Now()
	if !s.started {
		s.started = true
		s.lastBytes = sum
		s.lastTime = now
	} else if dt := now.Sub(s.lastTime); dt >= 200*time.Millisecond {
		inst := float64(sum-s.lastBytes) / dt.Seconds()
		if inst < 0 {
			inst = 0
		}
		if s.speed == 0 {
			s.speed = inst
		} else {
			s.speed = s.speed*0.6 + inst*0.4 // EMA：历史占 6 成，平滑抖动
		}
		s.lastBytes = sum
		s.lastTime = now
	}

	detail := s.detail
	if s.speed > 0 {
		detail = fmt.Sprintf("%s · %s", s.detail, formatSpeed(s.speed))
	}
	s.ui.Update(sum, s.total, detail)
	s.mu.Unlock()
}

// progressWriter 包装 io.Writer：写入时更新所属分片的进度槽。
type progressWriter struct {
	w    io.Writer
	ps   *progressState
	idx  int   // 分片序号
	base int64 // 分片起始已完成字节（断点续传偏移）
	done int64 // 本分片本次下载已写入字节
}

func (pw *progressWriter) Write(p []byte) (int, error) {
	n, err := pw.w.Write(p)
	if n > 0 {
		pw.done += int64(n)
		if pw.ps != nil {
			pw.ps.setPart(pw.idx, pw.base+pw.done)
		}
	}
	return n, err
}
