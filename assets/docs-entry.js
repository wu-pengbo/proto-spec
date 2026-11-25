/* ============================================================
 * 原型文档入口（PRD）
 * 在每个原型页面引入本脚本后自动添加两个入口，不影响产品菜单：
 *   1. 右侧「Prototype 原型说明」面板下方：关联文档列表
 *   2. 右下角浮动「PRD」按钮：展开文档列表
 * 文档阅读页：shared/prd-viewer.html?doc=xxx
 * 新增文档时，只需在下面的 DOCS 里加一行，并运行 build-prd.js。
 * ============================================================ */
(function () {
  'use strict';

  var DOCS = [
    /* 按模块配置：dir 必须与页面所在文件夹名一致，例：
       { key: 'moduleA', dir: '模块A', module: '模块A', name: '模块A PRD', source: '模块A/模块A_PRD.md' }
    */
  ];

  var script = document.currentScript;
  if (!script) {
    var scripts = document.querySelectorAll('script[src*="docs-entry.js"]');
    script = scripts[scripts.length - 1] || null;
  }

  var viewerUrl;
  try {
    viewerUrl = new URL('prd-viewer.html', script ? script.src : location.href).href;
  } catch (err) {
    viewerUrl = 'shared/prd-viewer.html';
  }

  function viewerLink(doc) {
    return viewerUrl + '?doc=' + encodeURIComponent(doc.key);
  }

  /* 取当前页面所在的功能模块目录，例如 .../模块A/1页面一.html → 模块A */
  function currentModuleDir() {
    var parts = decodeURIComponent(location.pathname).split('/');
    parts.pop(); /* 去掉文件名 */
    return (parts.pop() || '').toLowerCase();
  }

  /* ---------- 自包含样式 ---------- */
  function injectStyle() {
    if (document.getElementById('prd-entry-style')) return;
    var style = document.createElement('style');
    style.id = 'prd-entry-style';
    style.textContent = [
      '.prd-docs-box{margin:0 0 16px;padding:10px 12px;background:#fff;border:1px solid #fde68a;border-radius:8px}',
      '.prd-docs-title{display:flex;align-items:center;gap:6px;margin-bottom:8px;color:#B45309;font-size:11px;font-weight:700;letter-spacing:.04em}',
      '.prd-docs-title:before{content:"";width:6px;height:6px;border-radius:50%;background:#F59E0B;flex:none}',
      '.prd-docs-list{display:flex;flex-direction:column;gap:6px}',
      '.prd-doc-link{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border:1px solid #F2F3F5;border-radius:6px;background:#FFFDF7;color:#4E5969;font-size:12px;line-height:1.4;text-decoration:none;transition:all .15s}',
      '.prd-doc-link:hover{border-color:#BCD0FF;color:#165DFF;background:#F7FAFF;text-decoration:none}',
      '.prd-doc-link .prd-doc-arrow{color:#86909C;font-size:11px;flex:none}',
      '.prd-doc-link:hover .prd-doc-arrow{color:#165DFF}',
      '.prd-fab{position:fixed;right:20px;bottom:20px;z-index:90}',
      '.prd-fab-btn{width:46px;height:46px;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:#165DFF;color:#fff;font-size:11px;font-weight:700;letter-spacing:.5px;cursor:pointer;box-shadow:0 6px 18px rgba(22,93,255,.35);transition:all .2s}',
      '.prd-fab-btn:hover{background:#0E42D2;transform:translateY(-1px)}',
      '.prd-fab-btn:focus-visible{outline:2px solid #165DFF;outline-offset:3px}',
      '.prd-fab-menu{position:absolute;right:0;bottom:56px;width:212px;padding:10px;background:#fff;border:1px solid #E5E6EB;border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.12)}',
      '.prd-fab-menu[hidden]{display:none}',
      '.prd-fab-title{margin:0 2px 8px;color:#86909C;font-size:11px;font-weight:600;letter-spacing:.05em}',
      '.prd-fab-menu .prd-doc-link{background:#fff}',
      '.prd-fab-menu .prd-doc-link:hover{background:#F7FAFF}',
      '@media (max-width:768px){.prd-fab{right:16px;bottom:84px}}'
    ].join('');
    document.head.appendChild(style);
  }

  /* ---------- 右侧说明面板入口 ---------- */
  function renderPanelEntry(docsHtml) {
    var panel = document.getElementById('right-panel');
    if (!panel) return;

    var wrap = panel.querySelector(':scope > div') || panel;
    var anchor = wrap.querySelector('.bg-amber-100') || wrap.firstElementChild;

    var box = document.createElement('div');
    box.className = 'prd-docs-box';
    box.innerHTML = '<div class="prd-docs-title">关联文档</div><div class="prd-docs-list">' + docsHtml + '</div>';

    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(box, anchor.nextSibling);
    } else {
      wrap.insertBefore(box, wrap.firstChild);
    }
  }

  /* ---------- 右下角浮动入口 ---------- */
  function renderFab(docsHtml) {
    var fab = document.createElement('div');
    fab.className = 'prd-fab';
    fab.innerHTML =
      '<button type="button" class="prd-fab-btn" id="prdFabBtn" aria-haspopup="true" aria-expanded="false" aria-controls="prdFabMenu" title="查看原型 PRD 文档">PRD</button>' +
      '<div class="prd-fab-menu" id="prdFabMenu" hidden>' +
        '<div class="prd-fab-title">原型文档</div>' +
        '<div class="prd-docs-list">' + docsHtml + '</div>' +
      '</div>';
    document.body.appendChild(fab);

    var button = fab.querySelector('#prdFabBtn');
    var menu = fab.querySelector('#prdFabMenu');

    function setOpen(open) {
      menu.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    }

    button.addEventListener('click', function (event) {
      event.stopPropagation();
      setOpen(menu.hidden);
    });

    document.addEventListener('click', function (event) {
      if (menu.hidden) return;
      if (fab.contains(event.target)) return;
      setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !menu.hidden) setOpen(false);
    });
  }

  function init() {
    if (document.body.getAttribute('data-prd-entry')) return;

    /* 按当前功能模块过滤：看模块A页面只显示模块A PRD，看模块B页面只显示模块B PRD */
    var moduleDir = currentModuleDir();
    var docs = DOCS.filter(function (doc) {
      return doc.dir.toLowerCase() === moduleDir;
    });

    if (!docs.length) {
      /* 当前模块没有关联 PRD（例如活动管理），不注入任何入口 */
      document.body.setAttribute('data-prd-entry', 'none');
      return;
    }

    document.body.setAttribute('data-prd-entry', '1');
    injectStyle();

    var docsHtml = docs.map(function (doc) {
      return '<a class="prd-doc-link" href="' + viewerLink(doc) + '" target="_blank" rel="noopener" title="查看 ' + doc.name + '">' +
        '<span>' + doc.name + '</span>' +
        '<span class="prd-doc-arrow">↗</span>' +
        '</a>';
    }).join('');

    renderPanelEntry(docsHtml);
    renderFab(docsHtml);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
