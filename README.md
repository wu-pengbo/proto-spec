# proto-spec

> 后台高保真 HTML 原型规范 / 生成技能（DeepSeek Harness Skill）

`proto-spec` 是一套用于制作**评审用静态后台原型**的技能包：统一的视觉令牌、页面骨架、
可折叠吸顶导航、右侧 Prototype 说明面板与连线、列表/表单/详情/设置/对话式页面模式，
以及可选的 PRD 阅读能力。

适用于产品经理、设计师、前端同学快速产出可点击、可评审、可交付的 HTML 原型，
而不是用于生产环境的前端工程。

---

## 包含内容

```
proto-spec/
├── SKILL.md                 # 技能主说明（触发场景、流程、规则、验收清单）
├── assets/                  # 可直接复制的通用资产
│   ├── theme.css            # 基础排版 / 导航 / 说明面板 / 连线 / 响应式
│   ├── proto-ui.css         # 统一组件库（卡片/表格/按钮/表单/弹窗等）
│   ├── nav.js               # 统一导航（改 NAV_GROUPS 即可）
│   ├── proto.js             # 说明连线 / 悬停高亮 / 重绘
│   ├── docs-entry.js        # 可选：PRD 入口（按模块过滤）
│   ├── prd-viewer.html      # 可选：PRD 阅读页
│   └── build-prd.js         # 可选：PRD 构建脚本
├── templates/
│   └── page-shell.html      # 可直接改的列表页骨架
├── references/
│   ├── design-spec.md       # 设计令牌与组件规范
│   ├── page-patterns.md     # 5 类页面模式与说明编号建议
│   └── prd-docs.md          # PRD 接入与构建说明
├── scripts/
│   ├── verify.js            # 结构 / 内联脚本语法 / 连线编号 / 菜单链接校验
│   └── screenshot.js        # 批量 1600×1000 截图验收
├── CHANGELOG.md
└── VERSION
```

---

## 安装到 DSH

### 方式一：克隆到技能目录（推荐）

```bash
git clone git@github.com:wu-pengbo/proto-spec.git ~/.dsh/skills/proto-spec
```

Windows PowerShell：

```powershell
git clone git@github.com:wu-pengbo/proto-spec.git "$HOME\.dsh\skills\proto-spec"
```

### 方式二：使用安装脚本

```powershell
# Windows
.\install.ps1
```

```bash
# macOS / Linux
./install.sh
```

安装脚本会把技能复制到 `~/.dsh/skills/proto-spec`；如果已有同名技能，会先备份。

安装后重启 DSH 会话（或新开一个会话），技能会出现在技能列表中。

---

## 使用

在对话中直接描述原型需求即可触发，例如：

- “用 proto-spec 做一套会员管理后台原型，包含列表、详情、设置”
- “把现有这几个 HTML 页面统一成这套原型风格，左侧菜单合并”
- “给这个后台原型补右侧说明面板和连线”
- “接入 PRD，让右侧能查看需求文档”

也可以显式点名：

> 用 `proto-spec` 技能生成……

---

## 校验与截图

在当前项目根目录执行：

```bash
node <skill-dir>/scripts/verify.js .
node <skill-dir>/scripts/screenshot.js .
```

`verify.js` 检查页面结构、内联脚本语法、连线编号成对、菜单目标存在等；
`screenshot.js` 调用本机 Chrome/Edge 批量输出 1600×1000 截图到 `screenshots/`。

---

## 说明

- 本技能产出的原型依赖 Tailwind CDN + FontAwesome 6.4；PRD 阅读页无 CDN 依赖。
- `assets/` 中的脚本和样式是生成原型的起点，不是框架；按项目需要裁剪。
- 详细规范请看 [SKILL.md](SKILL.md) 与 `references/`。

---

**Version**: 1.0.2
