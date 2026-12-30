// 生成仓库首页 README.md。
// 内容全部来自 src/data/normalized/ 下的数据文件，品牌资料不手写，避免抄错价格、优惠码或链接。
// 用法：npm run readme
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA = path.join(ROOT, 'src', 'data', 'normalized');
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8'));

const SITE = 'https://flclashwiki.blog';
const REPO = 'https://github.com/concord-net/FlClash';
const platforms = readJson('platforms.json');
const brands = readJson('brands.json');
const faq = readJson('faq.json');
const upstream = readJson('upstream-releases.json');
const meta = readJson('dataset-meta.json');

const guideCount = fs
  .readdirSync(path.join(ROOT, 'src', 'content', 'guides'))
  .filter((f) => f.endsWith('.md')).length;

const sourceVerifiedAt = meta.sourceVerifiedAt || '2026-12-09';
const sourceUpdatedAt = meta.sourceUpdatedAt || '2026-12-23';

/** 表格单元格里不能出现竖线和换行。 */
const cell = (value) => String(value ?? '').replace(/\|/g, '／').replace(/\s*\n\s*/g, ' ').trim();

/** 与站内机场目录相同的口径：取周期套餐里折算月价最低的一档。 */
function lowestPeriodic(brand) {
  const periodic = brand.plans.filter((p) => p.category === 'periodic' || (!p.category && p.cycleMonths === 1));
  if (!periodic.length) return brand.plans[0] || null;
  return [...periodic].sort(
    (a, b) => a.cyclePriceCny / Math.max(1, a.cycleMonths) - b.cyclePriceCny / Math.max(1, b.cycleMonths)
  )[0];
}

function priceCell(brand) {
  const plan = lowestPeriodic(brand);
  if (!plan) return '待核实';
  const unit = plan.cycleLabel === '年付' ? '期' : '月';
  return `¥${plan.cyclePriceCny}（${plan.cycleLabel}）· ${plan.trafficAmount} ${plan.trafficUnit}/${unit}`;
}

const sortedBrands = [...brands].sort((a, b) => (a.rank || a.editorialOrder || 0) - (b.rank || b.editorialOrder || 0));

// ---------- 平台表 ----------
const supported = platforms.platforms.filter((p) => p.supported);
const guideUrl = (p) => (p.guideSlug ? `${SITE}/guides/${p.guideSlug}/` : `${SITE}/download/`);
const platformRows = supported
  .map((p) => {
    const formats = [...new Set(p.assets.map((a) => a.format))].join('、');
    const archs = [...new Set(p.assets.map((a) => a.arch))].join('、');
    return `| ${cell(p.name)} | ${cell(p.minVersion || '以发布页为准')} | ${cell(formats)} | ${cell(archs)} | [安装说明](${guideUrl(p)}) |`;
  })
  .join('\n');

// ---------- 品牌总表 ----------
const brandRows = sortedBrands
  .map((b) => {
    const rank = String(b.rank || b.editorialOrder).padStart(2, '0');
    const name = b.englishName && b.englishName !== b.name ? `**${cell(b.name)}**<br>${cell(b.englishName)}` : `**${cell(b.name)}**`;
    const compat = b.clashSupported ? '可导入 FlClash' : 'FlClash 兼容待核实';
    const line = [b.lineTypes?.[0], (b.protocols || []).slice(0, 2).join(' / '), compat].filter(Boolean).join('<br>');
    const refund = `退款：${cell(b.refundCategory || '未公开')}`;
    const promo = b.promoCode
      ? `\`${cell(b.promoCode)}\` ${cell(b.promoDiscount || '')}<br>${refund}`
      : `无优惠码<br>${refund}`;
    const link = b.affiliateUrl ? `[官网直达](${b.affiliateUrl})` : '—';
    const detail = `[套餐详情](${SITE}/airports/${b.slug}/)`;
    return `| ${rank} | ${name} | ${cell(line)} | ${cell(priceCell(b))} | ${promo} | ${link}<br>${detail} |`;
  })
  .join('\n');

