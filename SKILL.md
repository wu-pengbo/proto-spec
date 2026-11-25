---
name: proto-spec
version: 1.0.1
last_updated: 2026-11-06
description: >
  后台高保真 HTML 原型生成技能。用于制作评审用的静态原型，而不是可上线产品代码。
  统一特征：品牌蓝 #165DFF 设计令牌、商城后台 header、左侧可折叠 + 吸顶的统一功能导航、
  内容区 80% + 右侧 20% Prototype 说明面板、编号说明卡与贝塞尔连线、悬停双向高亮、
  手风琴一级菜单、列表/表单/详情/设置/对话式页面模式，可选接入 PRD 阅读页。
  触发词：原型、HTML 原型、后台原型、高保真原型、统一导航、原型说明、连线注释、
  左侧菜单合并、PRD 阅读页、原型评审。
  只要用户要新建管理后台的静态 HTML 原型，或要求统一现有原型的视觉与导航，都应使用本技能。
---

# 后台原型规范技能（proto-spec）

> 目标：用静态 HTML 产出「可直接双击打开、能演示、能评审」的后台原型；风格统一、导航互通、
> 右侧说明可追溯。除非用户明确要求，不接后端、不引入构建框架、不改业务数据。

---

## 0. 先判断是否适用

**适用**
- 新做一套后台管理原型（列表、详情、表单、设置、工作台、对话式问数等）
- 把现有零散 HTML 原型统一成同一套视觉与导航
- 需要「界面 + 右侧说明 + 连线」的评审稿
- 需要把 PRD/Markdown 挂到原型里阅读

**不适用**
- 生产级前端工程（Vue/React 组件、状态管理、接口联调）
- 需要真实权限、真实数据库、真实 AI 调用的系统
- 只做单张海报/落地页（用普通 HTML/CSS 即可）

---

## 1. 交付物约定

```
<项目根>/
├── 模块A/                     # 一个功能模块一个文件夹（中文名亦可）
│   ├── 1页面一.html
│   └── 2页面二.html
├── 模块B/
│   └── 1页面一.html
├── shared/                    # 所有页面共用的设计层与脚本
│   ├── nav.js                 # 统一导航（唯一菜单配置源）
│   ├── proto.js               # 说明面板连线 / 悬停高亮 / 移动端切换
│   ├── theme.css              # 基础排版、导航、说明面板、连线、响应式
│   ├── proto-ui.css           # 统一组件库（卡片/表格/按钮/表单/弹窗等）
│   ├── docs-entry.js          # 可选：PRD 入口（模块过滤）
│   ├── prd-viewer.html        # 可选：PRD 阅读页
│   └── build-prd.js           # 可选：PRD 构建脚本
├── 预览截图/                  # 验收截图（可选）
└── _备份_原始文件/            # 改造前备份（可选）
```

页面统一命名：`1xxx.html`、`2xxx.html`……数字前缀决定菜单顺序；模块文件夹名同时作为
`docs-entry.js` 的模块过滤依据。

**依赖**：Tailwind CDN + FontAwesome 6.4（与现有原型保持一致）；PRD 阅读页无 CDN 依赖。

---

## 2. 设计基准（必须对齐）

| 项 | 值 |
|---|---|
| 主色 / hover | `#165DFF` / `#0E42D2` |
| 成功 / 警告 / 危险 | `#00B42A` / `#D46B08` / `#CF1322` |
| 正文 / 次要 / 弱化 | `#1D2129` / `#4E5969` / `#86909C` |
| 描边 / 分割 | `#E5E6EB` / `#F2F3F5` |
| 页面底色 | `#F5F7FA`（Tailwind `bg-gray-50`） |
| 卡片 | 白底 + 1px `#E5E6EB` + 10px 圆角，阴影克制或不用 |
| 标签 | 4px 圆角、12px、`rgba` 10% 透明底 |
| 按钮 | 8px 圆角；主按钮品牌色，次按钮白底灰边 |
| 表格 | 表头 `#F5F7FA`、12px；单元格 13px；行 hover `rgba(22,93,255,.04)` |
| 字体 | `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| 数字 | `'SF Mono', 'Menlo', monospace` |
| 页面标题 | 不使用页面级大标题/副标题；页面身份由左侧菜单高亮表达 |

完整令牌与组件规范见 `references/design-spec.md`；实现直接复用 `assets/theme.css` + `assets/proto-ui.css`。

---

## 3. 快速开始（6 步）

1. **确认范围**：模块清单、每个模块的页面清单、是否需要 PRD 阅读、是否需要移动端。
2. **初始化目录**：按第 1 节建 `模块/` 与 `shared/`；把 `assets/theme.css`、`assets/proto-ui.css`、
   `assets/nav.js`、`assets/proto.js` 复制进 `shared/`。需要 PRD 时再复制
   `assets/docs-entry.js`、`assets/prd-viewer.html`、`assets/build-prd.js`。
3. **配置导航**：只改 `shared/nav.js` 的 `NAV_GROUPS`（一级 = 模块，二级 = 页面）。
   图标用 FontAwesome solid class（如 `fa-chart-pie`、`fa-wallet`、`fa-robot`）。
4. **套页面骨架**：从 `templates/page-shell.html` 开始，替换标题与内容；
   不再写页面级大标题/副标题；每个页面必须包含顶部系统 header、`#app-sidebar` + nav.js、内容区、右侧说明面板、`#connections`、proto.js。
