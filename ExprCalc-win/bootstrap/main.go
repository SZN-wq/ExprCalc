// ExprCalc Bootstrap Installer
// Small Windows stub that downloads the full NSIS installer from GitHub
// Releases, verifies SHA-256 (per part + full), and launches the graphical
// setup wizard so the user can pick an install directory.
package main

import (
	"archive/zip"
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"
)

// 下载源改为个人网页的 calc/app/ 直链目录（manifest + 32 个 zip-split 分片 + 安装器同目录）。
// 保留 GitHub Release 作为备用源：主源清单拉取失败时自动回退。
const defaultBase = "https://shenzn.de5.net/calc/app/"
const fallbackBase = "https://github.com/SZN-wq/ExprCalc/releases/download/v26.2.24/"
const manifestName = "manifest.json"
const configName = "server.txt"

// activeProgress 为当前进度窗口（若有）；下载失败退出时也要关闭窗口。
var activeProgress progressUI

// 整体不再设 Client.Timeout：大文件在慢网下需要更长时间。
// 只在连接/握手/响应头阶段设超时，传输阶段用单文件超时 + 重试兜底。
const (
	partTimeout     = 20 * time.Minute // 单个文件的传输上限
	manifestTimeout = 2 * time.Minute  // manifest 很小，超时短一些
	maxRetries      = 3
	maxParallel     = 32 // 分片并行下载上限（32 片并发，慢链路聚合带宽更优）
	maxRedirects    = 5  // 与 EXE 的 httpGet 保持一致，防止跳转环路
)

type Part struct {
	Name   string `json:"name"`
	Size   int64  `json:"size"`
	SHA256 string `json:"sha256"`
}

type Manifest struct {
	Schema      string `json:"schema"`
	Version     string `json:"version"`
	Format      string `json:"format"`      // zip-split 表示分片拼成 zip 后再解压
	FileName    string `json:"fileName"`    // 拼接产物的逻辑名（.zip）
	InnerName   string `json:"innerName"`   // zip 内的可执行文件/安装包名
	InnerSize   int64  `json:"innerSize"`   // 解压后文件大小
	InnerSHA256 string `json:"innerSHA256"` // 解压后文件 SHA-256
	TotalSize   int64  `json:"totalSize"`   // 拼接后 zip 总大小
	SHA256      string `json:"sha256"`      // 拼接后 zip 的 SHA-256
	PartCount   int    `json:"partCount"`
	Parts       []Part `json:"parts"`
}

// isZipSplit 判断是否为「分卷压缩包」格式。
func (m *Manifest) isZipSplit() bool { return m.Format == "zip-split" || m.InnerSHA256 != "" }

