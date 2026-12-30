# SEO URL 与关键词映射表（seo-keyword-map.md）

生成基准：`2026-12-29`
主域名与规范：`https://flclashwiki.blog/`（统一 HTTPS、尾斜线 `always`、自引用 canonical、`lang="zh-CN"`）
实际构建可索引页面总数：**42 页**（13 个 P0 静态页 + 9 篇原创指南 + 20 个动态品牌详情页 `/airports/{slug}/`；另含 `noindex` 的 `/404.html`）。

## 2.5 已导入机场品牌详情页（20 页，均含 `WebPage` + `BreadcrumbList` JSON-LD）

已从 `raw-data/source/机场资料库_前20家_2026-12-23.md` 生成以下 20 个规范详情路由（全部标注推广返佣披露与 `rel="sponsored noopener noreferrer"`，无重复 Title）：
- `/airports/lingdongyun/`（灵动云）、`/airports/twilight/`（暮光加速）、`/airports/breezenet/`（微风网络）、`/airports/flycat/`（飞猫云）、`/airports/dalaoyun/`（大佬云）
- `/airports/flyv/`（飞V）、`/airports/wavenet/`（浪网）、`/airports/invisible/`（隐形人）、`/airports/laddercloud/`（梯子云）、`/airports/wuyoulink/`（无忧连接）
- `/airports/firefly/`（Firefly）、`/airports/quanqiucloud/`（全球云）、`/airports/onlyrabbit/`（唯兔云）、`/airports/civetnet/`（灵猫网络）、`/airports/kuajie/`（跨界云）
- `/airports/flashleap/`（闪跃）、`/airports/sogocloud/`（Sogo云）、`/airports/stardream/`（星岛梦）、`/airports/lightspeed/`（光速云）、`/airports/shenxing/`（神行加速）

## 1. 核心 P0 页面与静态路由（13 页）

| 路由 | Canonical URL | 页面 Title | H1 | 主关键词 / 意图 | JSON-LD 类型 |
| --- | --- | --- | --- | --- | --- |
| `/` | `https://flclashwiki.blog/` | FlClashWiki｜FlClash 机场推荐、下载与中文配置教程（2027） | FlClash 中文百科：从机场选择到配置入门 | FlClash、FlClashWiki（品牌与总览导航） | `WebSite`, `WebPage` |
| `/what-is-flclash/` | `https://flclashwiki.blog/what-is-flclash/` | FlClash 是什么？客户端、Mihomo 与机场的区别 - FlClashWiki | FlClash 是什么，有什么用途？ | FlClash是什么、FlClash有什么用（概念边界） | `WebPage`, `BreadcrumbList` |
| `/airports/` | `https://flclashwiki.blog/airports/` | 2027 FlClash 机场推荐｜订阅兼容与套餐价格对比 - FlClashWiki | FlClash 机场推荐：找到兼容的订阅服务 | FlClash机场、FlClash机场推荐、FlClash梯子（目录与筛选） | `WebPage`, `BreadcrumbList` |
| `/download/` | `https://flclashwiki.blog/download/` | FlClash 下载指南｜Windows、Android、macOS、Linux - FlClashWiki | FlClash 客户端下载与平台指南 | FlClash下载、FlClash最新版、各系统架构（官方发布引导） | `WebPage`, `BreadcrumbList` |
| `/guides/` | `https://flclashwiki.blog/guides/` | FlClash 中文配置教程与百科指南 - FlClashWiki | FlClash 中文配置教程与技术百科 | FlClash教程、FlClash使用方法（学习中心） | `WebPage`, `BreadcrumbList` |
| `/compatibility/` | `https://flclashwiki.blog/compatibility/` | FlClash 机场兼容性查询｜客户端与协议适配 - FlClashWiki | FlClash 机场兼容性查询与选购向导 | FlClash支持哪些机场、FlClash协议（规则筛选与术语） | `WebPage`, `BreadcrumbList` |
| `/compare/` | `https://flclashwiki.blog/compare/` | FlClash 机场套餐对比｜价格、流量、设备与证据 - FlClashWiki | FlClash 机场套餐横向对比 | FlClash机场比较、FlClash价格（横向比较器） | `WebPage`, `BreadcrumbList` |
| `/tests/` | `https://flclashwiki.blog/tests/` | FlClash 机场测速证据与单位说明｜Mbps 与 MB/s - FlClashWiki | FlClash 机场测速证据与单位说明 | FlClash机场测速、Mbps与MB/s（证据与单位） | `WebPage`, `BreadcrumbList` |
| `/troubleshooting/` | `https://flclashwiki.blog/troubleshooting/` | FlClash 常见问题｜无法连接、配置与订阅排查 - FlClashWiki | FlClash 故障排查：四层可逆定位法 | FlClash连不上、FlClash导入失败（故障诊断与 FAQ） | `WebPage`, `BreadcrumbList` |
| `/methodology/` | `https://flclashwiki.blog/methodology/` | 资料与测评方法｜价格折算、单位与核验口径 - FlClashWiki | FlClashWiki 资料与测评方法 | 测评口径、核验状态（E-E-A-T 方法论） | `WebPage`, `BreadcrumbList` |
| `/about/` | `https://flclashwiki.blog/about/` | 关于本站｜FlClashWiki（flclashwiki.blog）独立身份说明 | 关于 FlClashWiki（flclashwiki.blog） | FlClashWiki、flclashwiki.blog（独立身份声明） | `WebPage`, `BreadcrumbList` |
| `/disclosure/` | `https://flclashwiki.blog/disclosure/` | 商业关联与推广披露 - FlClashWiki | 商业关联与推广披露 | 推广披露、商业关联（透明声明） | `WebPage`, `BreadcrumbList` |
| `/changelog/` | `https://flclashwiki.blog/changelog/` | 更新记录与勘误日志 - FlClashWiki | FlClashWiki 更新记录与勘误 | 更新记录、勘误（版本与核验日志） | `WebPage`, `BreadcrumbList` |

