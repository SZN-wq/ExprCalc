//go:build windows

package main

import (
	"fmt"
	"runtime"
	"sync"
	"syscall"
	"unsafe"
)

var (
	user32   = syscall.NewLazyDLL("user32.dll")
	kernel32 = syscall.NewLazyDLL("kernel32.dll")
	comctl32 = syscall.NewLazyDLL("comctl32.dll")

	procMessageBoxW        = user32.NewProc("MessageBoxW")
	procRegisterClassExW   = user32.NewProc("RegisterClassExW")
	procCreateWindowExW    = user32.NewProc("CreateWindowExW")
	procShowWindow         = user32.NewProc("ShowWindow")
	procUpdateWindow       = user32.NewProc("UpdateWindow")
	procGetMessageW        = user32.NewProc("GetMessageW")
	procTranslateMessage   = user32.NewProc("TranslateMessage")
	procDispatchMessageW   = user32.NewProc("DispatchMessageW")
	procDefWindowProcW     = user32.NewProc("DefWindowProcW")
	procPostQuitMessage    = user32.NewProc("PostQuitMessage")
	procPostMessageW       = user32.NewProc("PostMessageW")
	procSendMessageW       = user32.NewProc("SendMessageW")
	procSetWindowTextW     = user32.NewProc("SetWindowTextW")
	procDestroyWindow      = user32.NewProc("DestroyWindow")
	procGetModuleHandleW   = kernel32.NewProc("GetModuleHandleW")
	procLoadCursorW        = user32.NewProc("LoadCursorW")
	procInitCommonControls = comctl32.NewProc("InitCommonControls")
)

const (
	mbOK        = 0x00000000
	mbIconError = 0x00000010
	mbIconInfo  = 0x00000040

	wsOverlapped = 0x00000000
	wsCaption    = 0x00C00000
	wsSysMenu    = 0x00080000
	wsChild      = 0x40000000
	wsVisible    = 0x10000000

	wmDestroy = 0x0002
	wmClose   = 0x0010
	wmApp     = 0x8000 // 自身主动关闭窗口用的自定义消息

	pbmSetRange32 = 0x0406
	pbmSetPos     = 0x0402

	swShow    = 5
	idcArrow  = 32512
	className = "ExprCalcBootstrapProgress"
)

type wndClassExW struct {
	CbSize        uint32
	Style         uint32
	LpfnWndProc   uintptr
	CbClsExtra    int32
	CbWndExtra    int32
	HInstance     uintptr
	HIcon         uintptr
	HCursor       uintptr
	HbrBackground uintptr
	LpszMenuName  *uint16
	LpszClassName *uint16
	HIconSm       uintptr
}

type point struct {
	X int32
	Y int32
}

type msg struct {
	HWnd    uintptr
	Message uint32
	WParam  uintptr
	LParam  uintptr
	Time    uint32
	Pt      point
}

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
// 避免用户以为程序无响应。确认后开始下载，随后由进度窗口实时显示下载进度。
func userNotice(msg string) {
	showMessageBox(msg, "表达式计算 · 安装程序", mbOK|mbIconInfo)
}

func userError(msg string) {
	showMessageBox(msg, "表达式计算 · 安装程序", mbOK|mbIconError)
}

func userInfo(msg string) {
	showMessageBox(msg, "表达式计算 · 安装程序", mbOK|mbIconInfo)
}

// ---------------- 进度窗口 ----------------

// winProgress 是一个原生 Win32 窗口：顶部文字显示当前分片，中间是进度条。
// 窗口在独立线程上跑消息循环；下载线程通过 SendMessage 跨线程更新控件。
type winProgress struct {
	hwnd      uintptr
	bar       uintptr
	label     uintptr
	ready     chan struct{}
	done      chan struct{}
	closeOnce sync.Once
}

func progressWndProc(hwnd, umsg, wparam, lparam uintptr) uintptr {
	switch umsg {
	case wmDestroy:
		procPostQuitMessage.Call(0)
		return 0
	case wmClose:
		// 用户点叉：通知下载线程取消并中断 HTTP 请求，然后真正销毁窗口。
		// requestCancel 是并发安全的（atomic + context.CancelFunc），可从消息线程调用。
		requestCancel()
		procDestroyWindow.Call(hwnd)
		return 0
	case wmApp:
		procDestroyWindow.Call(hwnd)
		return 0
	}
	ret, _, _ := procDefWindowProcW.Call(hwnd, uintptr(umsg), wparam, lparam)
	return ret
}

