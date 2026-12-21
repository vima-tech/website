# deploy.ps1 - Deploy website from Windows to Alibaba Cloud ECS (no WSL or rsync required)
#
# Usage:
#   .\deploy.bat                 # Full deploy (bypasses PowerShell ExecutionPolicy)
#   .\deploy.bat --dry-run       # Preview changed files on server without modifying it
#   npm run deploy:win           # Full deploy via npm script
#   .\deploy.ps1 -DryRun         # PowerShell dry-run
#
# Optional environment variables:
#   SERVER_HOST / SERVER_USER / SERVER_PORT / REMOTE_DIR / PM2_APP / APP_HOST / APP_PORT / SSH_KEY

[CmdletBinding()]
param(
  [switch]$DryRun,
  [string]$ServerHost = '',
  [string]$ServerUser = '',
  [int]$ServerPort = 0,
  [string]$RemoteDir = '',
  [string]$Pm2App = '',
  [string]$AppHost = '',
  [int]$AppPort = 0,
  [string]$SshKey = '',
  [Parameter(ValueFromRemainingArguments = $true)]
  [string[]]$ExtraArgs
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

if (-not $ServerHost) { $ServerHost = if ($env:SERVER_HOST) { $env:SERVER_HOST } else { '8.141.107.241' } }
if (-not $ServerUser) { $ServerUser = if ($env:SERVER_USER) { $env:SERVER_USER } else { 'root' } }
if ($ServerPort -le 0) { $ServerPort = if ($env:SERVER_PORT) { [int]$env:SERVER_PORT } else { 22 } }
if (-not $RemoteDir)  { $RemoteDir  = if ($env:REMOTE_DIR)  { $env:REMOTE_DIR }  else { '/var/www/website' } }
if (-not $Pm2App)     { $Pm2App     = if ($env:PM2_APP)     { $env:PM2_APP }     else { 'website' } }
if (-not $AppHost)    { $AppHost    = if ($env:APP_HOST)    { $env:APP_HOST }    else { '127.0.0.1' } }
if ($AppPort -le 0)   { $AppPort    = if ($env:APP_PORT)    { [int]$env:APP_PORT } else { 4321 } }
if (-not $SshKey -and $env:SSH_KEY) { $SshKey = $env:SSH_KEY }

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

$SysSsh = if ($env:SystemRoot) { Join-Path $env:SystemRoot 'System32\OpenSSH\ssh.exe' } else { '' }
$SshExe = if ($SysSsh -and (Test-Path $SysSsh)) {
  $SysSsh
} else {
  $cmd = Get-Command ssh -ErrorAction SilentlyContinue
  if ($cmd) { $cmd.Source } else { $null }
}
if (-not $SshExe) {
  Fail 'ssh.exe not found. Please enable OpenSSH Client in Windows Optional Features.'
}

$SysTar = if ($env:SystemRoot) { Join-Path $env:SystemRoot 'System32\tar.exe' } else { '' }
$TarExe = if ($SysTar -and (Test-Path $SysTar)) {
  $SysTar
} else {
  $cmd = Get-Command tar -ErrorAction SilentlyContinue
  if ($cmd) { $cmd.Source } else { $null }
}
if (-not $TarExe) {
  Fail 'tar.exe not found (included by default in Windows 10 1803+ and Windows 11).'
}

$RunId = [guid]::NewGuid().ToString('N')
$TmpTar = Join-Path ([System.IO.Path]::GetTempPath()) ("website-deploy-" + $RunId + ".tar.gz")
$TmpCmd = Join-Path ([System.IO.Path]::GetTempPath()) ("website-deploy-" + $RunId + ".cmd")

try {
  Write-Step 'Packing source archive locally (excluding .git, node_modules, dist, .env)...'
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
    Fail "Local tar archive failed (exit code $LASTEXITCODE)."
  }

  $sizeMB = [math]::Round((Get-Item $TmpTar).Length / 1MB, 2)
  Write-Step "Archive ready ($sizeMB MB). Connecting to ${ServerUser}@${ServerHost}:${ServerPort} ..."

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
  echo "[server] Previewing file changes (dry-run):"
  rsync "${rsync_flags[@]}" --dry-run --itemize-changes "$STAGE_DIR"/ "$REMOTE_DIR"/
  echo "[server] dry-run finished (server untouched)."
  exit 0
fi

echo "[server] Syncing source to $REMOTE_DIR"
rsync "${rsync_flags[@]}" "$STAGE_DIR"/ "$REMOTE_DIR"/
chmod +x "$REMOTE_DIR"/deploy.sh "$REMOTE_DIR"/scripts/*.sh 2>/dev/null || true
rm -rf "$STAGE_DIR"

cd "$REMOTE_DIR"

newhash="$(md5sum package-lock.json | awk '{print $1}')"
oldhash="$(cat .deploy-lock-hash 2>/dev/null || echo none)"
if [ "$newhash" != "$oldhash" ]; then
  echo "[server] package-lock changed -> npm ci"
  npm ci
  echo "$newhash" > .deploy-lock-hash
else
  echo "[server] Dependencies unchanged -> skipping npm ci"
fi

echo "[server] Running astro build..."
NODE_OPTIONS=--max-old-space-size=1536 npm run build

echo "[server] Reloading pm2 app: $PM2_APP"
if pm2 describe "$PM2_APP" >/dev/null 2>&1; then
  pm2 reload "$PM2_APP" --update-env
else
  HOST="$APP_HOST" PORT="$APP_PORT" pm2 start dist/server/entry.mjs --name "$PM2_APP" --update-env
fi
pm2 save >/dev/null

sleep 2
code="$(curl -s -o /dev/null -w '%{http_code}' "http://$APP_HOST:$APP_PORT/")"
echo "[server] Health check http://$APP_HOST:$APP_PORT/ -> $code"
[ "$code" = "200" ] || { echo "[server] Health check failed!"; exit 1; }
'@

  $remoteScript = $remoteScript.
    Replace('__REMOTE_DIR__', $RemoteDir).
    Replace('__PM2_APP__', $Pm2App).
    Replace('__APP_HOST__', $AppHost).
    Replace('__APP_PORT__', [string]$AppPort).
    Replace('__DRY_RUN__', $dryFlag)
  $remoteScript = $remoteScript -replace "`r`n", "`n"
  $b64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($remoteScript))

  $remoteCmd = "bash -c 'f=/tmp/.wd.`$`$; echo $b64 | base64 -d > `$f; bash `$f; r=`$?; rm -f `$f; exit `$r'"

  $keyArg = if ($SshKey) { " -i `"$SshKey`"" } else { '' }
  $sshLine = "`"$SshExe`" -o StrictHostKeyChecking=accept-new -o ConnectTimeout=30 -o ServerAliveInterval=10 -o ServerAliveCountMax=6 -p $ServerPort$keyArg `"${ServerUser}@${ServerHost}`" `"$remoteCmd`" < `"$TmpTar`""

  $cmdContent = "@echo off`r`n$sshLine`r`nexit /b %errorlevel%`r`n"
  [System.IO.File]::WriteAllText($TmpCmd, $cmdContent, [System.Text.Encoding]::ASCII)

  & cmd.exe /d /c $TmpCmd
  if ($LASTEXITCODE -ne 0) {
    Write-Host ''
    Write-Host 'TIP: If SSH failed with "Connection closed by 8.141.107.241 port 22", add 8.141.107.241 to DIRECT rules in Clash/proxy.' -ForegroundColor Yellow
    Fail "SSH sync or remote build failed (exit code $LASTEXITCODE)."
  }

  if (-not $DryRun) {
    Write-Step 'Deploy complete -> https://www.mengkai.ren'
  }
}
finally {
  if (Test-Path $TmpCmd) { Remove-Item -Force $TmpCmd -ErrorAction SilentlyContinue }
  if (Test-Path $TmpTar) { Remove-Item -Force $TmpTar -ErrorAction SilentlyContinue }
}
