#!/usr/bin/env node
/**
 * 批量截图验收脚本
 * 用法：
 *   node scripts/screenshot.js <项目根目录>
 *   node scripts/screenshot.js <项目根目录> "模块A/1页面一.html" "模块B/1页面二.html"
 *
 * 依赖本机 Chrome / Edge；可用环境变量 CHROME_PATH 指定浏览器路径。
 * 截图输出到 <项目根目录>/screenshots/，默认 1600×1000。
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const root = path.resolve(process.argv[2] || process.cwd());
const explicitPages = process.argv.slice(3);
const outDir = path.join(root, 'screenshots');
const SKIP_DIRS = new Set(['node_modules', '.git', '_备份_原始文件', '_check', 'screenshots', '预览截图', 'dist', 'build']);
const SKIP_FILES = new Set(['prd-viewer.html']);
const WIDTH = '1600,1000';

function findChrome() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function walk(dir, files) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full, files);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html') && !SKIP_FILES.has(entry.name)) {
      files.push(full);
    }
  }
}

const chrome = findChrome();
if (!chrome) {
  console.error('未找到 Chrome / Edge。请安装 Chrome，或设置环境变量 CHROME_PATH 指向浏览器可执行文件。');
  process.exit(1);
}
if (!fs.existsSync(root)) {
  console.error('项目根目录不存在：' + root);
  process.exit(1);
}

const pages = [];
if (explicitPages.length) {
  for (const page of explicitPages) {
    const full = path.isAbsolute(page) ? page : path.join(root, page);
    if (!fs.existsSync(full)) {
      console.error('页面不存在：' + page);
      process.exit(1);
    }
    pages.push(full);
  }
} else {
  walk(root, pages);
}

fs.mkdirSync(outDir, { recursive: true });
console.log('浏览器：' + chrome);
console.log('输出目录：' + outDir);
console.log('待截图：' + pages.length + ' 个页面\n');

let failed = 0;
pages.forEach((page, index) => {
  const relative = path.relative(root, page).split(path.sep).join('/');
  const name = relative.replace(/[\\/]/g, '_').replace(/\.html?$/i, '') + '.png';
  const shotPath = path.join(outDir, name);
  const profile = path.join(os.tmpdir(), 'dsh-proto-shot-' + Date.now() + '-' + index);
  const args = [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-crash-reporter',
    '--disable-dev-shm-usage',
    '--allow-file-access-from-files',
    '--hide-scrollbars',
    '--user-data-dir=' + profile,
    '--window-size=' + WIDTH,
    '--virtual-time-budget=9000',
    '--screenshot=' + shotPath,
    pathToFileURL(page).href
  ];

  console.log('→ ' + relative);
  const result = spawnSync(chrome, args, { stdio: 'ignore', windowsHide: true });
  try {
    fs.rmSync(profile, { recursive: true, force: true });
  } catch (error) {
    /* 忽略临时目录清理失败 */
  }

  if (result.error || !fs.existsSync(shotPath)) {
    failed++;
    console.log('  ✗ 截图失败：' + (result.error ? result.error.message : '未生成文件'));
  } else {
    console.log('  ✓ ' + path.relative(root, shotPath));
  }
});

console.log('\n结果：' + (failed ? '失败' : '完成') + '（失败 ' + failed + ' / 共 ' + pages.length + '）');
process.exit(failed ? 1 : 0);
