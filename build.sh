#!/usr/bin/env bash
set -euo pipefail

# 工具版本固定在此处, 升级时同步修改并在本地验证构建
GO_VERSION="1.27.5"
HUGO_VERSION="0.173.0"
LOCAL_BIN="${HOME}/.local"
DOWNLOAD_DIR="$(mktemp -d)"

cleanup() {
  rm -rf "$DOWNLOAD_DIR"
}
trap cleanup EXIT

mkdir -p "$LOCAL_BIN/hugo"
curl -fsSL -o "$DOWNLOAD_DIR/go.tar.gz" "https://go.dev/dl/go${GO_VERSION}.linux-amd64.tar.gz"
tar -C "$LOCAL_BIN" -xf "$DOWNLOAD_DIR/go.tar.gz"
export PATH="$LOCAL_BIN/go/bin:$PATH"

curl -fsSL -o "$DOWNLOAD_DIR/hugo.tar.gz" "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_${HUGO_VERSION}_linux-amd64.tar.gz"
tar -C "$LOCAL_BIN/hugo" -xf "$DOWNLOAD_DIR/hugo.tar.gz"
export PATH="$LOCAL_BIN/hugo:$PATH"

printf 'Go: '
go version
printf 'Hugo: '
hugo version

hugo build --gc --minify
