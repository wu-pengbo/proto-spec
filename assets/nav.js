/* ============================================================
 * 统一左侧功能导航（全站单一配置源）
 * 用法：页面中放置 <aside id="app-sidebar" ...></aside>，
 *       紧跟在 aside 之后引入 <script src="../shared/nav.js"></script>。
 * 说明：
 *   1. 菜单结构只需要在本文件 NAV_GROUPS 里维护一次；
 *   2. 自动识别当前页面并高亮，自动计算跨文件夹相对路径。
 * ============================================================ */
(function () {
  'use strict';

  var NAV_GROUPS = [
    {
      name: '模块 A',
      items: [
        { name: '页面一', file: '模块A/1页面一.html', icon: 'fa-chart-pie' },
        { name: '页面二', file: '模块A/2页面二.html', icon: 'fa-list' }
      ]
    },
    {
      name: '模块 B',
      items: [
        { name: '页面三', file: '模块B/3页面三.html', icon: 'fa-gear' }
      ]
    }
  ];

  var host = document.getElementById('app-sidebar');
  if (!host) return;

  var script = document.currentScript;
  if (!script) {
    var scripts = document.querySelectorAll('script[src*="nav.js"]');
    script = scripts[scripts.length - 1] || null;
  }

  var rootUrl;
  try {
    rootUrl = new URL('../', script ? script.src : location.href);
  } catch (err) {
    rootUrl = new URL('../', location.href);
  }


  /* Cloudflare Pages 会把 /x/y.html 重写成 /x/y（308），本地 file:// 打开时又保留 .html。
     两边都归一化后再比较，否则线上永远匹配不上、左侧菜单没有选中态。 */
  function normPath(p) {
    try { p = decodeURIComponent(p); } catch (err) { /* 非法编码就按原样比 */ }
    p = String(p).toLowerCase()
      .replace(/\/index\.html$/, '/')
      .replace(/\.html$/, '')
      .replace(/\/+$/, '');
    return p || '/';
  }

  var currentPath = normPath(location.pathname);

  /* 手风琴菜单 + 侧栏吸顶样式（自包含，不依赖页面额外样式表） */
  var accordionStyle = document.createElement('style');
  accordionStyle.textContent = [
    '.sidebar-group{transition:background-color .2s ease;cursor:pointer;}',
    '.sidebar-group:hover{background-color:rgba(22,93,255,.06);}',
    '.sidebar-group:hover .sidebar-label,.sidebar-group:focus-visible .sidebar-label{color:#165DFF;}',
    '.sidebar-group:focus-visible{outline:2px solid #165DFF;outline-offset:-2px;border-radius:6px;}',
    '.sidebar-group .sidebar-label{transition:color .2s ease;}',
    /* 选中态兜底：未引入 theme.css 的旧页面也能显示高亮 */
    '.sidebar-menu-item{transition:all .2s;cursor:pointer;text-decoration:none;}',
    '.sidebar-menu-item:hover{background-color:rgba(22,93,255,.06);color:#165DFF;}',
    '.sidebar-menu-item.active{background-color:rgba(22,93,255,.10);color:#165DFF;border-right:3px solid #165DFF;font-weight:600;}',
    /* 左侧导航吸顶：内容滚动时保持可见，导航过长时在内部滚动 */
    '#app-sidebar{position:sticky;top:57px;align-self:flex-start;height:calc(100vh - 57px);overflow-y:auto;overflow-x:hidden;}',
    '@media (max-width:768px){#app-sidebar{position:static;align-self:stretch;height:auto;overflow:visible;}}'
  ].join('');
  document.head.appendChild(accordionStyle);

  var nav = document.createElement('nav');
  nav.className = 'py-4';
  nav.setAttribute('aria-label', '功能导航');

  NAV_GROUPS.forEach(function (group, groupIndex) {
    var groupId = 'nav-group-' + groupIndex;

    /* ===== 一级菜单：可点击展开 / 收起 ===== */
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'sidebar-group w-full px-4 py-2 flex items-center justify-between text-left select-none' + (groupIndex ? ' mt-1' : '');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-controls', groupId);
    toggle.title = '展开 / 收起「' + group.name + '」';
    toggle.innerHTML = '<span class="sidebar-label font-semibold uppercase">' + group.name + '</span>' +
      '<i class="fas fa-chevron-down text-[10px] text-gray-400" aria-hidden="true" style="transition:transform .2s ease"></i>';
    nav.appendChild(toggle);

    var itemsWrap = document.createElement('div');
    itemsWrap.id = groupId;
    itemsWrap.className = 'nav-group-items';

    group.items.forEach(function (item) {
      var url;
      try {
        url = new URL(item.file, rootUrl);
      } catch (err) {
        return;
      }

      var link = document.createElement('a');
      link.className = 'sidebar-menu-item px-4 py-2.5 flex items-center gap-3 text-gray-700 text-sm';
      link.href = url.href;
      /* 强制当前标签页跳转，避免页面里的 <base target> 影响统一菜单 */
      link.target = '_self';
      link.title = '打开「' + item.name + '」';
      link.innerHTML = '<i class="fas ' + item.icon + ' w-5 text-center"></i><span>' + item.name + '</span>';

      var isActive = normPath(url.pathname) === currentPath;
      if (isActive) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
        link.title = '当前页面：' + item.name + '（点击回到顶部）';

        link.addEventListener('click', function (event) {
          event.preventDefault();
          var leftPanel = document.getElementById('left-panel');
          if (leftPanel && leftPanel.scrollTo) {
            leftPanel.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          if (window.ProtoLines && window.ProtoLines.redraw) window.ProtoLines.redraw();
        });
      }

      itemsWrap.appendChild(link);
    });

    nav.appendChild(itemsWrap);

    /* 展开 / 收起：默认全部展开，手动收起仅当前页面生效 */
    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      itemsWrap.style.display = expanded ? 'none' : '';
      var icon = toggle.querySelector('i');
      if (icon) icon.style.transform = expanded ? 'rotate(-90deg)' : 'rotate(0deg)';
      /* 菜单高度变化后重绘右侧连线 */
      if (window.ProtoLines && window.ProtoLines.redraw) window.ProtoLines.redraw();
      window.dispatchEvent(new Event('resize'));
    });
  });

  host.appendChild(nav);
})();
