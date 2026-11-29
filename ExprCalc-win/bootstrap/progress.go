package main

import "io"

// progressUI 是进度展示的跨平台抽象。
// Windows 下由原生窗口实现，其它平台（测试）由控制台实现。
type progressUI interface {
	// Update 更新进度：done 为已完成字节，total 为总字节，detail 为说明文字。
	Update(done, total int64, detail string)
	// Close 关闭进度展示。
	Close()
}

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
