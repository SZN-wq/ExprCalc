package main

import (
	"fmt"
	"strings"
	"testing"
	"time"
)

// captureUI 捕获最后一次 Update 的文本，用于断言速度显示。
type captureUI struct{ last string }

func (c *captureUI) Update(done, total int64, detail string) { c.last = detail }
func (c *captureUI) Close()                                  {}

func TestFormatSpeed(t *testing.T) {
	cases := map[float64]string{
		5 * 1024 * 1024: "5.0 MB/s",
		512 * 1024:      "512 KB/s",
		0:               "计算中…",
	}
	for bps, want := range cases {
		if got := formatSpeed(bps); got != want {
			t.Errorf("formatSpeed(%v) = %q, want %q", bps, got, want)
		}
	}
}

// TestSpeedAppearsInDetail 验证速度经采样后拼进显示文本（至少 200ms 采样窗口）。
func TestSpeedAppearsInDetail(t *testing.T) {
	ui := &captureUI{}
	ps := newProgressState(ui, 100<<20, 1, "正在下载")
	ps.setPart(0, 0)
	time.Sleep(250 * time.Millisecond)
	ps.setPart(0, 4<<20) // 250ms 内下了 4MB ≈ 16MB/s

	if !strings.Contains(ui.last, "/s") {
		t.Fatalf("显示文本未包含速度: %q", ui.last)
	}
	fmt.Println("速度显示示例:", ui.last)
}
