# FlClashWiki 内容与 SEO 升级变更报告（2026-12-30）

本轮按《全站内容与 SEO 优化执行指令》完成。所有改动都在本地工作目录内，**没有部署、没有推送远程、没有向任何搜索引擎提交**。项目不是 git 仓库，没有提交记录可查，改动范围以本报告第 1 节为准。

报告里凡是写「通过」的地方，后面都附有实际执行的命令和输出摘要；没有执行或无法确认的事项，集中列在第 7 节。

---

## 1. 变更文件与 URL

### 1.1 URL 变化

现有 URL **全部保留，没有改路径，也没有删除页面**，因此本轮不需要任何 301 重定向。

| 类型 | URL | 说明 |
| --- | --- | --- |
| 新增 | `/wiki/` | 技术百科：术语表、客户端与内核对照、配置基本结构 |
| 新增 | `/guides/windows-install/` | Windows 下载与安装指南 |
| 新增 | `/guides/android-guide/` | Android 使用指南 |
| 新增 | `/guides/macos-install/` | macOS 下载与安装指南 |
| 新增 | `/guides/linux-install/` | Linux 安装与常见问题 |
| 保留并重写 | `/`、`/what-is-flclash/`、`/download/`、`/troubleshooting/`、`/changelog/`、`/about/` | 见第 3 节 |
| 保留并重写 | `/guides/flclash-overview/`、`/guides/subscription/`、`/guides/system-proxy-and-tun/`、`/guides/connection-troubleshooting/`、`/guides/airport-selection/` | 核心长文 |
| 保留并修订 | `/guides/`、`/guides/getting-started/`、`/guides/download-and-architecture/`、`/guides/rules-and-modes/`、`/airports/` | 事实修正与内链 |
| 未改动 | `/compatibility/`、`/compare/`、`/tests/`、`/methodology/`、`/disclosure/`、`/guides/plans-and-speedtests/`、20 个 `/airports/{slug}/` | lastmod 保持原日期 |

构建结果：48 个 HTML（47 个可索引页面 + 404）。上一轮为 43 个。

**关于指令中的建议路径**：指令给出了 `/guide/…`、`/wiki/core/`、`/download/windows/`、`/troubleshooting/subscription/` 等建议路径，并说明「若当前路由语义相同则沿用当前路径」。本站已有 `/guides/{slug}/` 这套路由，所以沿用了它，对应关系如下：

| 指令建议路径 | 实际承接页面 |
| --- | --- |
| `/guide/` | `/guides/` |
| `/guide/subscription/`、`/troubleshooting/subscription/` | `/guides/subscription/`（导入与失败排查合在一篇，避免两页争同一意图） |
| `/guide/proxy-rules/` | `/guides/rules-and-modes/` |
| `/guide/tun/` | `/guides/system-proxy-and-tun/` |
| `/wiki/core/` | `/guides/flclash-overview/` |
| `/wiki/configuration/` | `/wiki/#config` + `/guides/subscription/`（暂未单独成页） |
| `/download/windows/` 等四个平台页 | `/guides/windows-install/`、`android-guide`、`macos-install`、`linux-install` |
| `/troubleshooting/connection/` | `/guides/connection-troubleshooting/` |

### 1.2 改动的文件

**站点配置与数据**

- `src/lib/site.ts`：首页 title/description、导航（7 项）、页脚分组、`PAGE_UPDATED` 按页更新日期、`upstreamVerifiedDate`、`publisherLd()`
- `src/content.config.ts`：新增分类「技术百科」，新增 `appliesTo`、`systems` 字段
- `src/lib/types.ts`：平台数据新增字段
- `src/data/normalized/platforms.json`：核对日期、发布时间说明、内核说明、各平台安装提示、对应指南
- `src/data/normalized/faq.json`：重写为 12 条（其中 8 条用于首页）
- `src/data/normalized/glossary.json`：修正 Mihomo、Concord 词条
- `src/data/normalized/changelog.json`：新增 2 条本轮记录
- `src/data/normalized/upstream-releases.json`：**新增**，v0.9.7 / v0.9.6 / v0.9.5 摘要

**页面与组件**

- `src/pages/index.astro`（重写）、`what-is-flclash.astro`（重写）、`download.astro`、`troubleshooting.astro`、`changelog.astro`、`about.astro`、`wiki.astro`（**新增**）
- `src/pages/guides/[slug].astro`、`guides/index.astro`、`airports/index.astro`
- `src/pages/sitemap.xml.ts`、`search-index.json.ts`
- `src/components/HeroNebula.astro`、`Header.astro`、`Footer.astro`、`PlatformSelector.astro`、`DisclosureBanner.astro`

