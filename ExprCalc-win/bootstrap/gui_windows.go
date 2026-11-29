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

// userNotice: 黑窗口已隐藏，下载前用信息弹窗告知用户正在联网下载、需要等待，
// 避免用户以为程序无响应。确认后开始下载，完成后自动弹出图形安装向导。
func userNotice(msg string) {
	showMessageBox(msg, "表达式计算 · 安装程序", mbOK|mbIconInfo)
}

func userError(msg string) {
	showMessageBox(msg, "表达式计算 · 安装程序", mbOK|mbIconError)
}

func userInfo(msg string) {
	showMessageBox(msg, "表达式计算 · 安装程序", mbOK|mbIconInfo)
}
