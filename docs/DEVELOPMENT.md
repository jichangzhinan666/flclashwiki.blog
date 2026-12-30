# FlClashWiki 开发说明

独立的 **FlClash 中文技术百科**（Sakura Nebula 视觉体系），使用 Astro 5 + TypeScript 构建，面向 Cloudflare Pages 静态部署。

> **独立身份声明**：本站不是 FlClash 官方站点、非官方开发团队，不托管客户端安装包，也不出售代理节点。所有下载直链均指向维护者官方仓库 `https://github.com/concord-net/FlClash`。

## 技术栈与目录结构

- **框架**：Astro 5（`output: 'static'`，统一 `trailingSlash: 'always'`，严格 TypeScript）
- **视觉主题**：Sakura Nebula（樱语星云），含原创分层星云背景、原创学习向导「星语」、日夜模式切换与动效暂停控制
- **目录**：
  - `raw-data/`：用户原始资料导入目录（构建过程永不修改）
  - `src/data/normalized/`：经导入与校验脚本生成的规范化 JSON 数据（含已核验平台包 `platforms.json`）
  - `src/content/guides/`：13 篇原创中文教程与专题文章（含 Windows、Android、macOS、Linux 四篇平台指南）
  - `src/components/`：导航、首屏、搜索弹窗、学习路线、平台分流、选购向导、对比器、测速灯箱等组件
  - `src/pages/`：全站 P0 路由、`sitemap.xml.ts`、`search-index.json.ts`、动态 `/airports/[slug]/` 与 `/guides/[slug]/`
  - `src/lib/`：类型定义、折算月价/单位/匹配纯函数、站点配置
  - `public/images/original/`：原创优化 WebP 背景、透明抠图角色、OG 分享图
  - `scripts/`：资源处理、数据导入、校验、单元测试、SEO 审计与 Playwright Chrome 验收脚本
  - `reports/`：资料核查、SEO 映射、UI 验收、构建验收、上线清单与实测截图

## 本地常用命令

```bash
npm install             # 安装依赖
npm run dev             # 启动本地开发预览
npm run test            # 运行价格折算、单位、匹配与敏感令牌校验单元测试
npm run data:import     # 从 raw-data/ 导入品牌与测速资料到 src/data/normalized/
npm run data:validate   # 校验 schema、核验状态枚举与敏感令牌泄漏
npm run build           # 自动执行导入 + 校验 + 静态站构建（输出 dist/）
npm run check           # 运行 Astro / TypeScript 静态类型检查
npm run audit:seo       # 审计 dist/ 所有 HTML、canonical、sitemap、robots、JSON-LD 与内链
npm run verify:ui       # 使用本地 Chrome 启动独立静态服务，验证交互、响应式与截图
node scripts/report-pages.mjs   # 从 dist/ 读出各页 title、H1、description 长度与正文字数
npm run readme          # 根据数据文件重新生成仓库首页 README.md（不要手工修改 README）
npm run indexnow -- --since=YYYY-MM-DD   # 预览 IndexNow 提交列表（需先配置 INDEXNOW_KEY，见脚本顶部说明）
```

### 维护约定

- **页面更新日期**：静态页面的实质更新日期登记在 `src/lib/site.ts` 的 `PAGE_UPDATED`，文章的更新日期写在各自的 `updatedAt`。只有内容确实改动时才改日期，sitemap 的 `lastmod` 由它们生成。
- **上游版本信息**：`src/data/normalized/platforms.json`（安装包与核对日期）和 `upstream-releases.json`（版本摘要）是手工维护的，`npm run data:import` 不会覆盖它们。上游发布新版本后，核对 README、CHANGELOG 与发布页再更新。
- **仓库首页 README**：由 `scripts/build-readme.mjs` 根据 `src/data/normalized/` 下的数据生成。品牌资料、平台或常见问题有变化时，运行 `npm run readme` 重新生成，不要直接改 README。
- **本地预览端口**：`.claude/launch.json` 使用 4330 端口。

## 导入真实机场品牌与测速图

1. 复制 `raw-data/_templates/brand.template.md` 到 `raw-data/brands/<slug>.md`，按真实核验信息填写字段（禁止填写含真实 `token=`/`sub=`/`auth=` 的订阅地址）。
2. 如需展示测速图片：先对图片脱敏，将图片放入 `public/images/tests/`，将对应 metadata JSON 放入 `raw-data/tests/`（参考 `_templates/test.template.json`，确认脱敏后设置 `"redactionConfirmed": true`）。
3. 执行 `npm run build && npm run audit:seo`，站点会自动生成品牌卡片、筛选/对比数据与独立详情页 `/airports/<slug>/`，并同步更新 `sitemap.xml` 与 `search-index.json`。

## 部署至 Cloudflare Pages

- 连接 Git 仓库到 Cloudflare Pages
- Build command：`npm run build`
- Build output directory：`dist`
- 绑定自定义域名 `flclashwiki.blog` 并开启 HTTPS
- 详见 [上线与 Bing 收录清单](../reports/release-checklist.md)

## 交付报告索引

- [内容与 SEO 升级变更报告（2026-12-30）](2026-12-30-content-seo-upgrade.md)
- [订阅链接风险专题建设记录（2026-12-30）](2026-12-30-subscription-risk-topic.md)
- [资料与链接核查](../reports/source-audit.md)
- [SEO URL 与关键词映射](../reports/seo-keyword-map.md)
- [视觉、动效与交互验收](../reports/design-acceptance.md)
- [构建与自检验收](../reports/build-acceptance.md)
- [上线与 Bing 收录清单](../reports/release-checklist.md)