**文章（`src/content/guides/`）**

- 新增：`windows-install.md`、`android-guide.md`、`macos-install.md`、`linux-install.md`
- 重写：`flclash-overview.md`、`subscription.md`、`system-proxy-and-tun.md`、`connection-troubleshooting.md`、`airport-selection.md`
- 修订：`getting-started.md`、`download-and-architecture.md`、`rules-and-modes.md`
- 仅调整排序号：`plans-and-speedtests.md`（内容与更新日期未变）

**脚本**

- `scripts/audit-seo.mjs`：新增 OG 字段、FAQPage 与可见内容一致性、noindex 与 sitemap、`target="_blank"` 的 `noopener`、description 长度、lastmod 格式检查
- `scripts/verify-site.mjs`：新增 14 条路由 × 3 种视口的扫描、首页目录与按钮检查、4 张新截图
- `scripts/report-pages.mjs`：**新增**，从构建结果读出各页元数据与字数
- `scripts/indexnow-submit.mjs`：**新增**，IndexNow 待配置方案（见第 6 节）
- `package.json`：新增 `indexnow` 命令
- `.claude/launch.json`：本地预览配置（端口 4330，因为 4321 被另一个项目占用）

**未改动**：LOGO、配色、Sakura Nebula 视觉、角色图片、`raw-data/`、`brands.json` / `plans.json` 等品牌资料、`public/robots.txt`、`public/_headers`。

---

## 2. 首页与导航

### 2.1 首屏

| 项目 | 之前 | 现在 |
| --- | --- | --- |
| 小标识 | Sakura Nebula · 独立中文技术百科 · 非官方项目站点 | FlClashWiki · 独立中文技术百科 |
| H1 | FlClash 中文百科：从机场选择到配置入门 | FlClash 中文百科：从认识 FlClash 到掌握全平台网络配置 |
| 主按钮 | FlClash 机场推荐 | 认识 FlClash |
| 次按钮 | 开始新手教程、可信下载入口 | 客户端下载、配置教程 |
| 版本条 | 已核实上游版本 v0.9.7（2026-12-20） | 最近已核实版本 v0.9.7（上游发布页，2026-12-30 核对）· 支持平台 · 非 FlClash 官方站点 |

H1 在视觉上分两段（第二段为渐变色），语义上是一个 `<h1>`。版本条的版本号链接到上游发布页；因为无法保证它永远是最新版，文案用的是「最近已核实版本」。

### 2.2 首页模块顺序

首屏 → 本页目录 → FlClash 是什么 → 六项核心功能 → 工作原理（五步流程图）→ 下载及系统兼容性 → 配置教程（六步 + 阅读进度）→ 与 Clash、Mihomo、Concord 的区别 → 机场及订阅怎么选 → 常见问题（8 条）→ 教程与专题文章 → 版本资料 → 关于本站。

首页 `<main>` 内汉字约 5,800 个，其中机场目录卡片与筛选器占了相当一部分，百科正文（各模块的说明文字）约 2,500–3,000 字。

**两处需要你知道的取舍：**

1. **首页移除了「测速与套餐证据」模块。**它原本展示的是空状态（没有测速数据），放在百科首页上意义不大。`/tests/` 页面本身没有动，首页机场模块的正文里保留了到它的链接。如果你希望恢复，在 `index.astro` 里重新引入 `TestEvidenceGallery` 即可。
2. **机场目录和筛选器保留在首页**，但从第 4、5 屏移到了百科内容之后，并在前面加了「兼容性优先于排名」的说明和「顺序是编辑顺序、没有实测数据」的声明。

### 2.3 导航

`首页｜FlClash 是什么｜客户端下载｜配置教程｜技术百科｜故障排查｜机场推荐`

「版本与更新记录」「关于本站」放在页脚和移动端抽屉菜单里。桌面导航改为在 1080px 以下折叠成菜单（原来是 960px），因为多了一项之后 960–1080 之间放不下。

---

## 3. 各页面的搜索意图与元数据

以下数据由 `node scripts/report-pages.mjs` 从构建结果读出。

