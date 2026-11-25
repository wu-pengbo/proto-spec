# PRD 文档接入（可选）

目标：在原型页面右侧「关联文档」与右下角浮动按钮里打开 PRD，阅读页保持统一原型风格，
并且**按当前模块过滤**（例如模块A页只显示模块A PRD）。

---

## 1. 文件放置

```
<项目根>/shared/
├── docs-entry.js       # 入口脚本（每页引入）
├── prd-viewer.html     # 阅读页
├── build-prd.js        # 构建脚本
├── prd-content.js      # 构建产物（不要手改）
└── theme.css 等通用资产
```

页面里（放在 body 末尾、`proto.js` 之后）：

```html
<script src="../shared/proto.js"></script>
<script src="../shared/docs-entry.js"></script>
```

`docs-entry.js` 会自动在 `#right-panel` 的 Prototype 说明块下方插入「关联文档」，
并在右下角生成浮动「PRD」按钮；**没有配置文档的模块自动不注入任何内容**。

---

## 2. 配置

### 2.1 `shared/build-prd.js`

```js
const DOCS = [
  {
    key: 'wallet',                 // 阅读页 ?doc=wallet
    title: '模块A 产品需求文档',
    short: '模块A PRD',            // 阅读页顶部切换标签
    subtitle: '模块A 功能产品需求文档',
    module: '模块A',
    source: '模块A/模块A_PRD.md',   // 相对项目根目录
    back: '模块A/1页面一.html',     // 阅读页「返回原型」目标
    version: 'v1.0',               // md 中可自动识别时会被覆盖
    updated: '2026-07-06'          // 同上
  }
];
```

### 2.2 `shared/docs-entry.js`

```js
var DOCS = [
  { key: 'moduleA', dir: '模块A', module: '模块A', name: '模块A PRD', source: '模块A/模块A_PRD.md' }
];
```

- `dir` 必须等于页面所在的文件夹名（用于模块过滤）。
- 新增文档 = 这两个数组各加一行 + 重新构建。

---

## 3. 构建与更新

```bash
node shared/build-prd.js          # 构建一次
node shared/build-prd.js --watch  # 监听 md，修改后自动构建
```

Windows 下可在项目根放 `更新文档.bat` / `监听文档.bat` 双击执行。
修改 md 后必须重新构建并刷新阅读页，页面本身不会实时读取 md。

---

## 4. 阅读页行为

- 顶部：文档切换标签、原文链接、返回原型。
- 左侧：目录（h2/h3），滚动高亮。
- 正文：标题、表格、代码块、引用、清单、嵌套列表。
- 元信息：版本、更新日期、模块、来源路径。
- 纯静态、无 CDN 依赖；可直接双击 `prd-viewer.html?doc=xxx` 打开（注意 query 在 file:// 下也可用）。

---

## 5. Markdown 兼容说明

构建脚本已处理：

- 元信息：blockquote 形式 `> **文档版本**：v1.0`；表格形式 `|文档版本|v1.0|` + `|日期|...|`
- 分隔线：`---` 与 `\---`
- 表格：标准 pipe 表格，支持左右/居中对齐
- 列表：有序/无序、嵌套、`- [ ]` 待办清单
- 代码块：``` 包裹（含 mermaid 源码，按代码展示）
- 引用块、粗体、行内代码、链接

不支持：图片引用、复杂 HTML、脚注、任务列表以外的扩展语法。
如 PRD 有图片，建议改成文字描述或把图片放到同目录并手工在阅读页插入。

---

## 6. 常见问题

| 现象 | 原因 / 处理 |
|---|---|
| 改了 md，阅读页没变 | 没重新构建；执行 `node shared/build-prd.js` 后刷新 |
| 页面右侧没有关联文档 | 当前模块没配 `dir`，或 `dir` 与文件夹名不一致 |
| 点 PRD 新开标签 | 默认行为；如需当前页打开，改 `docs-entry.js` 里链接的 `target` |
| 表格错位 / 出现 `\---` | md 用了不支持的格式；参考第 5 节修正 |
| 阅读页空白 | `shared/prd-content.js` 缺失或构建失败，检查控制台与构建输出 |
| 文档日期不更新 | 版本/日期需写在 md 的元信息里（blockquote 或表格），构建时自动读取 |
