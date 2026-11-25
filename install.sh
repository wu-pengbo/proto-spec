#!/usr/bin/env bash
# 安装 proto-spec 到 DSH 技能目录
# 用法：./install.sh           （默认安装到 ~/.dsh/skills/proto-spec）
#       ./install.sh /path/to/skills/proto-spec

set -euo pipefail

SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${1:-$HOME/.dsh/skills/proto-spec}"

echo "源目录：$SOURCE_DIR"
echo "目标目录：$TARGET"

if [ -e "$TARGET" ]; then
  backup="$TARGET.bak-$(date +%Y%m%d-%H%M%S)"
  echo "检测到已存在的技能，备份到：$backup"
  mv "$TARGET" "$backup"
fi

mkdir -p "$(dirname "$TARGET")" "$TARGET"
for item in SKILL.md VERSION CHANGELOG.md assets references scripts templates; do
  if [ -e "$SOURCE_DIR/$item" ]; then
    cp -R "$SOURCE_DIR/$item" "$TARGET/"
  fi
done

echo "安装完成：$TARGET"
echo "请重启 DSH 会话或新开会话，即可使用 proto-spec 技能。"