5. **补说明与连线**：右侧按编号写说明卡，左侧对应区域加 `class="proto-element" data-proto-id="N"`。
   编号规则：1..N = 页面主要区域，按视觉从上到下编号；每页独立编号。
6. **验收**：跑 `scripts/verify.js` 做结构与语法检查；用 `scripts/screenshot.js` 出 1600×1000
   截图逐页检查；最后确认导航互通、菜单吸顶/折叠、说明连线、交互反馈。

---

## 4. 页面骨架（关键结构）

```html
<body class="bg-gray-50">
  <button class="mobile-toggle-btn" id="mobileToggle"><i class="fas fa-info"></i></button>
  <div id="app" class="flex h-screen relative">
    <div id="left-panel" class="w-[80%] overflow-y-auto bg-gray-50 relative">
      <header class="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <!-- 店铺图标 + 商城后台管理系统 + 铃铛 + admin -->
      </header>
      <div class="flex">
        <aside id="app-sidebar" class="w-52 bg-white border-r border-gray-200 min-h-[calc(100vh-56px)] flex-shrink-0"></aside>
        <script src="../shared/nav.js"></script>
        <main class="flex-1 p-6 min-w-0"><!-- 页面内容 --></main>
      </div>
    </div>
    <div id="divider" class="w-px bg-gray-300"></div>
    <div id="right-panel" class="w-[20%] overflow-y-auto bg-amber-50 border-l-2 border-dashed border-amber-300">
      <div class="p-4">
        <!-- Prototype 原型说明头部 + 功能说明标题 + .proto-desc 编号卡 -->
      </div>
    </div>
  </div>
  <svg id="connections" class="absolute top-0 left-0 w-full h-full pointer-events-none"></svg>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script src="../shared/proto.js"></script>
</body>
```

完整可运行版本见 `templates/page-shell.html`；页面模式见 `references/page-patterns.md`。

---

## 5. 导航规则（`shared/nav.js`）

- **唯一配置源**：菜单结构只在 `NAV_GROUPS` 维护；页面内不要再写静态菜单，也不要再写 PAGE_MAP 跳转脚本。
- 自动计算跨文件夹相对路径、自动高亮当前页、中文文件名自动编码。
- 一级菜单 = 可折叠手风琴（默认全部展开，手动收起；标题右侧箭头）。
- 侧栏吸顶：滚动内容时固定，菜单过高时内部滚动；移动端自动恢复普通布局。
- 新增模块 = 在 `NAV_GROUPS` 加一个分组 + 页面文件，不需要改其他页面。
- 不要给页面加 `<base target="_blank">`；菜单链接已强制 `target="_self"`。

如果需要跨项目统一导航，把各项目的页面放进同一根目录，在 `NAV_GROUPS` 里补齐路径即可。

---

## 6. 右侧说明面板与连线

编号规则：
- `1..N` = 页面主要区域，按视觉从上到下编号
- 每页重新从 1 开始；不同页面的编号互不影响
- 不再为侧栏当前菜单单独建「入口」说明卡

