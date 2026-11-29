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