func main() {
	fmt.Println("============================================")
	fmt.Println("  ExprCalc Setup - Bootstrap Installer")
	fmt.Println("============================================")
	fmt.Println()

	// 黑窗口已隐藏：下载过程较长，先用弹窗给用户明确预期，避免以为程序卡死。
	userNotice("正在联网下载「表达式计算」安装程序（约 77MB）。\n" +
		"网络较慢时可能需要几分钟，期间无需操作。\n" +
		"下载并校验完成后会自动打开安装向导，届时可以选择安装目录。")

	base := resolveBase()
	fmt.Println("[1/5] Download source:", base)

	// 下载 context：进度窗口点叉时通过 setCancelFunc 注入的 cancel 会中断它，
	// 让进行中的 io.Copy 立即返回，整个下载链路随之停止。
	downloadCtx, cancelDownload := context.WithCancel(context.Background())
	defer cancelDownload()
	setCancelFunc(cancelDownload)

	client := newHTTPClient()

	// fetch manifest（主源失败则自动回退到备用源）
	mf, err := fetchManifest(client, strings.TrimRight(base, "/")+"/"+manifestName)
	if err != nil && base == defaultBase {
		fmt.Println("      primary source failed, trying fallback:", fallbackBase)
		base = fallbackBase
		mf, err = fetchManifest(client, strings.TrimRight(base, "/")+"/"+manifestName)
	}
	if err != nil {
		fail("cannot load manifest", err)
	}
	fmt.Printf("      Product: %s  version %s\n", mf.Product(), mf.Version)
	fmt.Printf("      Full package: %s (%d bytes, %d parts)\n", mf.FileName, mf.TotalSize, mf.PartCount)

	// temp dir next to system temp
	tmpDir, err := os.MkdirTemp("", "calc-boot-")
	if err != nil {
		fail("cannot create temp dir", err)
	}
	defer os.RemoveAll(tmpDir)

	// 弹出进度窗口：下载分片时实时显示整体进度与当前分片。
	activeProgress = createProgressUI("正在下载安装程序 · 表达式计算", mf.TotalSize)
	defer func() {
		if activeProgress != nil {
			activeProgress.Close()
			activeProgress = nil
		}
	}()

	// 分片并行下载：实测串行约 30s、4 路并发约 8s，提速近 4 倍。
	// 每个分片独立下载到临时文件，全部完成后再按序号串行合并，保证最终字节顺序正确。
	fmt.Println("[2/5] Downloading parts in parallel...")
	prog := newProgressState(activeProgress, mf.TotalSize, len(mf.Parts), "正在并行下载分片…")

	type partResult struct {
		idx int
		err error
	}
	results := make([]error, len(mf.Parts))
	var wg sync.WaitGroup
	sem := make(chan struct{}, maxParallel) // 并发上限，避免开太多连接
	for i, p := range mf.Parts {
		wg.Add(1)
		sem <- struct{}{}
		go func(i int, p Part) {
			defer wg.Done()
			defer func() { <-sem }()
			partPath := filepath.Join(tmpDir, p.Name+".part")
			url := strings.TrimRight(base, "/") + "/" + p.Name
			results[i] = downloadPart(downloadCtx, client, url, partPath, p.Size, prog, i)
		}(i, p)
	}
	wg.Wait()

	// 汇总结果：取消优先，其次任何下载错误。
	if isCanceled() {
		canceledExit(tmpDir)
	}
	for i, err := range results {
		if err != nil {
			fail(fmt.Sprintf("下载 %s 失败（已重试 %d 次）\n请检查网络后重新运行安装器", mf.Parts[i].Name, maxRetries), err)
		}
	}

	// 串行合并 + 逐片校验 + 整体流式 SHA-256。
	// 分卷压缩包格式：先拼成完整 zip（archivePath），再解压出内层 EXE（out）。
	archivePath := filepath.Join(tmpDir, mf.FileName)
	fo, err := os.Create(archivePath)
	if err != nil {
		fail("cannot create archive file", err)
	}

	totalHash := sha256.New()
	for i, p := range mf.Parts {
		partPath := filepath.Join(tmpDir, p.Name+".part")
		gotSum, gotSize, err := hashAndSize(partPath)
		if err != nil {
			fail("cannot inspect downloaded part", err)
		}
		if gotSize != p.Size {
			fail(fmt.Sprintf("size mismatch %s", p.Name), fmt.Errorf("got %d, want %d", gotSize, p.Size))
		}
		if gotSum != p.SHA256 {
			fail(fmt.Sprintf("checksum mismatch %s", p.Name), fmt.Errorf("got %s, want %s", gotSum, p.SHA256))
		}
		pf, err := os.Open(partPath)
		if err != nil {
			fail("cannot open downloaded part", err)
		}
		_, err = io.Copy(io.MultiWriter(fo, totalHash), pf)
		pf.Close()
		os.Remove(partPath)
		if err != nil {
			fail("cannot assemble archive", err)
		}
		fmt.Printf("      part %d/%d  %s  OK\n", i+1, len(mf.Parts), p.Name)
	}
	if err := fo.Close(); err != nil {
		fail("cannot finalize archive file", err)
	}

	// full checksum（拼接产物的 SHA）
	fmt.Println("[3/5] Verifying full package...")
	if info, err := os.Stat(archivePath); err == nil && info.Size() != mf.TotalSize {
		fail("full size mismatch", fmt.Errorf("got %d, want %d", info.Size(), mf.TotalSize))
	}
	if sum := hex.EncodeToString(totalHash.Sum(nil)); sum != mf.SHA256 {
		fail("full checksum mismatch", fmt.Errorf("got %s, want %s", sum, mf.SHA256))
	}
	fmt.Println("      SHA-256 OK")

	// out 是最终要启动的安装包（默认即拼接产物；分卷格式下改为解压出的内层文件）。
	out := archivePath
	if mf.isZipSplit() {
		fmt.Println("[4/5] Extracting installer from archive...")
		if activeProgress != nil {
			activeProgress.Update(mf.TotalSize, mf.TotalSize, "正在解压安装程序…")
		}
		out = filepath.Join(tmpDir, mf.InnerName)
		if err := extractOne(archivePath, mf.InnerName, out); err != nil {
			fail("cannot extract installer from archive", err)
		}
		// 校验解压出的内层 EXE：大小 + SHA-256
		if info, err := os.Stat(out); err == nil && info.Size() != mf.InnerSize {
			fail("extracted file size mismatch", fmt.Errorf("got %d, want %d", info.Size(), mf.InnerSize))
		}
		sum, _, err := hashAndSize(out)
		if err != nil {
			fail("cannot inspect extracted file", err)
		}
		if sum != mf.InnerSHA256 {
			fail("extracted file checksum mismatch", fmt.Errorf("got %s, want %s", sum, mf.InnerSHA256))
		}
		fmt.Println("      extracted SHA-256 OK")
		os.Remove(archivePath) // 解压后 zip 不再需要
	} else {
		fmt.Println("[4/5] Assembling installer...")
	}
	if err := os.Chmod(out, 0755); err != nil {
		fail("cannot set installer permissions", err)
	}
	fmt.Println("      Ready:", out)

	// launch setup —— 不使用 /S 静默安装，启动 NSIS 图形安装向导，
	// 用户可在向导中自行选择安装目录。
	fmt.Println("[5/5] Launching setup wizard (interactive)...")
	if runtime.GOOS == "windows" {
		cmd := exec.Command(out)
		if err := cmd.Start(); err != nil {
			fail("cannot launch setup", err)
		}
		fmt.Println("      Setup wizard started.")
	} else {
		fmt.Println("      [test mode] setup launch skipped (not Windows)")
		fmt.Println("      Assembled file kept at:", out)
		time.Sleep(30 * time.Second) // keep file alive for inspection in test
	}
	fmt.Println()
	fmt.Println("Done.")
}