var progressWndProcCB = syscall.NewCallback(progressWndProc)

// createProgressUI 创建并显示进度窗口。调用方负责在结束时调用 Close。
func createProgressUI(title string, total int64) progressUI {
	p := &winProgress{ready: make(chan struct{}), done: make(chan struct{})}
	go p.eventLoop(title)
	<-p.ready
	p.Update(0, total, "准备下载…")
	return p
}

func (p *winProgress) eventLoop(title string) {
	// Win32 窗口的创建与消息循环必须在同一线程，锁住 OS 线程防止 Go 调度切换。
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()

	// 初始化通用控件，确保 msctls_progress32 进度条类可用。
	procInitCommonControls.Call()

	hInst, _, _ := procGetModuleHandleW.Call(0)
	cls, _ := syscall.UTF16PtrFromString(className)
	cursor, _, _ := procLoadCursorW.Call(0, idcArrow)
	wc := wndClassExW{
		CbSize:        uint32(unsafe.Sizeof(wndClassExW{})),
		LpfnWndProc:   progressWndProcCB,
		HInstance:     hInst,
		HCursor:       cursor,
		HbrBackground: 6, // COLOR_WINDOW + 1
		LpszClassName: cls,
	}
	procRegisterClassExW.Call(uintptr(unsafe.Pointer(&wc)))

	t, _ := syscall.UTF16PtrFromString(title)
	hwnd, _, _ := procCreateWindowExW.Call(
		0,
		uintptr(unsafe.Pointer(cls)),
		uintptr(unsafe.Pointer(t)),
		wsOverlapped|wsCaption|wsSysMenu,
		120, 120, 480, 132,
		0, 0, hInst, 0,
	)
	p.hwnd = hwnd

	staticCls, _ := syscall.UTF16PtrFromString("Static")
	hint, _ := syscall.UTF16PtrFromString("准备下载…")
	p.label, _, _ = procCreateWindowExW.Call(
		0, uintptr(unsafe.Pointer(staticCls)), uintptr(unsafe.Pointer(hint)),
		wsChild|wsVisible, 14, 14, 440, 22, hwnd, 0, hInst, 0)

	barCls, _ := syscall.UTF16PtrFromString("msctls_progress32")
	p.bar, _, _ = procCreateWindowExW.Call(
		0, uintptr(unsafe.Pointer(barCls)), 0,
		wsChild|wsVisible, 14, 46, 440, 24, hwnd, 0, hInst, 0)
	procSendMessageW.Call(p.bar, pbmSetRange32, 0, 100)
	procSendMessageW.Call(p.bar, pbmSetPos, 0, 0)

	procShowWindow.Call(hwnd, swShow)
	procUpdateWindow.Call(hwnd)
	close(p.ready)

	var m msg
	for {
		r, _, _ := procGetMessageW.Call(uintptr(unsafe.Pointer(&m)), 0, 0, 0)
		if int32(r) <= 0 { // 0 = WM_QUIT, -1 = 错误：都退出循环
			break
		}
		procTranslateMessage.Call(uintptr(unsafe.Pointer(&m)))
		procDispatchMessageW.Call(uintptr(unsafe.Pointer(&m)))
	}
	close(p.done)
}

func (p *winProgress) Update(done, total int64, detail string) {
	// 取消后窗口可能已被销毁，不再向失效句柄发消息。
	if isCanceled() {
		return
	}
	pct := 0
	if total > 0 {
		pct = int(done * 100 / total)
	}
	if pct < 0 {
		pct = 0
	}
	if pct > 100 {
		pct = 100
	}
	procSendMessageW.Call(p.bar, pbmSetPos, uintptr(pct), 0)
	text := fmt.Sprintf("%s  (%d%%)", detail, pct)
	t, _ := syscall.UTF16PtrFromString(text)
	procSetWindowTextW.Call(p.label, uintptr(unsafe.Pointer(t)))
}

func (p *winProgress) Close() {
	p.closeOnce.Do(func() {
		if p.hwnd != 0 {
			procPostMessageW.Call(p.hwnd, wmApp, 0, 0)
			<-p.done
		}
	})
}
