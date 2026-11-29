package main

import (
	"context"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"
)

// TestCancelInterruptsDownload 验证"点叉"链路：requestCancel 会中断进行中的
// HTTP 下载，downloadPart 立即返回 errCanceled 而不继续重试。
func TestCancelInterruptsDownload(t *testing.T) {
	// 慢速服务器：声称 100MB，实际每次只发 32KB 并 flush，让 io.Copy 持续阻塞。
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Length", "104857600")
		buf := make([]byte, 32*1024)
		for i := 0; i < 200; i++ {
			if _, err := w.Write(buf); err != nil {
				return
			}
			if f, ok := w.(http.Flusher); ok {
				f.Flush()
			}
			time.Sleep(20 * time.Millisecond)
		}
	}))
	defer srv.Close()

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	setCancelFunc(cancel)

	path := filepath.Join(t.TempDir(), "part.bin")
	prog := newProgressState(&consoleProgress{}, 104857600, 1, "test")
	done := make(chan error, 1)
	go func() {
		done <- downloadPart(ctx, srv.Client(), srv.URL, path, 104857600, prog, 0)
	}()

	// 等下载开始后再模拟点叉。
	time.Sleep(250 * time.Millisecond)
	started := time.Now()
	requestCancel()

	select {
	case err := <-done:
		if err != errCanceled {
			t.Fatalf("期望 errCanceled，实际得到 %v", err)
		}
		if elapsed := time.Since(started); elapsed > 3*time.Second {
			t.Fatalf("取消响应过慢: %v", elapsed)
		}
		t.Logf("取消在 %v 内生效", time.Since(started))
	case <-time.After(5 * time.Second):
		t.Fatal("点叉后下载未停止")
	}
}
