/* ============================================================
 * PRD 文档构建脚本
 * 作用：把各模块的 PRD Markdown 转成 HTML，
 *       打包进 shared/prd-content.js，供 shared/prd-viewer.html 离线阅读。
 * 用法：在项目根目录执行  node shared/build-prd.js
 * 说明：修改 PRD 后需要重新运行一次本脚本；页面本身不直接读取 .md
 *       （file:// 下浏览器禁止 JS 读取本地文件）。
 * ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const DOCS = [
  /* 按模块配置，key 用于阅读页 ?doc=xxx；source 为 md 相对项目根目录的路径：
     {
       key: 'moduleA',
       title: '模块A PRD',
       short: '模块A PRD',
       subtitle: '模块A 产品需求文档',
       module: '模块A',
       source: '模块A/模块A_PRD.md',
       back: '模块A/1页面一.html',
       version: 'v1.0',
       updated: '2026-01-01'
     }
  */
];

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function inline(text) {
  let s = escapeHtml(text);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return s;
}

function stripInline(text) {
  return String(text)
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function isBlockStart(line) {
  return /^\s*$/.test(line) ||
    /^```/.test(line) ||
    /^#{1,6}\s+/.test(line) ||
    /^>{1}\s?/.test(line) ||
    /^\|/.test(line) ||
    /^\s*([-*+]|\d+\.)\s+/.test(line) ||
    /^\\?-{3,}\s*$/.test(line) ||
    /^\s*$/.test(line);
}

/* ---------- 表格 ---------- */
function parseTable(lines, start) {
  const rawRows = [];
  let i = start;
  while (i < lines.length && /^\s*\|/.test(lines[i])) {
    rawRows.push(lines[i].trim());
    i++;
  }

  const splitCells = (row) => row.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  if (rawRows.length < 2) {
    return { html: '<p>' + inline(rawRows.join(' ')) + '</p>', next: i };
  }

  const header = splitCells(rawRows[0]);
  const align = splitCells(rawRows[1]).map((c) => {
    const t = c.replace(/\s/g, '');
    if (/^:-+:$/.test(t)) return 'center';
    if (/^-+:$/.test(t)) return 'right';
    if (/^:-+$/.test(t)) return 'left';
    return '';
  });
  const body = rawRows.slice(2).map(splitCells);

  const alignAttr = (idx) => (align[idx] ? ' style="text-align:' + align[idx] + '"' : '');
  let html = '<div class="table-wrap"><table><thead><tr>';
  header.forEach((cell, idx) => {
    html += '<th' + alignAttr(idx) + '>' + inline(cell) + '</th>';
  });
  html += '</tr></thead><tbody>';
  body.forEach((row) => {
    html += '<tr>';
    // 以表头列数为准，缺失补空、多余忽略
    for (let col = 0; col < header.length; col++) {
      html += '<td' + alignAttr(col) + '>' + inline(row[col] === undefined ? '' : row[col]) + '</td>';
    }
    html += '</tr>';
  });
  html += '</tbody></table></div>';
  return { html: html, next: i };
}

/* ---------- 列表 ---------- */
function parseList(lines, start) {
  const items = [];
  let i = start;
  while (i < lines.length) {
    const m = lines[i].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
    if (!m) break;
    items.push({
      indent: m[1].replace(/\t/g, '  ').length,
      ordered: /\d+\./.test(m[2]),
      text: m[3]
    });
    i++;
  }

  function renderItemContent(item) {
    const task = item.text.match(/^\[([ xX])\]\s*(.*)$/);
    if (task) {
      const checked = task[1].toLowerCase() === 'x';
      return '<span class="task-box' + (checked ? ' checked' : '') + '" aria-hidden="true">' + (checked ? '✓' : '') + '</span>' +
        '<span class="task-text">' + inline(task[2]) + '</span>';
    }
    return inline(item.text);
  }

  function isTaskItem(item) {
    return /^\[[ xX]\]\s*/.test(item.text);
  }

  function build(index, indent) {
    let out = '';
    let listTag = items[index].ordered ? 'ol' : 'ul';
    out += '<' + listTag + '>';
    let j = index;
    while (j < items.length) {
      const item = items[j];
      if (item.indent < indent) break;
      if (item.indent > indent) {
        const nested = build(j, item.indent);
        out += nested.html;
        j = nested.next;
        continue;
      }
      const currentTag = item.ordered ? 'ol' : 'ul';
      if (currentTag !== listTag) {
        out += '</' + listTag + '><' + currentTag + '>';
        listTag = currentTag;
      }
      let content = renderItemContent(item);
      const liClass = isTaskItem(item) ? ' class="task"' : '';
      if (j + 1 < items.length && items[j + 1].indent > indent) {
        const nested = build(j + 1, items[j + 1].indent);
        out += '<li' + liClass + '>' + content + nested.html + '</li>';
        j = nested.next;
      } else {
        out += '<li' + liClass + '>' + content + '</li>';
        j++;
      }
    }
    out += '</' + listTag + '>';
    return { html: out, next: j };
  }

  const result = build(0, items[0].indent);
  return { html: result.html, next: i };
}

/* ---------- 引用块 ---------- */
function renderQuote(lines) {
  let html = '';
  lines.forEach((line, idx) => {
    const hardBreak = /  $/.test(line);
    const text = line.replace(/\s+$/, '');
    html += inline(text);
    if (idx < lines.length - 1) html += hardBreak ? '<br>' : ' ';
  });
  return '<blockquote><p>' + html + '</p></blockquote>';
}

/* ---------- 段落 ---------- */
function renderParagraph(lines) {
  let html = '';
  lines.forEach((line, idx) => {
    const hardBreak = /  $/.test(line);
    html += inline(line.replace(/\s+$/, ''));
    if (idx < lines.length - 1) html += hardBreak ? '<br>' : ' ';
  });
  return '<p>' + html + '</p>';
}

/* ---------- 主解析 ---------- */
function parseMarkdown(markdown) {
  const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
  const html = [];
  const toc = [];
  let title = '';
  let secCount = 0;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (/^\s*$/.test(line)) {
      i++;
      continue;
    }

    if (/^```/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        buf.push(lines[i]);
        i++;
      }
      i++;
      html.push('<pre><code>' + escapeHtml(buf.join('\n')) + '</code></pre>');
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      if (level === 1 && !title) {
        title = stripInline(text);
        i++;
        continue;
      }
      secCount++;
      const id = 'sec-' + secCount;
      if (level > 1 && level <= 3) {
        toc.push({ level: level, text: stripInline(text), id: id });
      }
      html.push('<h' + level + ' id="' + id + '">' + inline(text) + '</h' + level + '>');
      i++;
      continue;
    }

    if (/^\\?-{3,}\s*$/.test(line)) {
      html.push('<hr>');
      i++;
      continue;
    }

    if (/^>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      html.push(renderQuote(buf));
      continue;
    }

    if (/^\s*\|/.test(line)) {
      const table = parseTable(lines, i);
      html.push(table.html);
      i = table.next;
      continue;
    }

    if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
      const list = parseList(lines, i);
      html.push(list.html);
      i = list.next;
      continue;
    }

    const buf = [];
    while (i < lines.length && !isBlockStart(lines[i])) {
      buf.push(lines[i]);
      i++;
    }
    html.push(renderParagraph(buf));
  }

  return { title: title, toc: toc, html: html.join('\n') };
}

