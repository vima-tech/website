﻿<#
.SYNOPSIS
  deploy.ps1 - Windows 一键部署网站到阿里云服务器（无需安装 WSL / rsync）

.DESCRIPTION
  使用 Windows 10/11 自带的 tar.exe 与 OpenSSH (ssh.exe)，通过单次 SSH 连接完成：
  本地打包源码 -> 上传至服务器临时目录 -> 服务器端 rsync 增量同步（保留服务器 .env / node_modules）
  -> 按需 npm ci -> astro build -> pm2 reload -> 本机 4321 健康检查。

  用法（PowerShell 或直接运行 deploy.bat）：
    .\deploy.bat                 # 正式部署（自动绕过 PowerShell ExecutionPolicy 限制）
    .\deploy.bat --dry-run       # 仅预览服务器上将发生变更的文件，不修改服务器
    .\deploy.ps1                 # PowerShell 直接执行
    .\deploy.ps1 -DryRun         # PowerShell 预览模式

  SSH 免密配置（Windows 无 ssh-copy-id，PowerShell 执行一次即可）：
    ssh-keygen -t ed25519 -C deploy
    Get-Content "$env:USERPROFILE\.ssh\id_ed25519.pub" | ssh root@8.141.107.241 "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
  注：未配密钥也可直接运行，因全程复用单次 SSH 会话，只需按提示输入 1 次密码。
  若报 Connection closed by 8.141.107.241 port 22，请将 8.141.107.241 加入 Clash/代理的 DIRECT 直连规则。
#>

[CmdletBinding()]
param(
  [switch]$DryRun,
  [string]$ServerHost = $(if ($env:SERVER_HOST) { $env:SERVER_HOST } else { '8.141.107.241' }),
  [string]$ServerUser = $(if ($env:SERVER_USER) { $env:SERVER_USER } else { 'root' }),
  [int]$ServerPort    = $(if ($env:SERVER_PORT) { [int]$env:SERVER_PORT } else { 22 }),
  [string]$RemoteDir  = $(if ($env:REMOTE_DIR)  { $env:REMOTE_DIR }  else { '/var/www/website' }),
  [string]$Pm2App     = $(if ($env:PM2_APP)     { $env:PM2_APP }     else { 'website' }),
  [string]$AppHost    = $(if ($env:APP_HOST)    { $env:APP_HOST }    else { '127.0.0.1' }),
  [int]$AppPort       = $(if ($env:APP_PORT)    { [int]$env:APP_PORT } else { 4321 }),
  [string]$SshKey     = $(if ($env:SSH_KEY)     { $env:SSH_KEY }     else { '' }),
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$ExtraArgs
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

if ($ExtraArgs -contains '--dry-run' -or $ExtraArgs -contains '-n') {
  $DryRun = $true
}

function Write-Step([string]$Message) {
  Write-Host ">> $Message" -ForegroundColor Cyan
}

function Fail([string]$Message) {
  Write-Host "ERROR: $Message" -ForegroundColor Red
  exit 1
}

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $ScriptDir

# 优先使用 Windows 系统自带的 OpenSSH 与 bsdtar，避免 Git Bash GNU tar 把 C:\ 盘符误判成远程主机
$SysSsh = if ($env:SystemRoot) { Join-Path $env:SystemRoot 'System32\OpenSSH\ssh.exe' } else { '' }
$SshExe = if ($SysSsh -and (Test-Path $SysSsh)) { $SysSsh } else {
  $cmd = Get-Command ssh -ErrorAction SilentlyContinue
  if ($cmd) { $cmd.Source } else { $null }
}
if (-not $SshExe) {
  Fail '未找到 ssh.exe，请在 Windows 可选功能中启用 OpenSSH 客户端。'
}

$SysTar = if ($env:SystemRoot) { Join-Path $env:SystemRoot 'System32\tar.exe' } else { '' }
$TarExe = if ($SysTar -and (Test-Path $SysTar)) { $SysTar } else {
  $cmd = Get-Command tar -ErrorAction SilentlyContinue
  if ($cmd) { $cmd.Source } else { $null }
}
if (-not $TarExe) {
  Fail '未找到 tar.exe（Windows 10 1803+ / Windows 11 默认自带 System32\tar.exe）。'
}

$TmpTar = Join-Path ([System.IO.Path]::GetTempPath()) ("website-deploy-" + [guid]::NewGuid().ToString('N') + ".tar.gz")

try {
  Write-Step "正在本地打包源码（排除 .git / node_modules / dist / .env）..."
  $tarArgs = @(
    '-czf', $TmpTar,
    '--exclude=.git',
    '--exclude=node_modules',
    '--exclude=dist',
    '--exclude=.astro',
    '--exclude=.env',
    '--exclude=.deploy-lock-hash',
    '--exclude=.claude',
    '--exclude=sanity/node_modules',
    '--exclude=sanity/dist',
    '.'
  )
  & $TarExe @tarArgs
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $TmpTar)) {
    Fail "本地 tar 打包失败（退出码 $LASTEXITCODE）。"
  }

  $sizeMB = [math]::Round((Get-Item $TmpTar).Length / 1MB, 2)
  Write-Step "源码包已生成（$sizeMB MB），正在连接 ${ServerUser}@${ServerHost}:${ServerPort} ..."

  $dryFlag = if ($DryRun) { '1' } else { '0' }

  $remoteScript = @'