| URL | 主要意图 | Title | H1 |
| --- | --- | --- | --- |
| `/` | FlClash（品牌/定义） | FlClash 中文百科 2027 - 客户端下载、配置教程与使用指南 | FlClash 中文百科：从认识 FlClash 到掌握全平台网络配置 |
| `/what-is-flclash/` | FlClash 是什么 | FlClash 是什么？功能、原理及使用场景 - FlClashWiki | FlClash 是什么？从客户端、代理内核到订阅节点的完整中文介绍 |
| `/download/` | FlClash 下载 | FlClash 客户端下载与系统兼容性（Windows、Android、macOS、Linux） | FlClash 客户端下载与系统兼容性 |
| `/guides/windows-install/` | FlClash Windows | FlClash Windows 下载与安装指南｜x64 / ARM64 选择与首次运行 - FlClashWiki | FlClash Windows 客户端下载与安装：如何选择架构、检查权限及完成首次运行 |
| `/guides/android-guide/` | FlClash Android / 安卓 | FlClash 安卓版下载与使用指南｜APK 架构选择、VPN 授权与连接自查 - FlClashWiki | FlClash Android 使用指南：APK 版本选择、配置管理与连接自查 |
| `/guides/macos-install/` | FlClash macOS | FlClash macOS 下载与安装指南｜芯片选择与首次打开 - FlClashWiki | FlClash macOS 下载与安装指南：芯片选择、首次打开与 Homebrew |
| `/guides/linux-install/` | FlClash Linux | FlClash Linux 安装与常见问题｜DEB、RPM、AppImage - FlClashWiki | FlClash Linux 安装与常见问题：DEB、RPM、AppImage 与托盘图标 |
| `/guides/download-and-architecture/` | 架构怎么选 | （未改） | （未改） |
| `/guides/` | FlClash 教程 | FlClash 使用教程：从首次安装到配置与排查 - FlClashWiki | 同 title 主体 |
| `/guides/getting-started/` | FlClash 新手入门 | （未改） | （未改） |
| `/guides/subscription/` | FlClash 订阅 / 订阅失败 | FlClash 订阅导入与更新教程｜链接、YAML 配置与解析错误排查 - FlClashWiki | FlClash 订阅导入与更新教程：从链接、YAML 配置到解析错误 |
| `/guides/rules-and-modes/` | FlClash 规则 / 代理组 | FlClash 代理组、规则模式与分流机制｜规则、全局、直连的区别 - FlClashWiki | FlClash 代理组、规则模式与分流机制：规则、全局与直连有什么区别 |
| `/guides/system-proxy-and-tun/` | FlClash TUN | FlClash TUN 模式与系统代理的区别｜接管范围、权限、冲突与恢复 - FlClashWiki | FlClash TUN 与系统代理的区别：网络接管范围、权限及常见冲突 |
| `/wiki/` | FlClash 术语 / 配置概念 | FlClash 技术百科：术语、内核与配置概念 - FlClashWiki | 同 title 主体 |
| `/guides/flclash-overview/` | FlClash 内核 / Mihomo / Concord | FlClash 内核解析｜与 Clash.Meta、Mihomo、Concord 的关系 - FlClashWiki | FlClash 工作原理详解：Clash.Meta、Mihomo 与 Concord 为什么不能混为一谈 |
| `/troubleshooting/` | FlClash 故障（总览） | FlClash 常见故障及排查指南｜无法连接、订阅失败、TUN 冲突 - FlClashWiki | FlClash 常见故障及排查指南 |
| `/guides/connection-troubleshooting/` | FlClash 无法连接 | FlClash 无法连接怎么办？节点延迟正常却连不上的排查步骤 - FlClashWiki | FlClash 无法连接怎么办？从节点延迟、规则命中到 DNS 与日志排查 |
| `/airports/` | FlClash 机场（目录） | （未改） | （未改） |
| `/guides/airport-selection/` | FlClash 机场订阅怎么选 | FlClash 机场订阅怎么选？兼容性、付款周期、条款与真实性核查 - FlClashWiki | 适用于 FlClash 的机场订阅如何选择？配置兼容性、服务条款与真实性核查 |
| `/changelog/` | FlClash 版本 | FlClash 版本记录与上游发布说明｜本站更新日志 - FlClashWiki | FlClash 版本记录与上游发布说明 |
| `/about/` | FlClashWiki | 关于 FlClashWiki：来源与编辑说明｜独立非官方站点 | 关于 FlClashWiki：来源与编辑说明 |

**去重处理**：原来 `/what-is-flclash/` 与 `/guides/flclash-overview/` 的标题都是「FlClash 是什么」，两页争同一个意图。现在前者承担「是什么」，后者改为「工作原理与内核解析」。