写法：
```html
<!-- 左侧锚点 -->
<div class="card proto-element" data-proto-id="1">...</div>

<!-- 右侧说明卡 -->
<div class="proto-desc p-3" data-proto-id="1">
  <div class="flex items-start gap-2">
    <span class="flex-shrink-0 w-6 h-6 bg-amber-500 text-white rounded-full text-xs font-bold flex items-center justify-center">1</span>
    <div>
      <h3 class="text-sm font-semibold text-gray-800">标题</h3>
      <p class="text-xs text-gray-500 mt-1">这块区域的作用、字段、交互和限制。</p>
    </div>
  </div>
</div>
```

硬性规则：
- 左右 `data-proto-id` 必须成对；不用的编号不要乱加。
- **禁止嵌套 proto-element**（父区域和子按钮同时挂 id 会导致悬停双高亮）；需要说明子元素时，
  让父级不挂 id，或把子元素移到独立区域。
- 视图切换 / 标签页切换 / 折叠面板后，如锚点位置或可见性变化，调用
  `document.dispatchEvent(new CustomEvent('proto:redraw'))` 重绘。
- 隐藏元素不要保留 proto 锚点（否则会从 0,0 画出错误连线）；收起/切换视图时应移除或跳过不可见锚点。
- 弹窗内元素一般不做连线锚点（遮罩层会挡住连线）。

交互行为（`proto.js` 已实现）：hover 双向高亮、贝塞尔曲线 + 编号圆点、滚动/resize 自动重绘、
移动端左右面板切换。

---

## 7. 组件库与页面模式

优先使用 `shared/proto-ui.css` 的现成类：

- 卡片：`.card` `.card-head` `.card-title` `.card-sub`
- 统计：`.stat-grid` `.stat-card` `.stat-label` `.stat-value` `.stat-change`
- 表格：`.table-wrap` `.data-table`（含 `.cell-strong` `.cell-mono` `.cell-sub`）
- 标签：`.tag` + `.tag-blue/green/orange/red/gray/purple`
- 按钮：`.btn` `.btn-primary` `.btn-danger` `.btn-sm` `.btn-xs` `.btn-link`
- 筛选/表单：`.filter-bar` `.filter-item` `.form-input` `.form-select` `.form-textarea` `.field`
- 开关：`.switch` + `.switch-row`
- 标签页：`.tabs` `.tab` `.tab-panel`；选项块：`.chip` `.chip-mini`
- 问答/图表：`.chat-row` `.bubble` `.mini-metrics` `.bar-chart`
- 提示：`.info-box` `.warn-box`；代码：`.mono` `.code-chip`
- 弹窗/Toast/分页/空状态：`.modal-overlay` `.modal` `.toast` `.pagination` `.empty`

页面模式（详见 `references/page-patterns.md`）：
- 所有页面不使用页面级大标题 + 副标题；页面身份由左侧菜单高亮表达，操作按钮放对应内容卡标题右侧。
- **列表页**：统计卡 + 筛选卡 + 列表卡（标题右侧放主操作按钮）+ 分页；统计/筛选/表格/行操作编号 1~4。
- **表单/向导页**：左侧步骤 + 表单卡（标题右侧放返回列表/保存）+ 底部操作；编号步骤/表单区/底部操作。
- **详情页**：分区信息卡（标题右侧放返回/编辑）+ 明细表；编号信息/明细。
- **设置页**：分组配置卡（标题右侧放保存/恢复默认）+ 右侧运行状态/变更记录。
- **对话/问数页**：对话卡（标题右侧放数据范围/新建对话）+ 底部固定输入 + 右侧可收缩历史面板；编号顺序按
  历史面板、对话区、输入区、示例问题、数据范围。

---

## 8. 交互与原型数据

- 不接后端；静态演示数据 + 轻提示（Toast）即可，不写真实提交。
- 弹窗支持遮罩点击 / ESC / 关闭按钮；按钮有 aria-label。
- 表格行 hover、按钮 `:active` 缩放、输入 focus 品牌色描边，保持统一。
- 示例数据要贴近真实业务字段（参考已有 PRD/现有系统），避免 "test1/test2"。
- 需要状态切换的（Tabs、折叠、开关）用原生 JS，保持零依赖；交互后按需重绘连线。
- 中文文件名与路径无需特殊处理，但 URL 比较时要 `decodeURIComponent`。

---

## 9. PRD 文档接入（可选）

详细步骤见 `references/prd-docs.md`，核心三点：

