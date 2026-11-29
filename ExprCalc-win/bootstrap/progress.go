package main

import (
	"context"
	"errors"
	"io"
	"sync"
	"sync/atomic"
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
}

func newProgressState(ui progressUI, total int64, partCount int, detail string) *progressState {
	return &progressState{ui: ui, total: total, parts: make([]int64, partCount), detail: detail}
}

// setPart 覆写第 idx 个分片的已完成字节数（含断点续传的起始偏移），并刷新整体进度。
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
	s.ui.Update(sum, s.total, s.detail)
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