**8 篇核心长文的正文汉字数**（只计汉字，不含英文术语、数字、代码块）：

| 文章 | 汉字数 |
| --- | --- |
| FlClash 是什么（`/what-is-flclash/`） | 1,573 |
| Windows 下载与安装 | 1,483 |
| Android 使用指南 | 1,474 |
| 订阅导入与更新 | 1,795 |
| 工作原理与内核解析 | 1,786 |
| TUN 与系统代理 | 1,701 |
| 无法连接怎么办 | 1,858 |
| 机场订阅如何选择 | 1,741 |

macOS 与 Linux 两篇较短（各约 950 字），因为可以核实的内容就这么多，没有为凑字数扩写。

**结构化数据**：首页 `WebSite` + `WebPage` + `FAQPage`；文章页 `Article` + `BreadcrumbList` + `FAQPage`；`/wiki/` 为 `CollectionPage` + `DefinedTermSet`；`/about/` 为 `AboutPage`。发布者统一是 FlClashWiki 自己，没有评分、评论、价格类标记，也没有把本站标成软件发布者。`FAQPage` 里的每个问答都与页面上可见的文字逐字一致（审计脚本会检查）。

---

## 4. 技术事实的来源与核对

核对日期均为 **2026-12-30**。

| 事实 | 来源 | 核对方式 |
| --- | --- | --- |
| 上游仓库为 `concord-net/FlClash`；旧地址 `chen08209/FlClash` 返回 301 并跳转过去 | GitHub | 直接请求旧地址，得到 `301 -> https://github.com/concord-net/FlClash` |
| 最新正式版为 v0.9.7 | `releases/latest` | 请求得到 `302 -> /releases/tag/v0.9.7` |
| v0.9.7 发布时间 | 发布页 HTML 时间戳 | `2026-12-20T19:27:15Z`（UTC），即北京时间 12-21 凌晨；上游 CHANGELOG 标题写的是 2026-12-21。两个日期站内都已注明 |
| v0.9.7 的 16 个安装包与 SHA256SUMS | 发布页 `expanded_assets` | 文件名与 `platforms.json` 逐一比对一致 |
| 「基于 Concord 内核的多平台代理客户端」、支持 Android / Windows 10+ / macOS 12+ / Linux、GPL-3.0 | 上游 README（中英文） | 读取 `raw.githubusercontent.com` 原文 |
| macOS 未公证、`xattr` 命令、Homebrew 命令、Linux 托盘说明、免责声明、链接导入格式、Android 自动化 Action | 上游 README | 同上 |
| v0.9.6（2026-12-15）改用 Concord 内核、原 Go 内核移除；relay 代理组、部分 Shadowsocks 加密方式、smart 组 LightGBM 选项不再支持 | 上游 CHANGELOG | 读取原文 |
| v0.9.6 之前使用 mihomo 内核 | 上游 CHANGELOG | v0.9.2、v0.9.4 有「Update the core to mihomo v1.19.33 / v1.19.34」条目 |
| v0.9.7 的配置校验、TUN 授权、Android VPN 地址、Linux auto-redirect、订阅 User-Agent 等变化 | 上游 CHANGELOG | 读取原文 |
| 上游平台列表与发布页都没有 iOS | README + 发布页 | 同上 |

**本轮修正的旧错误**：

1. 「Rust 实现的 Concord 内核」——上游文档里找不到这个说法的依据（CHANGELOG 只说「内置 Rust TUN 栈」），已删除。
2. 「继续兼容常见 Clash/Mihomo YAML 配置」——说得过满。v0.9.6 明确列出了不再支持的项目，已改为如实说明。
3. 「自仓库迁至 concord-net 后（v0.9.6+）」——仓库迁移的时间没有核实过，已改为只陈述内核切换的版本。
4. macOS 隔离属性命令原来写的是 `/Applications/FlClash.app`，README 原文是 `/Applications/FlClash*.app`，已改为一致。
5. 一条常见问题说「当前机场推荐列表显示待导入资料」，但目录里早已有 20 家品牌，已替换。
6. 披露横幅里「如后续收录的服务包含推广返佣」与现状不符（已经收录了），已改写。

---

## 5. 构建与测试结果