set -euo pipefail

REMOTE_DIR='__REMOTE_DIR__'
PM2_APP='__PM2_APP__'
APP_HOST='__APP_HOST__'
APP_PORT='__APP_PORT__'
DRY_RUN='__DRY_RUN__'

STAGE_DIR="$(mktemp -d /tmp/website-deploy.XXXXXX)"
cleanup() { rm -rf "$STAGE_DIR"; }
trap cleanup EXIT

tar -xzf - --no-same-owner -C "$STAGE_DIR"
exec </dev/null

mkdir -p "$REMOTE_DIR"
rsync_flags=(-rlt --delete --human-readable
  --chmod=Du=rwx,Dg=rx,Do=rx,Fu=rw,Fg=r,Fo=r
  --exclude='.git' --exclude='node_modules' --exclude='dist' --exclude='.astro'
  --exclude='.env' --exclude='.deploy-lock-hash' --exclude='.claude'
  --exclude='sanity/node_modules' --exclude='sanity/dist')

if [ "$DRY_RUN" = "1" ]; then
  echo "[server] 预览即将同步的文件变更 (dry-run):"
  rsync "${rsync_flags[@]}" --dry-run --itemize-changes "$STAGE_DIR"/ "$REMOTE_DIR"/
  echo "[server] dry-run 结束（未改动服务器）。"
  exit 0
fi

echo "[server] 同步源码到 $REMOTE_DIR"
rsync "${rsync_flags[@]}" "$STAGE_DIR"/ "$REMOTE_DIR"/
chmod +x "$REMOTE_DIR"/deploy.sh "$REMOTE_DIR"/scripts/*.sh 2>/dev/null || true
rm -rf "$STAGE_DIR"

cd "$REMOTE_DIR"

newhash="$(md5sum package-lock.json | awk '{print $1}')"
oldhash="$(cat .deploy-lock-hash 2>/dev/null || echo none)"
if [ "$newhash" != "$oldhash" ]; then
  echo "[server] package-lock 有变更 -> npm ci"
  npm ci
  echo "$newhash" > .deploy-lock-hash
else
  echo "[server] 依赖无变更 -> 跳过 npm ci"
fi

echo "[server] astro build"
NODE_OPTIONS=--max-old-space-size=1536 npm run build

echo "[server] pm2 重启 $PM2_APP"
if pm2 describe "$PM2_APP" >/dev/null 2>&1; then
  pm2 reload "$PM2_APP" --update-env
else
  HOST="$APP_HOST" PORT="$APP_PORT" pm2 start dist/server/entry.mjs --name "$PM2_APP" --update-env
fi
pm2 save >/dev/null

sleep 2
code="$(curl -s -o /dev/null -w '%{http_code}' "http://$APP_HOST:$APP_PORT/")"
echo "[server] 健康检查 http://$APP_HOST:$APP_PORT/ -> $code"
[ "$code" = "200" ] || { echo "[server] 健康检查未通过"; exit 1; }
'@

  $remoteScript = $remoteScript.
    Replace('__REMOTE_DIR__', $RemoteDir).
    Replace('__PM2_APP__', $Pm2App).
    Replace('__APP_HOST__', $AppHost).
    Replace('__APP_PORT__', [string]$AppPort).
    Replace('__DRY_RUN__', $dryFlag)
  # 强制 LF 换行，避免 Windows CRLF 导致远端 bash 报错
  $remoteScript = $remoteScript -replace "`r`n", "`n"
  $b64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($remoteScript))

  # 先将解码后的脚本写入远端临时文件再由 bash 执行，全程无任何内层双引号，且完整保留 fd 0 (stdin) 给 tar -xzf - 读取
  $remoteCmd = "bash -c 'f=/tmp/.wd.`$`$; printf %s $b64 | base64 -d > `$f; bash `$f; r=`$?; rm -f `$f; exit `$r'"

  $sshParts = @(
    "`"$SshExe`"",
    '-o', 'StrictHostKeyChecking=accept-new',
    '-o', 'ConnectTimeout=30',
    '-o', 'ServerAliveInterval=10',
    '-o', 'ServerAliveCountMax=6',
    '-p', "$ServerPort"
  )
  if ($SshKey) {
    $sshParts += @('-i', "`"$SshKey`"")
  }
  $sshParts += @(
    "`"${ServerUser}@${ServerHost}`"",
    "`"$remoteCmd`""
  )

  # 使用 cmd 原生文件句柄重定向 (<)，避免 PowerShell 5.1 管道破坏二进制流，同时保留控制台交互输入密码能力
  $cmdLine = ($sshParts -join ' ') + " < `"$TmpTar`""
  & cmd.exe /d /s /c "`"$cmdLine`""
  if ($LASTEXITCODE -ne 0) {
    Write-Host ''
    Write-Host '提示：若报 Connection closed by 8.141.107.241 port 22，请检查本机 Clash/代理是否开启了 TUN 或全局模式，将 8.141.107.241 加入 DIRECT 直连规则后重试。' -ForegroundColor Yellow
    Fail "SSH 同步或远端构建失败（退出码 $LASTEXITCODE）。"
  }

  if (-not $DryRun) {
    Write-Step '部署完成 -> https://www.mengkai.ren'
  }
}
finally {
  if (Test-Path $TmpTar) {
    Remove-Item -Force $TmpTar -ErrorAction SilentlyContinue
  }
}
