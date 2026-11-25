#!/usr/bin/env node
/**
 * 原型结构校验脚本
 * 用法：node scripts/verify.js <项目根目录>
 *
 * 检查项：
 *  1. 每个页面包含 #app-sidebar、shared/nav.js、#connections、shared/proto.js
 *  2. 每个页面引入 shared/theme.css（新页面还应引入 shared/proto-ui.css）
 *  3. 内联 <script> 语法检查
 *  4. proto-element 与 proto-desc 的 data-proto-id 是否成对
 *  5. nav.js 中的菜单文件是否存在
 *  6. docs-entry.js 中配置的 PRD 源文件与阅读页是否存在
 *  7. 常见问题：<base target>、遗留 PAGE_MAP、静态重复菜单
 */
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.resolve(process.argv[2] || process.cwd());
const SKIP_DIRS = new Set(['node_modules', '.git', '_备份_原始文件', '_check', 'screenshots', '预览截图', 'dist', 'build']);
const SKIP_FILES = new Set(['prd-viewer.html']);

let errors = 0;
let warnings = 0;
const pages = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html') && !SKIP_FILES.has(entry.name)) {
      pages.push(full);
    }
  }
}

function rel(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function fail(message) {
  errors++;
  console.log('  ✗ ' + message);
}

function warn(message) {
  warnings++;
  console.log('  ! ' + message);
}

if (!fs.existsSync(root)) {
  console.error('项目根目录不存在：' + root);
  process.exit(1);
}
walk(root);

console.log('校验项目：' + root);
console.log('发现页面：' + pages.length + ' 个\n');

for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  const name = rel(file);
  console.log('• ' + name);

  /* 1. 必备结构 */
  if (!/id="app-sidebar"/.test(html)) fail('缺少 #app-sidebar');
  if (!/shared\/nav\.js/.test(html)) fail('缺少 shared/nav.js 引用');
  if (!/id="connections"/.test(html)) fail('缺少 #connections 连线层');
  if (!/shared\/proto\.js/.test(html)) fail('缺少 shared/proto.js 引用');

  /* 2. 样式 */
  if (!/shared\/theme\.css/.test(html)) warn('未引入 shared/theme.css（旧页面可忽略）');
  if (!/shared\/proto-ui\.css/.test(html)) warn('未引入 shared/proto-ui.css（无组件类页面可忽略）');

  /* 3. 内联脚本语法 */
  const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let index = 0;
  while ((match = scriptRe.exec(html))) {
    index++;
    try {
      new Function(match[1]);
    } catch (error) {
      fail('第 ' + index + ' 段内联脚本语法错误：' + error.message);
    }
  }

  /* 4. proto 编号成对 */
  const tags = html.match(/<[^>]+>/g) || [];
  const leftIds = new Set();
  const rightIds = new Set();
  for (const tag of tags) {
    const idMatch = tag.match(/data-proto-id="([^"]+)"/);
    if (!idMatch) continue;
    if (/\bproto-element\b/.test(tag)) leftIds.add(idMatch[1]);
    if (/\bproto-desc\b/.test(tag)) rightIds.add(idMatch[1]);
  }
  if (leftIds.size || rightIds.size) {
    for (const id of leftIds) {
      if (!rightIds.has(id)) fail('左侧锚点 ' + id + ' 没有对应的右侧说明卡');
    }
    for (const id of rightIds) {
      if (!leftIds.has(id)) fail('右侧说明卡 ' + id + ' 没有对应的左侧锚点');
    }
    console.log('  连线编号：' + Array.from(leftIds).join(', '));
  } else {
    warn('没有配置任何原型说明连线');
  }

  /* 5. 常见问题 */
  if (/<base\b/i.test(html)) warn('存在 <base> 标签，可能影响整页链接打开方式');
  if (/PAGE_MAP/.test(html)) warn('存在遗留的 PAGE_MAP 跳转脚本');
  if (/class="[^"]*\bsidebar-menu-item\b/.test(html)) warn('存在静态菜单标记（菜单应只由 nav.js 生成）');
  if (/<script(?![^>]*\bsrc=)[^>]*>\s*<\/script>/i.test(html)) warn('存在空的 script 标签');

  console.log('');
}

/* 6. nav.js 菜单文件 */
console.log('• shared/nav.js');
const navFile = path.join(root, 'shared', 'nav.js');
if (!fs.existsSync(navFile)) {
  fail('shared/nav.js 不存在');
} else {
  const navText = fs.readFileSync(navFile, 'utf8');
  const fileRe = /file:\s*'([^']+)'/g;
  let fileMatch;
  let navCount = 0;
  while ((fileMatch = fileRe.exec(navText))) {
    navCount++;
    const target = path.join(root, fileMatch[1]);
    if (!fs.existsSync(target)) fail('菜单目标不存在：' + fileMatch[1]);
  }
  console.log('  菜单项：' + navCount);
}
console.log('');

/* 7. docs-entry.js */
console.log('• shared/docs-entry.js');
const docsEntry = path.join(root, 'shared', 'docs-entry.js');
if (!fs.existsSync(docsEntry)) {
  console.log('  未使用 PRD 入口，跳过');
} else {
  const docsText = fs.readFileSync(docsEntry, 'utf8');
  const sourceRe = /source:\s*'([^']+)'/g;
  let sourceMatch;
  let docsCount = 0;
  while ((sourceMatch = sourceRe.exec(docsText))) {
    docsCount++;
    const md = path.join(root, sourceMatch[1]);
    if (!fs.existsSync(md)) fail('PRD 源文件不存在：' + sourceMatch[1]);
  }
  if (docsCount && !fs.existsSync(path.join(root, 'shared', 'prd-viewer.html'))) {
    fail('配置了 PRD 文档但缺少 shared/prd-viewer.html');
  }
  console.log('  文档数：' + docsCount);
}
console.log('');

console.log('结果：' + (errors ? '失败' : '通过') + '（错误 ' + errors + '，警告 ' + warnings + '）');
process.exit(errors ? 1 : 0);
