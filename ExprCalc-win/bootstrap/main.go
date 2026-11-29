// ExprCalc Bootstrap Installer
// Small Windows stub that downloads split parts of the full NSIS installer
// from the deploy host, verifies SHA-256, reassembles, and launches setup.
package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"time"
)

const defaultBase = "https://github.com/SZN-wq/calculator/releases/download/v26.2.16/"
const manifestName = "manifest.json"
const configName = "server.txt"

type Part struct {
	Name   string `json:"name"`
	Size   int64  `json:"size"`
	SHA256 string `json:"sha256"`
}

type Manifest struct {
	Schema    string `json:"schema"`
	Version   string `json:"version"`
	FileName  string `json:"fileName"`
	TotalSize int64  `json:"totalSize"`
	SHA256    string `json:"sha256"`
	PartCount int    `json:"partCount"`
	Parts     []Part `json:"parts"`
}

func main() {
	fmt.Println("============================================")
	fmt.Println("  ExprCalc Setup - Bootstrap Installer")
	fmt.Println("============================================")
	fmt.Println()

	base := resolveBase()
	fmt.Println("[1/5] Download source:", base)

	client := &http.Client{Timeout: 10 * time.Minute}

	// fetch manifest
	mf, err := fetchManifest(client, strings.TrimRight(base, "/")+"/"+manifestName)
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

	// download + verify each part
	fmt.Println("[2/5] Downloading parts...")
	buf := make([]byte, 0, mf.TotalSize)
	for i, p := range mf.Parts {
		b, err := fetchBytes(client, strings.TrimRight(base, "/")+"/"+p.Name)
		if err != nil {
			fail(fmt.Sprintf("download %s failed", p.Name), err)
		}
		if int64(len(b)) != p.Size {
			fail(fmt.Sprintf("size mismatch %s", p.Name), fmt.Errorf("got %d, want %d", len(b), p.Size))
		}
		if sum := sha256Hex(b); sum != p.SHA256 {
			fail(fmt.Sprintf("checksum mismatch %s", p.Name), fmt.Errorf("got %s, want %s", sum, p.SHA256))
		}
		buf = append(buf, b...)
		fmt.Printf("      part %d/%d  %s  OK\n", i+1, len(mf.Parts), p.Name)
	}

	// full checksum
	fmt.Println("[3/5] Verifying full package...")
	if int64(len(buf)) != mf.TotalSize {
		fail("full size mismatch", fmt.Errorf("got %d, want %d", len(buf), mf.TotalSize))
	}
	if sum := sha256Hex(buf); sum != mf.SHA256 {
		fail("full checksum mismatch", fmt.Errorf("got %s, want %s", sum, mf.SHA256))
	}
	fmt.Println("      SHA-256 OK")

	// write assembled installer
	fmt.Println("[4/5] Assembling installer...")
	out := filepath.Join(tmpDir, mf.FileName)
	if err := os.WriteFile(out, buf, 0755); err != nil {
		fail("cannot write installer", err)
	}
	fmt.Println("      Ready:", out)

	// launch setup
	fmt.Println("[5/5] Launching setup (silent install)...")
	if runtime.GOOS == "windows" {
		cmd := exec.Command(out, "/S")
		if err := cmd.Start(); err != nil {
			fail("cannot launch setup", err)
		}
		fmt.Println("      Setup started. This window will close in 3 seconds.")
		time.Sleep(3 * time.Second)
	} else {
		fmt.Println("      [test mode] setup launch skipped (not Windows)")
		fmt.Println("      Assembled file kept at:", out)
		time.Sleep(30 * time.Second) // keep file alive for inspection in test
	}
	fmt.Println()
	fmt.Println("Done.")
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

func fetchManifest(c *http.Client, url string) (*Manifest, error) {
	b, err := fetchBytes(c, url)
	if err != nil {
		return nil, err
	}
	var m Manifest
	if err := json.Unmarshal(b, &m); err != nil {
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

func fetchBytes(c *http.Client, url string) ([]byte, error) {
	resp, err := c.Get(url)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("HTTP %d", resp.StatusCode)
	}
	return io.ReadAll(resp.Body)
}

func sha256Hex(b []byte) string {
	s := sha256.Sum256(b)
	return hex.EncodeToString(s[:])
}

func fail(msg string, err error) {
	fmt.Println("ERROR:", msg)
	if err != nil {
		fmt.Println("       ", err)
	}
	fmt.Println("Press Enter to exit...")
	if runtime.GOOS == "windows" {
		fmt.Scanln()
	}
	os.Exit(1)
}