| 命令 | 结果 |
| --- | --- |
| `npm run test` | 7 项全部通过，0 失败 |
| `npm run check` | 48 个文件，0 errors，0 warnings，1 hint（`SearchModal.astro` 里一个可以改成 async 的函数，原有代码，未动） |
| `npm run build` | 导入 → 校验 → 构建成功，48 个页面 |
| `npm run audit:seo` | 通过。48 个 HTML，47 个可索引 URL 与 sitemap 完全对应，1 条警告（见下） |
| `npm run verify:ui` | 退出码 0。控制台错误 0，资源加载失败 0 |

`verify:ui` 的细项（本机 Chrome 无头模式，对 `dist/` 的静态输出测试）：

- 首页在 375、390、768、1024、1440 五种宽度下均无横向溢出；
- 14 条关键路由 × 375 / 768 / 1440 三种宽度，共 42 项：全部返回 200、无横向溢出、恰好一个 H1 且完整位于视口内；
- 首页目录 10 个链接都能定位到真实的章节；首屏三个按钮在三种宽度下都可见；
- 原有交互全部正常：星语路线弹层及 Esc 关闭、站内搜索、暂停动效、夜间模式及持久化、学习进度勾选、机场目录 20 张卡片、套餐对比、下载页平台切换、选购向导筛选、移动端菜单、reduced-motion。

另外在 1100px 宽度下用浏览器手动看了一次首页，导航 7 项完整显示，无溢出。

截图在 `reports/screenshots/`。注意：`verify:ui` 按原有逻辑重新生成了 01–11 号截图（覆盖了上一轮的），并新增了 12–15 号。

**过程中出现并已修复的问题**

| 问题 | 状态 |
| --- | --- |
| `/what-is-flclash/` 在 375px 宽度下横向溢出（scrollWidth 618）。原因是窄屏时网格列写成了 `1fr`，被对照表撑开 | 已修复，改为 `minmax(0, 1fr)`；文章页模板同样处理。重新扫描 42 项无失败 |
| 本轮新写的 5 个 title 达到或超过 60 字符（最长 72） | 已收短，现在最长 58 字符 |
| 首屏版本条的分隔符在换行处落在行首 | 已改为用间距分隔 |

**仍然存在的警告**

- `/airports/wuyoulink/` 的 description 为 206 字符，超过建议长度。它由品牌资料自动生成，本轮没有动品牌数据，留给你决定是否调整。
- `/guides/download-and-architecture/` 的 title 为 60 字符，是原有标题，未改。

---

## 6. 上线后需要站长执行的事项

### 6.1 是否需要 301

**不需要。**本轮没有删除或改动任何已有 URL。

### 6.2 Bing 验证

**项目里没有找到任何 Bing 验证文件或验证标签**（没有 `BingSiteAuth.xml`，也没有 `msvalidate.01`）。指令里提到「保留之前的 Bing 验证设置」，但本地没有可以保留的东西。如果你已经在别处（比如 DNS 记录）完成了验证，那不受本轮影响；如果是用文件或 meta 标签验证的，请把它提供给我或放进 `public/`。

### 6.3 IndexNow

**尚未配置 key，本轮没有提交任何 URL。**我没有生成占位 key，因为一个没有真正部署的 key 文件会被误认为已经配置好。已准备好脚本 `scripts/indexnow-submit.mjs`，步骤是：

1. 生成一个 key（8–128 位字母数字），在 `public/` 下放 `<key>.txt`，内容就是这个 key；
2. 部署，确认 `https://flclashwiki.blog/<key>.txt` 能公开访问；
3. 预览要提交的 URL（不联网）：
   ```bash
   INDEXNOW_KEY=<key> node scripts/indexnow-submit.mjs --since=2026-12-30
   ```
4. 确认无误后加 `--submit` 真正提交。

脚本会校验 key 文件是否存在且内容一致，只提交 `lastmod` 不早于指定日期的 URL，不支持无条件提交全站。按本轮的 lastmod，`--since=2026-12-30` 会提交 21 个 URL（首页与 8 个栏目页，加上 12 篇新增或修订过的文章）。IndexNow 只是通知搜索引擎有变化，不保证收录。

### 6.4 Bing Webmaster Tools（需要你的账号）

部署之后请在 Bing Webmaster Tools 里：

1. 提交 `https://flclashwiki.blog/sitemap.xml`，确认读取到 47 个 URL；
2. 用 URL Inspection 检查 `/`、`/what-is-flclash/`、`/download/`、`/wiki/` 和一篇新文章，确认能抓取、canonical 正确；
3. 配置好 IndexNow 后，在 IndexNow 页面确认收到提交；
4. 之后定期看 Search Performance。

### 6.5 观察表（待填）

没有真实数据，以下全部留空，不做预测。

