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
	// 极小概率：窗口在注入前已请求取消，这里补一次 cancel。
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

// progressWriter 包装 io.Writer：每写入一批字节就按 base 偏移上报整体进度。
// base 是本分片之前已完成的字节数，用于把分片内进度换算成整体进度。
type progressWriter struct {
	w      io.Writer
	prog   progressUI
	base   int64 // 本分片开始前的整体完成字节
	total  int64 // 整体总字节
	detail string
	done   int64 // 本分片已写入字节（含断点续传的起始 offset）
}

func (pw *progressWriter) Write(p []byte) (int, error) {
	n, err := pw.w.Write(p)
	if n > 0 {
		pw.done += int64(n)
		pw.prog.Update(pw.base+pw.done, pw.total, pw.detail)
	}
	return n, err
}