// extractOne 从 zip 中解压指定名字的条目到 destPath。
// 只取匹配 name 的第一个文件条目，忽略目录条目，避免 ZipSlip（用固定 destPath 而非条目路径）。
func extractOne(zipPath, name, destPath string) error {
	zr, err := zip.OpenReader(zipPath)
	if err != nil {
		return err
	}
	defer zr.Close()
	for _, f := range zr.File {
		if f.FileInfo().IsDir() || f.Name != name {
			continue
		}
		rc, err := f.Open()
		if err != nil {
			return err
		}
		dst, err := os.Create(destPath)
		if err != nil {
			rc.Close()
			return err
		}
		_, err = io.Copy(dst, rc)
		rc.Close()
		dst.Close()
		return err
	}
	return fmt.Errorf("entry %q not found in archive", name)
}

func (m *Manifest) Product() string {
	if s := m.Schema; s != "" {
		return "表达式计算"
	}
	return "表达式计算"
}

func resolveBase() string {
	exe, err := os.Executable()
	if err == nil {
		cfg := filepath.Join(filepath.Dir(exe), configName)
		if b, e := os.ReadFile(cfg); e == nil {
			s := strings.TrimSpace(string(b))
			if s != "" {
				if !strings.HasSuffix(s, "/") {
					s += "/"
				}
				return s
			}
		}
	}
	return defaultBase
}

// newHTTPClient 不设整体 Timeout：只在连接/握手/响应头阶段设限，
// 传输阶段由 getWithTimeout 按文件单独控制，慢网也能下完大文件。
// CheckRedirect 跟随 301/302/303/307/308，限制跳数，并在同源跳转且目标
// 未带 query 时继承初始 query（保住 sharecode），避免站点迁移后访问码丢失。
func newHTTPClient() *http.Client {
	tr := &http.Transport{
		Proxy: http.ProxyFromEnvironment,
		DialContext: (&net.Dialer{
			Timeout:   30 * time.Second,
			KeepAlive: 30 * time.Second,
		}).DialContext,
		TLSHandshakeTimeout:   30 * time.Second,
		ResponseHeaderTimeout: 60 * time.Second,
		IdleConnTimeout:       90 * time.Second,
	}
	return &http.Client{
		Transport: tr,
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if len(via) >= maxRedirects {
				return fmt.Errorf("too many redirects")
			}
			if req.URL.Scheme != "http" && req.URL.Scheme != "https" {
				return fmt.Errorf("unsupported protocol: %s", req.URL.Scheme)
			}
			if len(via) > 0 {
				first := via[0].URL
				if req.URL.Scheme == first.Scheme && req.URL.Host == first.Host && req.URL.RawQuery == "" && first.RawQuery != "" {
					req.URL.RawQuery = first.RawQuery
				}
			}
			return nil
		},
	}
}

// getWithTimeout 流式下载到 dst，单文件独立超时。
func getWithTimeout(c *http.Client, url string, timeout time.Duration, dst io.Writer) error {
	ctx, cancel := context.WithTimeout(context.Background(), timeout)
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return err
	}
	resp, err := c.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("HTTP %d", resp.StatusCode)
	}
	_, err = io.Copy(dst, resp.Body)
	return err
}