| 查询词 | 时间点 | 展示次数 | 点击量 | CTR | 平均排名 | 被索引的 URL |
| --- | --- | --- | --- | --- | --- | --- |
| FlClash | 第 7 天 | | | | | |
| FlClash | 第 14 天 | | | | | |
| FlClash | 第 28 天 | | | | | |
| FlClash 下载 | 第 7 / 14 / 28 天 | | | | | |
| FlClash 教程 | 第 7 / 14 / 28 天 | | | | | |
| FlClash 订阅 | 第 7 / 14 / 28 天 | | | | | |
| FlClash 是什么 | 第 7 / 14 / 28 天 | | | | | |
| FlClash 无法连接 | 第 7 / 14 / 28 天 | | | | | |

Bing 首页前三是长期目标，本轮改动不构成对排名或收录时间的任何保证。

---

## 7. 未执行、无法确认与待核事项

### 7.1 需要服务器或线上环境才能验证

- **线上状态未知。**从本机请求 `https://flclashwiki.blog/` 时域名无法解析，所以没法确认站点是否已经上线、线上是哪个版本、有哪些 URL 已被收录。本报告里的状态码、canonical、sitemap 等结论，全部来自本地构建结果。
- `_headers` 里的缓存与安全头是否生效、HTTPS 与主域跳转、404 页是否返回 404 状态码，都取决于部署平台，本地无法验证。
- 上游下载链接只核对了文件名存在，没有逐个下载验证。

### 7.2 没有核实、因此没有写进正文的内容

- **Concord 内核的实现方式。**README 的构建章节提到「Go 内核和 Rust 库」，CHANGELOG 又说「Go 内核已移除」，两处不一致。站内只陈述「内核是 Concord、v0.9.6 起切换」，没有写实现语言。
- **Android 的最低系统版本。**README 没有写，站内标注为「以发布页为准」。
- **客户端界面上的具体按钮名称。**我没有在真机上运行 v0.9.7，所以文章里只描述功能和页面（配置页面、请求页面、关于页面等上游文档里出现过的名称），没有写具体按钮文字，也没有放界面截图。
- **「规则 / 全局 / 直连」三个出站模式的名称**沿用自原有文章，CHANGELOG 里只能确认存在「出站模式」及其按钮，三个名称没有在 v0.9.7 界面上核对。
- **`url-test`、`fallback`、`load-balance` 代理组在 Concord 下的支持情况**没有核实。文章里把它们表述为「Clash 生态里常见的类型」，并提示以对应版本的发布说明为准。
- **安装包大小**沿用 2026-12-29 的记录。今天 GitHub API 返回 403（未登录的请求额度用完），只通过发布页核对了文件名。

### 7.3 需要你决定或补充的事项

- **联系方式。**项目里没有任何真实的联系邮箱或反馈渠道，所以「关于本站」如实写了「目前没有公开专用的联系邮箱」。有的话请告诉我，我补上。
- **作者署名。**没有找到已存在的作者档案，文章统一署名「FlClashWiki 编辑部」（机构署名），没有编造个人作者或资历。本轮文章由我依据上游资料撰写，是否在站内说明内容的撰写方式，由你决定。
- **机场数据没有动。**20 家品牌的价格、流量、节点数、优惠码等，全部保持你原来导入的资料，我没有核对它们现在是否仍然准确。
- **OG 分享图**（`og-default.png`）有 1 MB，偏大。它是原有的真实图片，本轮没有改。建议之后压缩，不影响功能。
- **`/wiki/configuration/` 没有单独成页**，目前由 `/wiki/#config` 和订阅教程承接。等有更多可核实的内容（比如 Concord 支持的字段清单）再拆出来更合适。

### 7.4 明确没有做的事

- 没有部署、没有推送、没有覆盖线上站点；
- 没有向 Bing、IndexNow 或任何搜索引擎提交；
- 没有复制或改写其他站点的文章，没有添加跨站互链；
- 没有新增或修改任何品牌的价格、测速、评价；
- 没有创建只换关键词的页面，没有为 FlClash / FLCLASH / flclash 分别建页。

---

## 8. 复现方法

```bash
npm run test          # 单元测试
npm run check         # 类型检查
npm run build         # 导入数据 + 校验 + 构建
npm run audit:seo     # 审计 dist/ 的 SEO 要素
npm run verify:ui     # 浏览器验证（需要本机有 Chrome 或 Edge）
node scripts/report-pages.mjs   # 各页 title / H1 / 字数一览
```
