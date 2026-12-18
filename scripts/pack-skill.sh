#!/usr/bin/env bash
# 归档并打包 skill：源文件存进本仓库 skills/<名称>/（随 git 留档、积累），
# 再打成可下载的 .skill 包（Claude 的 skill 包格式，内容就是 zip）放到 public/downloads/，
# 之后 ./deploy.sh 即可通过 https://www.mengkai.ren/downloads/<名称>.skill 下载。
# Claude 可直接导入；用 unzip 解压（或改后缀为 .zip）后，放进任意 agent 的 skill 目录也能用。
#
# 用法：scripts/pack-skill.sh <skill 目录>   把外部目录（如 ~/.agents/skills/x）同步进 skills/x/ 再打包
#       scripts/pack-skill.sh <名称>         直接用仓库里已归档的 skills/<名称>/ 打包
#
# 打包前会扫一遍常见的敏感信息（本机用户名、邮箱、私钥、token），命中就停下——公开下载的东西要先看一眼。
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
arg="${1:?用法：scripts/pack-skill.sh <skill 目录 | 已归档的名称>}"
if [ -d "$arg" ]; then
  src="$(cd "$arg" && pwd)"; name="$(basename "$src")"
elif [ -d "$repo/skills/$arg" ]; then
  src="$repo/skills/$arg"; name="$arg"
else
  echo "✗ 既不是目录，也不在 skills/ 里：$arg" >&2; exit 1
fi
[ -f "$src/SKILL.md" ] || { echo "✗ $src 下没有 SKILL.md" >&2; exit 1; }

if grep -rInE --exclude-dir=__pycache__ "$(whoami)|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(com|cn|net|org)|BEGIN [A-Z ]*PRIVATE KEY|sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}" "$src"; then
  echo "✗ 上面几行像是个人或敏感信息，处理掉再打包（确认无误可设 PACK_FORCE=1）" >&2
  [ "${PACK_FORCE:-}" = 1 ] || exit 2
fi

# 1. 归档：外部目录同步进仓库（以外部为准，删掉归档里多余的文件）
arch="$repo/skills/$name"
if [ "$src" != "$arch" ]; then
  mkdir -p "$arch"
  rsync -a --delete --exclude=__pycache__ --exclude='*.pyc' --exclude=.DS_Store "$src/" "$arch/"
  echo "✓ 已归档 skills/$name/"
fi

# 2. 打包：从归档打，保证下载的和仓库里的一致
out="$repo/public/downloads"; mkdir -p "$out"
pkg="$out/$name.skill"
rm -f "$pkg"
(cd "$repo/skills" && zip -qrX "$pkg" "$name" -x '*/__pycache__/*' '*.pyc' '*/.DS_Store')
echo "✓ $pkg  $(du -h "$pkg" | cut -f1)  sha256 $(sha256sum "$pkg" | cut -c1-16)…"
unzip -l "$pkg" | tail -n +4 | head -n -2 | awk '{print "   " $4}'