// ---------- 各品牌兼容说明 ----------
const brandDetails = sortedBrands
  .map((b) => {
    const rank = String(b.rank || b.editorialOrder).padStart(2, '0');
    const c = (b.compatibility && b.compatibility[0]) || {};
    const lines = [
      `- **一句话介绍**：${cell(b.tagline)}`,
      `- **订阅兼容**：${cell(b.subscriptionType || '待核实')}`,
      c.limitations ? `- **订阅获取方式**：${cell(c.limitations)}` : '',
      `- **支持的系统**：${cell(b.supportedOs || c.platform || '待核实')}`,
      `- **协议与线路**：${cell((b.protocols || []).join('、') || '待核实')}；${cell((b.lineTypes || []).join('、') || '待核实')}`,
      b.nodeCount ? `- **节点数量**：${cell(b.nodeCount)}` : '',
      b.deviceLimit ? `- **设备限制**：${cell(b.deviceLimit)}` : '',
      `- **起步价格**：${cell(priceCell(b))}`,
      b.promoCode ? `- **优惠码**：\`${cell(b.promoCode)}\`（${cell(b.promoDiscount || '')}）` : '',
      `- **退款**：${cell(b.refundCategory || '未公开')}`,
      b.trialPolicy ? `- **试用**：${cell(b.trialPolicy)}` : '',
      `- **资料状态**：${cell(b.verificationStatus || '待核实')}（核对于 ${cell(b.verifiedAt || sourceVerifiedAt)}）`,
      b.affiliateUrl ? `- **官网（推广链接）**：<${b.affiliateUrl}>` : '',
      `- **完整套餐与限制**：${SITE}/airports/${b.slug}/`,
    ].filter(Boolean);
    const title = b.englishName && b.englishName !== b.name ? `${b.name}（${b.englishName}）` : b.name;
    return `<details>\n<summary><strong>#${rank} ${cell(title)}</strong></summary>\n\n${lines.join('\n')}\n\n</details>`;
  })
  .join('\n\n');

// ---------- 常见问题 ----------
const faqBlock = faq
  .filter((f) => f.home)
  .map((f) => `<details>\n<summary><strong>${cell(f.question)}</strong></summary>\n\n${f.answer}\n\n</details>`)
  .join('\n\n');

// ---------- 版本摘要 ----------
const latest = upstream.releases[0];
const latestHighlights = latest.highlights.map((h) => `- ${h}`).join('\n');

