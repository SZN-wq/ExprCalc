//go:build !windows

package main

import "fmt"

// 非 Windows 平台（测试用）：输出到控制台，便于本地验证下载/校验链路。
func userNotice(msg string) {
	fmt.Println("[UI]", msg)
}

func userError(msg string) {
	fmt.Println("[ERROR]", msg)
}

func userInfo(msg string) {
	fmt.Println("[INFO]", msg)
}

// 非 Windows 平台（测试用）：进度窗口简化为控制台进度行。
type consoleProgress struct{}

func createProgressUI(title string, total int64) progressUI {
	fmt.Println("[PROGRESS]", title)
	return &consoleProgress{}
}

func (p *consoleProgress) Update(done, total int64, detail string) {
	pct := 0
	if total > 0 {
		pct = int(done * 100 / total)
	}
	fmt.Printf("[PROGRESS] %d%%  %s\n", pct, detail)
}

func (p *consoleProgress) Close() {}