## 2. 原创中文百科文章（9 页，均包含 `Article` + `BreadcrumbList` JSON-LD）

| 路由 | 分类 | 关键词覆盖 | 核验/更新日 |
| --- | --- | --- | --- |
| `/guides/getting-started/` | 入门必读 | FlClash入门、FlClash怎么用、FlClash新手教程 | `2026-12-29` |
| `/guides/flclash-overview/` | 入门必读 | FlClash是什么、Mihomo、Concord内核 | `2026-12-29` |
| `/guides/airport-selection/` | 机场选购 | FlClash机场推荐、FlClash机场、FlClash梯子 | `2026-12-29` |
| `/guides/download-and-architecture/` | 下载与平台 | FlClash下载、FlClash安卓版、Windows、Mac、Linux | `2026-12-29` |
| `/guides/subscription/` | 订阅与配置 | FlClash订阅、FlClash机场订阅、FlClash Profile | `2026-12-29` |
| `/guides/rules-and-modes/` | 订阅与配置 | FlClash规则、FlClash全局模式、FlClash代理组 | `2026-12-29` |
| `/guides/system-proxy-and-tun/` | 订阅与配置 | FlClash TUN、FlClash系统代理、Android VPN | `2026-12-29` |
| `/guides/connection-troubleshooting/` | 故障排查 | FlClash连不上、FlClash导入失败、FlClash排查 | `2026-12-29` |
| `/guides/plans-and-speedtests/` | 机场选购 | FlClash机场测速、FlClash价格、Mbps/MB/s、GB/GiB | `2026-12-29` |

## 3. 内链结构与技术 SEO 控制

- **内链路径**：首页 → 认识 FlClash → 教程与下载；首页 → 机场目录 → 兼容性向导/比较器 → 方法论与披露；下载 → 架构教程；排查 → 四层排错长文与 FAQ。
- **不生成重复垃圾页**：大小写变体（`flclash`/`FLClash`/`FlClash`）统一归口到唯一语义路由；无数据品牌不生成空 `/airports/{slug}/`；筛选状态不生成海量重复可索引 URL。
- **Sitemap 与 robots**：`dist/sitemap.xml` 与实际可索引规范 URL 集合完全一致（42/42），`dist/robots.txt` 允许抓取并指向 `https://flclashwiki.blog/sitemap.xml`。
- **结构化数据合规**：未编造评分、评论星级、虚假价格或假组织认证信息。
