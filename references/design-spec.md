# 设计规范（proto-spec）

本文件是 `assets/theme.css` + `assets/proto-ui.css` 的说明与补充。生成页面时**优先复用类名**，
不要逐页重写一套组件样式。

---

## 1. 设计令牌

| 分类 | 令牌 | 值 | 用途 |
|---|---|---|---|
| 主色 | `--blue` | `#165DFF` | 主按钮、链接、选中态、图表主色 |
| 主色 hover | `--blue-dark` | `#0E42D2` | 主按钮 hover |
| 成功 | `--green` | `#00B42A` | 成功标签、正向状态 |
| 警告 | `--amber` | `#D46B08` | 警告标签、说明面板强调 |
| 危险 | `--red` | `#CF1322` | 删除、错误、负向状态 |
| 正文 | `--ink` | `#1D2129` | 标题、主要文字 |
| 次要 | `--text` | `#4E5969` | 正文、表格内容 |
| 弱化 | `--muted` | `#86909C` | 辅助说明、占位 |
| 描边 | `--line` | `#E5E6EB` | 卡片/输入/表格边框 |
| 浅描边 | `--line-2` | `#F2F3F5` | 分割线、表头背景 |
| 底色 | `--bg` | `#F5F7FA` | 页面背景 |

说明面板使用琥珀色系：背景 `#FFFBEB` / `#FEF3C7`，边框 `#FDE68A` / `#F59E0B`，标题文字 `#B45309` / `#92400E`。

字号：
- 不使用页面级大标题/副标题；卡片标题 14px/600；正文 13~14px；辅助 12px；标签 12px；统计数字 22px mono。
- 行高：正文 1.7；表格 1.6；说明卡 1.6。

圆角：卡片 10px；按钮 8px；输入框 6px；标签 4px；弹窗 12px；头像圆形。
间距：内容区 `p-6`（24px）；卡片内边距 24px（紧凑 16~20px）；卡片间距 16px；统计卡间距 16px。

---

## 2. 页面骨架尺寸

```
#app            flex h-screen relative（body overflow:hidden）
#left-panel     w-[80%] overflow-y-auto bg-gray-50 relative
  header        高 57px（py-3 + 32px 内容 + 1px border），sticky top-0 z-10
  .flex
    #app-sidebar 宽 208px（w-52），白底，右描边；sticky top:57px，高度 calc(100vh - 57px)
    main         flex-1 p-6 min-w-0
#divider        1px 灰线
#right-panel    w-[20%]，min 约 280px，bg-amber-50，左侧 2px 虚线琥珀边
#connections    absolute inset-0，z-50，pointer-events:none
```

- `#app-sidebar` 的吸顶与折叠由 `nav.js` 注入样式，无需页面额外写。
- 右侧说明面板可滚动；连接线基于两栏元素实时计算，不写死坐标。

---

## 3. 组件规范

### 3.1 统计卡片

```html
<div class="stat-grid">
  <div class="stat-card">
    <div class="stat-label">总提问</div>
    <div class="stat-value">202 <span class="text-sm font-normal text-gray-400">次</span></div>
    <div class="stat-change up">本月 +32 次</div>
  </div>
</div>
```

- 4 列；窄屏（≤1280）两列；数值用 mono。
- 变化文案：涨用 `.up`（红），跌用 `.down`（绿），中性用 `.muted`。

### 3.2 标签

`.tag .tag-blue/green/orange/red/gray/purple`，4px 圆角、12px。
状态映射：正常/成功/启用 → 绿；待处理/进行中 → 蓝；警告/临期 → 橙；错误/禁用 → 红；草稿 → 灰。

### 3.3 表格

```html
<div class="table-wrap">
  <table class="data-table">
    <thead><tr><th>时间</th><th>问题</th><th>状态</th></tr></thead>
    <tbody>
      <tr>
        <td class="cell-mono">2026-10-30 09:34:50</td>
        <td class="cell-strong">最近30天订单量是多少？</td>
        <td><span class="tag tag-green">正常</span></td>
      </tr>
    </tbody>
  </table>
</div>
```

- 时间/编号/金额用 `.cell-mono`；主字段用 `.cell-strong`；辅助行用 `.cell-sub`。
- 操作列用 `.btn-link`，危险操作 `.btn-link.danger`，多个操作之间保留 10px 间距（CSS 已处理）。
- 表格外层 `.table-wrap` 负责横向滚动；不要给页面制造横向滚动条。

### 3.4 表单

- 字段容器 `.field`（label + 控件 + `.hint`）。
- 两列用 `.form-grid`，跨列加 `.wide`；窄屏自动单列。
- 输入 `.form-input` / 下拉 `.form-select` / 多行 `.form-textarea`；focus 自动品牌色描边。
- 开关：`.switch` + `.switch-row`（左侧文案，右侧开关）。
- 只读字段用 `readonly` + monospace。

### 3.5 按钮

| 场景 | 类 |
|---|---|
| 主操作 | `.btn .btn-primary` |
| 次操作 | `.btn` |
| 危险操作 | `.btn .btn-danger` |
| 小尺寸 | 追加 `.btn-sm` / `.btn-xs` |
| 表格内文字操作 | `.btn-link`（`.danger` 为红色） |

按钮内图标：`<i class="fas fa-plus"></i>`，与文字间距由 CSS gap 处理。

### 3.6 弹窗 / Toast

- 弹窗：`.modal-overlay.active` > `.modal` > `.modal-head` / `.modal-body` / `.modal-foot`。
- 打开时给 overlay 加 `active`，关闭支持遮罩点击、ESC、关闭按钮。
- Toast：`<div class="toast" id="toast"></div>` + `.show` 类，2.2 秒消失。
- 弹窗中不要放连线锚点。

### 3.7 右侧说明卡

```html
<div class="proto-desc p-3" data-proto-id="1">
  <div class="flex items-start gap-2">
    <span class="flex-shrink-0 w-6 h-6 bg-amber-500 text-white rounded-full text-xs font-bold flex items-center justify-center">1</span>
    <div>
      <h3 class="text-sm font-semibold text-gray-800">统计概览</h3>
      <p class="text-xs text-gray-500 mt-1">说明该区域的作用与规则。</p>
    </div>
  </div>
</div>
```

说明卡控制在 5~7 条；每条 1 个标题 + 2~3 行说明，避免大段文字。

---

## 4. 响应式

- `@media (max-width: 1280px)`：统计卡两列；复杂网格降级。
- `@media (max-width: 1024px)`：侧栏恢复普通布局（nav.js 已处理）；表单网格单列。
- `@media (max-width: 768px)`：`#app` 纵向排列，左右面板 60vh/40vh，连线隐藏，
  右下角移动端切换按钮显示（`proto.js` 已绑定 `#mobileToggle`）。
- 对话式页面在 ≤1024px 时改为纵向：对话区在上、历史面板在下。

---

## 5. 可访问性与细节

- 图标按钮加 `aria-label`；弹窗加 `role="dialog"` / `aria-modal` / `aria-labelledby`。
- 可点击元素保留 hover 反馈和 `:focus-visible` 描边。
- 金额正负同时用颜色和符号（+/-）表达，不只依赖颜色。
- 中文长文本允许换行；表格关键列设置 `white-space: nowrap` 避免日期/金额断行。
- 页面 title 统一格式：`产品原型 - 商城后台 · <页面名>`。