/* ---------- 文档元信息：从 md 自动读取版本 / 更新日期 ---------- */
function extractMeta(markdown) {
  const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
  let version = '';
  let updated = '';
  let inRevision = false;
  let metaDate = '';
  const dates = [];

  lines.forEach((line) => {
    const versionMatch = line.match(/\*\*文档版本\*\*[:：]\s*([^\s]+)/);
    if (versionMatch && !version) version = versionMatch[1].trim();

    /* 兼容表格形式的元信息（例如 AI数据中台 PRD 的 |文档版本|v1.0| / |日期|2026-06-05|） */
    const metaRow = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*$/);
    if (metaRow) {
      const metaKey = metaRow[1].replace(/\*\*/g, '').trim();
      const metaValue = metaRow[2].replace(/\*\*/g, '').trim();
      if (!version && (metaKey === '文档版本' || metaKey === '版本')) version = metaValue;
      if (!metaDate && (metaKey === '日期' || metaKey === '创建日期' || metaKey === '更新日期')) metaDate = metaValue;
    }

    if (/^##\s+修订记录/.test(line)) {
      inRevision = true;
      return;
    }
    if (inRevision && /^##\s+/.test(line)) {
      inRevision = false;
    }
    if (inRevision && /^\|/.test(line)) {
      const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      if (/^\d{4}-\d{2}-\d{2}$/.test(cells[1] || '')) dates.push(cells[1]);
    }
  });

  if (dates.length) {
    dates.sort();
    updated = dates[dates.length - 1];
  }
  if (!updated && metaDate) updated = metaDate;

  return { version: version, updated: updated };
}

