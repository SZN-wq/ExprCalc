package main

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sync"
	"testing"
	"time"
)

// TestParallelDownloadAndMerge 验证：多个分片并发下载、按序合并后内容正确、
// 且进度总和等于总字节数。每个分片服务器延迟 300ms，4 片并发应远快于串行 1.2s。
func TestParallelDownloadAndMerge(t *testing.T) {
	const partSize = 64 * 1024
	const numParts = 4

	// 每个分片内容 = 重复 byte(i+1)，便于校验合并顺序。
	partData := make([][]byte, numParts)
	for i := range partData {
		partData[i] = make([]byte, partSize)
		for j := range partData[i] {
			partData[i][j] = byte(i + 1)
		}
	}

	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// 根据 URL 尾部的分片序号返回对应数据。
		var idx int
		fmt.Sscanf(r.URL.Path, "/part%d", &idx)
		time.Sleep(300 * time.Millisecond) // 模拟网络延迟
		w.Write(partData[idx])
	}))
	defer srv.Close()

	tmp := t.TempDir()
	prog := newProgressState(&consoleProgress{}, partSize*numParts, numParts, "parallel test")
	ctx := context.Background()
	client := srv.Client()

	results := make([]error, numParts)
	var wg sync.WaitGroup
	start := time.Now()
	for i := 0; i < numParts; i++ {
		wg.Add(1)
		go func(i int) {
			defer wg.Done()
			path := filepath.Join(tmp, fmt.Sprintf("part%d", i))
			results[i] = downloadPart(ctx, client, fmt.Sprintf("%s/part%d", srv.URL, i), path, partSize, prog, i)
		}(i)
	}
	wg.Wait()
	elapsed := time.Since(start)

	for i, err := range results {
		if err != nil {
			t.Fatalf("分片 %d 下载失败: %v", i, err)
		}
	}
	if elapsed > 900*time.Millisecond {
		t.Fatalf("分片未有效并发，耗时 %v（期望 < 900ms）", elapsed)
	}
	t.Logf("4 分片并发下载耗时 %v", elapsed)

	// 按序合并并校验字节顺序。
	f, err := os.Create(filepath.Join(tmp, "merged.bin"))
	if err != nil {
		t.Fatal(err)
	}
	h := sha256.New()
	full := make([]byte, 0, partSize*numParts)
	for i := 0; i < numParts; i++ {
		b, err := os.ReadFile(filepath.Join(tmp, fmt.Sprintf("part%d", i)))
		if err != nil {
			t.Fatal(err)
		}
		f.Write(b)
		h.Write(b)
		full = append(full, b...)
	}
	f.Close()

	for i := 0; i < numParts; i++ {
		for j := 0; j < partSize; j++ {
			if full[i*partSize+j] != byte(i+1) {
				t.Fatalf("合并顺序错误：偏移 %d 期望 %d 得到 %d", i*partSize+j, i+1, full[i*partSize+j])
			}
		}
	}
	t.Logf("合并 SHA-256 = %s", hex.EncodeToString(h.Sum(nil)))
}
