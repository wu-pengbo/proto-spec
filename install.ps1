# 安装 proto-spec 到 DSH 技能目录
# 用法：.\install.ps1            （默认安装到 $HOME\.dsh\skills\proto-spec）
#       .\install.ps1 -Target "D:\path\to\skills\proto-spec"

param(
  [string]$Target = "$HOME\.dsh\skills\proto-spec"
)

$ErrorActionPreference = "Stop"
$Source = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "源目录：$Source"
Write-Host "目标目录：$Target"

if (Test-Path $Target) {
  $backup = "$Target.bak-" + (Get-Date -Format "yyyyMMdd-HHmmss")
  Write-Host "检测到已存在的技能，备份到：$backup"
  Move-Item -Path $Target -Destination $backup
}

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Target) | Out-Null
New-Item -ItemType Directory -Force -Path $Target | Out-Null

$items = @("SKILL.md", "VERSION", "CHANGELOG.md", "assets", "references", "scripts", "templates")
foreach ($item in $items) {
  $src = Join-Path $Source $item
  if (Test-Path $src) {
    Copy-Item -Path $src -Destination $Target -Recurse -Force
  }
}

Write-Host "安装完成：$Target"
Write-Host "请重启 DSH 会话或新开会话，即可使用 proto-spec 技能。"
