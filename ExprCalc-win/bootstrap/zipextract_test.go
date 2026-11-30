package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"os"
	"path/filepath"
	"testing"
)

// TestExtractOneFromSplitZip 验证「分卷压缩包」核心链路：
// 完整 zip 按字节切两片 → 拼接还原 → extractOne 解压出内层 EXE → SHA 与原始一致。
func TestExtractOneFromSplitZip(t *testing.T) {
	// 1. 构造模拟 EXE 内容（不可重复，便于校验）
	exe := make([]byte, 512*1024)
	for i := range exe {
		exe[i] = byte((i * 31) & 0xff)
	}
	exeSHA := sha256.Sum256(exe)
	innerName := "ExprCalc_Setup.exe"

	// 2. 打成完整 zip
	var zbuf bytes.Buffer
	zw := zip.NewWriter(&zbuf)
	w, err := zw.Create(innerName)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := w.Write(exe); err != nil {
		t.Fatal(err)
	}
	if err := zw.Close(); err != nil {
		t.Fatal(err)
	}
	zipData := zbuf.Bytes()

	// 3. 按字节切两片再拼接（模拟分卷下载后合并）
	cut := len(zipData) / 2
	merged := append(append([]byte{}, zipData[:cut]...), zipData[cut:]...)
	if !bytes.Equal(merged, zipData) {
		t.Fatal("分卷拼接未能还原完整 zip")
	}

	// 4. 写入临时 zip 并解压
	tmp := t.TempDir()
	zipPath := filepath.Join(tmp, "merged.zip")
	if err := os.WriteFile(zipPath, merged, 0644); err != nil {
		t.Fatal(err)
	}
	dest := filepath.Join(tmp, innerName)
	if err := extractOne(zipPath, innerName, dest); err != nil {
		t.Fatalf("解压失败: %v", err)
	}

	// 5. 校验解压出的字节与 SHA
	got, err := os.ReadFile(dest)
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(got, exe) {
		t.Fatal("解压出的内容与原始 EXE 不一致")
	}
	gotSHA := sha256.Sum256(got)
	if hex.EncodeToString(gotSHA[:]) != hex.EncodeToString(exeSHA[:]) {
		t.Fatalf("SHA 不匹配: got %x want %x", gotSHA, exeSHA)
	}
	t.Logf("分卷拼接 + 解压 + SHA 校验通过，EXE %d 字节", len(got))
}

// TestExtractOneMissingEntry 验证 zip 内找不到目标条目时返回错误（防静默成功）。
func TestExtractOneMissingEntry(t *testing.T) {
	var zbuf bytes.Buffer
	zw := zip.NewWriter(&zbuf)
	w, _ := zw.Create("other.txt")
	w.Write([]byte("x"))
	zw.Close()
	tmp := t.TempDir()
	zipPath := filepath.Join(tmp, "a.zip")
	os.WriteFile(zipPath, zbuf.Bytes(), 0644)
	if err := extractOne(zipPath, "missing.exe", filepath.Join(tmp, "out")); err == nil {
		t.Fatal("期望找不到条目时报错，实际未报错")
	}
}