/* ---------- 构建 ---------- */
const output = {};
const order = [];

DOCS.forEach((doc) => {
  const fullPath = path.join(ROOT, doc.source);
  if (!fs.existsSync(fullPath)) {
    console.warn('跳过（文件不存在）：' + doc.source);
    return;
  }
  const markdown = fs.readFileSync(fullPath, 'utf8');
  const parsed = parseMarkdown(markdown);
  const meta = extractMeta(markdown);
  output[doc.key] = {
    key: doc.key,
    title: parsed.title || doc.title,
    short: doc.short,
    subtitle: doc.subtitle,
    module: doc.module,
    source: doc.source,
    back: doc.back,
    version: meta.version || doc.version,
    updated: meta.updated || doc.updated,
    toc: parsed.toc,
    html: parsed.html
  };
  order.push(doc.key);
  console.log('已构建：' + doc.source + ' → ' + doc.key + '（' +
    parsed.toc.length + ' 个目录项，' + Buffer.byteLength(parsed.html, 'utf8') + ' 字节 HTML）');
});

const js = '/* 本文件由 shared/build-prd.js 自动生成，请勿直接编辑。\n' +
  ' * 修改 PRD 后，在项目根目录运行： node shared/build-prd.js\n' +
  ' */\n' +
  'window.PRD_DOCS = ' + JSON.stringify(output, null, 2) + ';\n' +
  'window.PRD_ORDER = ' + JSON.stringify(order) + ';\n';

fs.writeFileSync(path.join(__dirname, 'prd-content.js'), js, 'utf8');
console.log('已输出：shared/prd-content.js（' + Buffer.byteLength(js, 'utf8') + ' 字节）');

/* ---------- 监听模式：node shared/build-prd.js --watch ---------- */
if (process.argv.indexOf('--watch') >= 0) {
  const { execFile } = require('child_process');
  let timer = null;
  let watching = 0;

  console.log('');
  console.log('已进入监听模式：修改 PRD 的 .md 文件后会自动重新构建（Ctrl+C 退出）');

  DOCS.forEach((doc) => {
    const fullPath = path.join(ROOT, doc.source);
    if (!fs.existsSync(fullPath)) return;
    watching++;
    fs.watch(fullPath, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        console.log('检测到 ' + doc.source + ' 有修改，正在重新构建…');
        execFile(process.execPath, [__filename], (err, stdout, stderr) => {
          if (stdout) process.stdout.write(stdout);
          if (stderr) process.stderr.write(stderr);
          if (err) console.error('构建失败：' + err.message);
        });
      }, 300);
    });
  });

  if (!watching) console.log('没有找到可监听的 PRD 文件，请检查路径。');
}