const readme = `<!-- 本文件由 scripts/build-readme.mjs 根据 src/data/normalized/ 下的数据生成，请勿手工修改；更新数据后运行 npm run readme。 -->

# FlClashWiki｜FlClash 中文百科

**FlClash 是什么、怎么下载、怎么配置、出了问题怎么查**，以及可以导入 FlClash 使用的机场订阅资料，都整理在这里。

网站：**[flclashwiki.blog](${SITE}/)**　·　[FlClash 是什么](${SITE}/what-is-flclash/)　·　[客户端下载](${SITE}/download/)　·　[配置教程](${SITE}/guides/)　·　[故障排查](${SITE}/troubleshooting/)　·　[机场目录](${SITE}/airports/)

> **非官方声明**：FlClashWiki 是独立的中文资料站，不是 FlClash 官方站点或开发团队，不托管客户端安装包，也不出售代理节点。客户端的源码与安装包请前往上游仓库 [concord-net/FlClash](${REPO})。

## 目录

- [FlClash 是什么](#flclash-是什么)
- [核心功能](#核心功能)
- [支持的系统与下载](#支持的系统与下载)
- [内核：从 Mihomo 到 Concord](#内核从-mihomo-到-concord)
- [最近核实的版本](#最近核实的版本)
- [六步上手](#六步上手)
- [常见问题](#常见问题)
- [订阅链接安全提醒](#订阅链接安全提醒)
- [FlClash 机场品牌目录](#flclash-机场品牌目录)
- [各品牌兼容说明](#各品牌兼容说明)
- [网站栏目](#网站栏目)
- [关于本仓库](#关于本仓库)

## FlClash 是什么

FlClash 是一款开源的跨平台网络代理客户端。它读取你提供的配置，把里面的节点、代理组和规则交给代理内核去执行，并用图形界面展示运行状态。上游 README 对它的描述是「基于 Concord 内核的多平台代理客户端，简单易用，开源无广告」，以 ${platforms.license} 协议发布。

它**不是**机场：不提供网络线路，不附带节点和流量。第一次打开时界面里没有任何节点是正常现象，你需要自己准备一份有权使用、来源可信的订阅或配置文件。

使用时会碰到四样东西，它们各管一摊：

| 角色 | 负责什么 |
| --- | --- |
| 客户端（FlClash） | 导入和管理配置、切换代理组、显示请求与日志、备份与恢复 |
| 内核（当前为 Concord） | 解析配置、按规则判断每条连接的去向、建立连接、处理 DNS |
| 配置与订阅 | 描述有哪些节点、怎么分组、按什么规则分流 |
| 节点与服务商 | 提供实际的线路、流量、账号和售后 |

完整介绍：[FlClash 是什么？功能、原理及使用场景](${SITE}/what-is-flclash/)

## 核心功能

- **配置管理**：通过订阅链接或本地文件导入配置，内置编辑器，支持覆写脚本与自定义规则。
- **节点与代理组**：节点是一条具体线路，代理组按手动选择、自动测速等策略把节点组织起来。
- **规则分流**：规则按书写顺序自上而下匹配，命中即停止，决定一条连接直连还是走代理。
- **系统代理与 TUN**：系统代理改动小、容易恢复；TUN 接管范围更大，需要系统授权。
- **连接诊断**：实时查看连接、请求、DNS 查询和日志，判断一条请求命中了哪条规则、从哪个出口发出。
- **备份与恢复**：通过 WebDAV 或本地文件。备份里可能包含订阅链接，保存和分享前注意遮盖凭据。

Android 上另有快捷设置磁贴、分应用代理和 Android TV 支持；桌面端有托盘菜单和全局快捷键。

## 支持的系统与下载

最近核实版本：**[${platforms.latestTag}](${platforms.releaseUrl})**（${platforms.verifiedAt} 核对）。版本会继续更新，请以上游 [Releases 页面](${platforms.releasesLatestUrl || REPO + '/releases/latest'}) 为准。

| 平台 | 系统要求 | 安装包格式 | 架构 | 安装说明 |
| --- | --- | --- | --- | --- |
${platformRows}

- 下载入口只有上游：[项目网站](${platforms.officialSite}) 与 [GitHub Releases](${platforms.releasesLatestUrl || REPO + '/releases/latest'})。本仓库和 FlClashWiki 都不托管安装包。
- 下载后可以用发布页的 [SHA256SUMS](${platforms.sha256SumsUrl}) 核对文件哈希。
- **没有 iOS 版**：上游的平台列表和发布页里都没有 iOS，遇到所谓「FlClash iOS 版」请谨慎。

各平台安装包对照：[FlClash 客户端下载与系统兼容性](${SITE}/download/)

## 内核：从 Mihomo 到 Concord

FlClash 是客户端，真正解析规则、建立连接的是内核。两个时期的教程不能直接混用：

- **v0.9.6 之前**：上游更新日志记录的是 mihomo（原 Clash.Meta）内核升级。
- **v0.9.6（2026-12-15）起**：发布说明写明改用 Concord 内核，原 Go 内核移除。

v0.9.6 同时列出了不再支持的配置项，这些条目会被跳过并给出警告：

- relay 代理组（发布说明建议改用 \`dialer-proxy\`）
- 部分 Shadowsocks 加密方式
- smart 组的 LightGBM 选项

所以「名字里带 Clash」不等于任何 Clash 配置都能原样使用。详细说明：[FlClash 工作原理详解](${SITE}/guides/flclash-overview/)

## 最近核实的版本

**${latest.tag}**（上游更新日志日期 ${latest.changelogDate}）的主要变化，依据上游 CHANGELOG 摘要：

${latestHighlights}

原始发布说明：[${latest.tag}](${latest.releaseUrl})　·　[上游 CHANGELOG](${upstream.source})　·　[本站版本记录](${SITE}/changelog/)

## 六步上手

1. **选对安装包**：分清操作系统与 CPU 架构。→ [不同系统与架构怎么选](${SITE}/guides/download-and-architecture/)
2. **核对版本与系统要求**：确认版本号和校验文件。→ [客户端下载总览](${SITE}/download/)
3. **准备订阅或配置**：客户端不自带线路。→ [新手入门路径](${SITE}/guides/getting-started/)
4. **导入并核对配置**：通过链接或文件导入，先看配置预览。→ [订阅导入与更新教程](${SITE}/guides/subscription/)
5. **理解模式与规则**：规则、全局、直连的区别。→ [代理组、规则模式与分流机制](${SITE}/guides/rules-and-modes/)
6. **学会自己排查**：先看报错和请求记录。→ [无法连接怎么办](${SITE}/guides/connection-troubleshooting/)

系统代理和 TUN 该开哪个：[TUN 与系统代理的区别](${SITE}/guides/system-proxy-and-tun/)

## 常见问题

${faqBlock}

更多问题：[FlClash 常见故障及排查指南](${SITE}/troubleshooting/)

## 订阅链接安全提醒

订阅链接里通常带有个人凭据，应该像密码一样保管。四条基本原则：

1. **来源可核实**：从自己已确认的服务商账户后台获取，不用陌生私信、短链接或二维码里的链接。
2. **格式可匹配**：使用标明支持 FlClash 或 Clash 配置的订阅，不自行改链接参数强行适配。
3. **凭据不外传**：不把完整链接发到群聊、公开截图、在线转换站或检测工具里。
4. **配置可检查**：导入后看配置预览，陌生的证书、脚本和额外权限保持关闭。

链接已经泄露时，只删除客户端里的配置没有用，需要到服务商那里重置。完整说明：[订阅链接风险专题](${SITE}/subscription-risk/)

## FlClash 机场品牌目录

> **推广披露**：下表「官网直达」均为**推广返佣链接**，通过它们购买，本站可能获得佣金。表格顺序是**编辑收录顺序，不是速度或质量排名**。品牌资料由站长提供并核对（数据核对 ${sourceVerifiedAt}，资料更新 ${sourceUpdatedAt}），本站**没有做过测速或稳定性实测**。价格、优惠与条款以服务商结算页为准。

共 ${sortedBrands.length} 家。「可导入 FlClash」指资料中标明可以导入 Clash / FlClash；多数品牌的订阅链接需要联系客服获取或开通，具体见下一节。

| # | 品牌 | 线路 · 协议 · 兼容 | 起步价格 · 流量 | 优惠码 · 退款 | 链接（含推广） |
| --- | --- | --- | --- | --- | --- |
${brandRows}

怎么挑：[适用于 FlClash 的机场订阅如何选择](${SITE}/guides/airport-selection/)　·　[按系统、预算与协议筛选](${SITE}/compatibility/)　·　[套餐横向对比](${SITE}/compare/)

## 各品牌兼容说明

点击品牌名称展开。内容来自同一份品牌资料，没有补充任何未经核对的信息；标注「未公开」「待核实」的项目，表示资料里没有。

${brandDetails}

## 网站栏目

| 栏目 | 内容 |
| --- | --- |
| [FlClash 是什么](${SITE}/what-is-flclash/) | 客户端、内核、订阅与节点的关系，适合谁用 |
| [客户端下载](${SITE}/download/) | 各平台安装包、架构选择与哈希校验 |
| [配置教程](${SITE}/guides/) | 安装、订阅导入、规则、TUN 等 ${guideCount} 篇教程 |
| [技术百科](${SITE}/wiki/) | 术语表、客户端与内核对照、配置基本结构 |
| [故障排查](${SITE}/troubleshooting/) | 按症状查找排查文章，四层自查清单 |
| [订阅链接风险专题](${SITE}/subscription-risk/) | 订阅链接的风险识别与安全使用 |
| [机场推荐](${SITE}/airports/) | ${sortedBrands.length} 家品牌的套餐、限制与兼容资料 |
| [版本与更新记录](${SITE}/changelog/) | FlClash 近期版本摘要与本站勘误 |
| [关于本站](${SITE}/about/) | 来源、编辑原则与商业关系披露 |

## 关于本仓库

这是 flclashwiki.blog 的网站源码，使用 Astro 5 构建。本地运行、目录结构、构建与检查命令见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。

- 上游资料最近核对日期：${upstream.verifiedAt}（README、CHANGELOG 与 Releases）
- 发现内容有误，欢迎在本仓库提交 Issue
- FlClash 软件本身的问题，请提交到上游仓库的 [Issues](${REPO}/issues)
`;

fs.writeFileSync(path.join(ROOT, 'README.md'), readme, 'utf8');
console.log(`[build-readme] 已生成 README.md：${sortedBrands.length} 家品牌，${supported.length} 个平台，${faq.filter((f) => f.home).length} 条常见问题，${readme.length} 字符`);
