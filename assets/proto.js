/* ============================================================
 * 原型说明连线（后台原型统一交互）
 * 约定：
 *   - 左侧界面元素：class="proto-element" data-proto-id="xxx"
 *   - 右侧说明卡片：class="proto-desc"     data-proto-id="xxx"
 *   - 连线层：<svg id="connections"></svg>
 *   - 圆圈编号默认取 data-proto-id，可用 data-label 覆盖显示文字
 *   - 视图切换后调用：document.dispatchEvent(new CustomEvent('proto:redraw'))
 * 行为：自动绘制贝塞尔连线 + 编号圆点，两侧悬停双向高亮，
 *       滚动 / 缩放 / 视图切换自动重绘，支持移动端左右面板切换。
 * ============================================================ */
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var connections = [];
  var rafId = 0;
  var hasBound = false;

  function svgEl() {
    return document.getElementById('connections');
  }

  function setActive(protoId, active) {
    connections.forEach(function (conn) {
      if (conn.protoId !== protoId) return;
      conn.path.classList.toggle('active', active);
      conn.leftEl.classList.toggle('active-highlight', active);
      conn.rightEl.classList.toggle('active-highlight', active);
    });
  }

  function bindHover() {
    connections.forEach(function (conn) {
      if (conn.leftEl.getAttribute('data-proto-bound') !== '1') {
        conn.leftEl.setAttribute('data-proto-bound', '1');
        conn.leftEl.addEventListener('mouseenter', function () { setActive(conn.protoId, true); });
        conn.leftEl.addEventListener('mouseleave', function () { setActive(conn.protoId, false); });
      }
      if (conn.rightEl.getAttribute('data-proto-bound') !== '1') {
        conn.rightEl.setAttribute('data-proto-bound', '1');
        conn.rightEl.addEventListener('mouseenter', function () { setActive(conn.protoId, true); });
        conn.rightEl.addEventListener('mouseleave', function () { setActive(conn.protoId, false); });
      }
    });
  }

  function draw() {
    rafId = 0;
    var svg = svgEl();
    if (!svg) return;

    svg.innerHTML = '';
    connections = [];

    var svgRect = svg.getBoundingClientRect();

    document.querySelectorAll('.proto-element[data-proto-id]').forEach(function (leftEl) {
      var protoId = leftEl.getAttribute('data-proto-id');
      if (!protoId) return;

      var rightEl = document.querySelector('.proto-desc[data-proto-id="' + protoId + '"]');
      if (!rightEl) return;

      var leftRect = leftEl.getBoundingClientRect();
      var rightRect = rightEl.getBoundingClientRect();

      /* 隐藏元素（display:none）不绘制 */
      if ((!leftRect.width && !leftRect.height) || (!rightRect.width && !rightRect.height)) return;

      var x1 = leftRect.right - svgRect.left;
      var y1 = leftRect.top + leftRect.height / 2 - svgRect.top;
      var x2 = rightRect.left - svgRect.left;
      var y2 = rightRect.top + rightRect.height / 2 - svgRect.top;

      var cp1x = x1 + (x2 - x1) * 0.5;
      var cp2x = cp1x;

      var path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', 'M ' + x1 + ' ' + y1 + ' C ' + cp1x + ' ' + y1 + ', ' + cp2x + ' ' + y2 + ', ' + x2 + ' ' + y2);
      path.setAttribute('class', 'connection-line');
      path.setAttribute('data-proto-id', protoId);
      svg.appendChild(path);

      var label = leftEl.getAttribute('data-label') || rightEl.getAttribute('data-label') || protoId;
      var midX = (x1 + x2) / 2;
      var midY = (y1 + y2) / 2;

      var circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('cx', midX);
      circle.setAttribute('cy', midY);
      circle.setAttribute('r', 11);
      circle.setAttribute('class', 'connection-label-bg');
      svg.appendChild(circle);

      var text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', midX);
      text.setAttribute('y', midY);
      text.setAttribute('dy', '0.05em');
      text.setAttribute('class', 'connection-label');
      text.textContent = label;
      svg.appendChild(text);

      connections.push({ protoId: protoId, path: path, leftEl: leftEl, rightEl: rightEl });
    });

    bindHover();
  }

  function scheduleDraw() {
    if (rafId) return;
    rafId = requestAnimationFrame(draw);
  }

  function bindMobileToggle() {
    var button = document.getElementById('mobileToggle');
    if (!button) return;
    var showDesc = false;
    button.addEventListener('click', function () {
      showDesc = !showDesc;
      var leftPanel = document.getElementById('left-panel');
      var rightPanel = document.getElementById('right-panel');
      if (!leftPanel || !rightPanel) return;
      if (showDesc) {
        leftPanel.style.display = 'none';
        rightPanel.style.height = '100vh';
        button.innerHTML = '<i class="fas fa-desktop"></i>';
      } else {
        leftPanel.style.display = '';
        rightPanel.style.height = '';
        button.innerHTML = '<i class="fas fa-info"></i>';
      }
      scheduleDraw();
    });
  }

  function init() {
    if (!svgEl()) return;
    scheduleDraw();
    if (hasBound) return;
    hasBound = true;
    window.addEventListener('resize', scheduleDraw);
    document.addEventListener('scroll', scheduleDraw, true);
    document.addEventListener('proto:redraw', scheduleDraw);
    bindMobileToggle();
  }

  /* 对外暴露，方便手工触发重绘 */
  window.ProtoLines = { redraw: scheduleDraw };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