1. 把 `assets/build-prd.js`、`assets/prd-viewer.html` 放到 `shared/`，`assets/docs-entry.js` 放到
   `shared/` 并在需要显示的页面引入。
2. 在 `build-prd.js` 的 `DOCS` 与 `docs-entry.js` 的 `DOCS` 各加一行（key/dir/source/back 对应好），
   运行 `node shared/build-prd.js` 生成 `shared/prd-content.js`。
3. `docs-entry.js` 会按页面所在文件夹名过滤：模块A页只显示模块A PRD，模块B页只显示模块B PRD；
   没有配置文档的模块自动不显示入口和浮动按钮。

注意：`file://` 下 JS 不能直接 fetch 本地 `.md`，所以必须走构建产物；修改 md 后必须重新构建。
PRD 的常见格式（表格元信息、`\---` 分隔线、blockquote、checklist、代码块）构建脚本已兼容。

---

## 10. 验收清单

运行 `node scripts/verify.js <项目根>`（或在本技能目录执行并传项目路径）：

- [ ] 每个页面有 `#app-sidebar` + `shared/nav.js`
- [ ] 每个页面有 `#connections` + `shared/proto.js`
- [ ] 每个页面引入 `shared/theme.css`（新页面还应引入 `proto-ui.css`）
- [ ] 所有内联 `<script>` 通过语法检查
- [ ] `nav.js` 中每个菜单文件都存在
- [ ] 每个页面的 proto 左右 id 成对（人工或脚本检查）
- [ ] 浏览器截图 1600×1000：布局、表格、中文换行、右侧说明连线正常
- [ ] 折叠菜单、侧栏吸顶、跨模块跳转、移动端切换正常
- [ ] 没有 `<base target>`、没有遗留 PAGE_MAP、没有静态重复菜单

截图命令（Windows Chrome 示例）：

```bash
node scripts/screenshot.js <项目根>
# 或指定页面
node scripts/screenshot.js <项目根> "模块A/1页面一.html" "模块B/1页面一.html"
```

---

## 11. 常见坑（务必避免）

1. **`file://` 限制**：不能直接 fetch/读取本地 md/JSON；要么内联数据，要么构建时打包。
2. **`<base target="_blank">`**：会让整页所有链接新开标签；菜单页绝对不要加，导航链接已强制 `_self`。
3. **静态菜单重复**：菜单只由 nav.js 生成；页面里重复写菜单会在改配置时漏改。
4. **隐藏元素连线**：`display:none` 的锚点会得到 0 尺寸，画出从屏幕左上角出发的线；
   收起/切视图时应移除锚点或跳过绘制。
5. **嵌套 proto-element**：父子都挂 id 会双高亮；需要拆分区域或只保留一个。
6. **侧栏吸顶高度**：header 高度 57px；`#app-sidebar` 用 `sticky top:57px; height:calc(100vh - 57px)`，
   移动端恢复 static。
7. **右侧面板宽度**：桌面 20%，固定；主内容超宽时在内部横向滚动，不要把页面撑出横向滚动条。
8. **CDN 依赖**：Tailwind/FA 需要联网；PRD 阅读页应保持零 CDN 依赖（离线可读）。
9. **中文字体数字**：金额、比率等统一用 mono 字体，避免对不齐。
10. **验收不要只看首页**：每个页面、每个视图（Tab/表单步骤/弹窗）都要截图确认。

---

## 12. 资产索引

| 路径 | 用途 |
|---|---|
| `assets/theme.css` | 基础排版、侧栏、说明面板、连线、移动端 |
| `assets/proto-ui.css` | 统一组件库 |
| `assets/nav.js` | 统一导航（改 `NAV_GROUPS` 即可） |
| `assets/proto.js` | 说明连线与高亮 |
| `assets/docs-entry.js` | PRD 入口（按模块过滤） |
| `assets/prd-viewer.html` | PRD 阅读页 |
| `assets/build-prd.js` | md → prd-content.js 构建脚本 |
| `templates/page-shell.html` | 可直接改的列表页骨架 |
| `references/design-spec.md` | 设计令牌与组件规范 |
| `references/page-patterns.md` | 各页面模式与编号建议 |
| `references/prd-docs.md` | PRD 接入与构建说明 |
| `scripts/verify.js` | 结构 / 语法 / 链接校验 |
| `scripts/screenshot.js` | 批量截图验收 |