// downloadPart 带重试 + 断点续传地下载一个文件到 path。
// 每次重试从已下载字节处用 Range 继续，慢网超时不会前功尽弃。
// prog/idx 用于在下载过程中实时上报该分片进度（prog 可为 nil）。
func downloadPart(ctx context.Context, c *http.Client, url, path string, expectSize int64, prog *progressState, idx int) error {
	var lastErr error
	for attempt := 1; attempt <= maxRetries; attempt++ {
		if err := ctx.Err(); err != nil {
			return errCanceled
		}
		var have int64
		if st, err := os.Stat(path); err == nil {
			if st.Size() <= expectSize {
				have = st.Size()
			} else {
				// 异常大小，重新下载
				os.Remove(path)
			}
		}
		err := getRangeWithTimeout(ctx, c, url, partTimeout, path, have, prog, idx)
		if err == nil {
			return nil
		}
		if isCanceled() || ctx.Err() != nil {
			return errCanceled
		}
		lastErr = err
		fmt.Printf("      attempt %d/%d failed at %d/%d bytes: %v\n", attempt, maxRetries, have, expectSize, err)
		if attempt < maxRetries {
			// 重试退避也要能被取消打断，避免点叉后仍干等 2/4 秒。
			select {
			case <-time.After(time.Duration(attempt) * 2 * time.Second):
			case <-ctx.Done():
				return errCanceled
			}
		}
	}
	return lastErr
}

// getRangeWithTimeout 从 offset 处续传到 path；offset>0 时带 Range 头并追加写入。
// 下载过程中把字节流写入 progressWriter，实时驱动进度条。
func getRangeWithTimeout(parent context.Context, c *http.Client, url string, timeout time.Duration, path string, offset int64, prog *progressState, idx int) error {
	ctx, cancel := context.WithTimeout(parent, timeout)
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return err
	}
	if offset > 0 {
		req.Header.Set("Range", fmt.Sprintf("bytes=%d-", offset))
	}
	resp, err := c.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return fmt.Errorf("HTTP %d", resp.StatusCode)
	}
	// 206 表示服务器接受了 Range：追加续传；其它 2xx（含忽略 Range 的 200）从头覆盖。
	mode := os.O_WRONLY | os.O_CREATE
	startDone := offset
	if resp.StatusCode == http.StatusPartialContent {
		mode |= os.O_APPEND
	} else {
		mode |= os.O_TRUNC
		startDone = 0 // 从头开始，进度基线归零
	}
	f, err := os.OpenFile(path, mode, 0644)
	if err != nil {
		return err
	}
	if prog != nil {
		pw := &progressWriter{w: f, ps: prog, idx: idx, base: startDone}
		_, err = io.Copy(pw, resp.Body)
	} else {
		_, err = io.Copy(f, resp.Body)
	}
	f.Close()
	return err
}

func fetchManifest(c *http.Client, url string) (*Manifest, error) {
	var buf bytes.Buffer
	if err := getWithTimeout(c, url, manifestTimeout, &buf); err != nil {
		return nil, err
	}
	var m Manifest
	if err := json.Unmarshal(buf.Bytes(), &m); err != nil {
		return nil, err
	}
	if m.Schema != "CALCBOOT1" {
		return nil, fmt.Errorf("unexpected schema: %s", m.Schema)
	}
	if m.PartCount != len(m.Parts) {
		return nil, fmt.Errorf("partCount mismatch: %d vs %d", m.PartCount, len(m.Parts))
	}
	return &m, nil
}

func hashAndSize(path string) (sum string, size int64, err error) {
	f, err := os.Open(path)
	if err != nil {
		return "", 0, err
	}
	defer f.Close()
	h := sha256.New()
	size, err = io.Copy(h, f)
	if err != nil {
		return "", 0, err
	}
	return hex.EncodeToString(h.Sum(nil)), size, nil
}

// canceledExit 用户主动取消下载时的干净退出：关闭进度窗口、删除临时文件，
// 不弹错误框。os.Exit 不会运行 defer，因此这里显式清理。
func canceledExit(tmpDir string) {
	if activeProgress != nil {
		activeProgress.Close()
		activeProgress = nil
	}
	os.RemoveAll(tmpDir)
	fmt.Println("      Download canceled by user.")
	os.Exit(0)
}

func fail(msg string, err error) {
	detail := msg
	if err != nil {
		detail += "\n" + err.Error()
	}
	fmt.Println("ERROR:", detail)
	// 先关掉进度窗口，再弹出错误框，避免错误时残留一个卡住的进度窗口。
	if activeProgress != nil {
		activeProgress.Close()
		activeProgress = nil
	}
	// 黑窗口已隐藏：Windows 下用弹窗显示错误，非 Windows 测试模式仍输出到控制台。
	userError(detail)
	os.Exit(1)
}
