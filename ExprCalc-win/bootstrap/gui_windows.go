//go:build windows

package main

import (
	"syscall"
	"unsafe"
)

var (
	user32          = syscall.NewLazyDLL("user32.dll")
	procMessageBoxW = user32.NewProc("MessageBoxW")
)

const (
	mbOK        = 0x00000000
	mbIconError = 0x00000010
	mbIconInfo  = 0x00000040
)

func showMessageBox(text, title string, flags uint32) {
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString(title)
	procMessageBoxW.Call(
		0,
		uintptr(unsafe.Pointer(t)),
		uintptr(unsafe.Pointer(c)),
		uintptr(flags),
	)
}

// userNotice: 下载过程静默进行（黑窗口已隐藏），仅在出错时用弹窗反馈。
// 下载完成后会自动弹出 NSIS 图形安装向导，用户可在向导中选择安装目录。
func userNotice(msg string) {
	// 静默：不打断用户
}

func userError(msg string) {
	showMessageBox(msg, "表达式计算 · 安装程序", mbOK|mbIconError)
}

func userInfo(msg string) {
	showMessageBox(msg, "表达式计算 · 安装程序", mbOK|mbIconInfo)
}
