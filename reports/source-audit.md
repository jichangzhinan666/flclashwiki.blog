# 资料与链接核查报告（source-audit.md）

核验日期：`2026-12-29`（Asia/Shanghai）
项目域名：`https://flclashwiki.blog/`（独立非官方中文百科站点）

## 1. 工作区原始输入盘点

| 输入类别 | 期望目录 / 来源 | 实际盘点结果 | 处理方式 |
| --- | --- | --- | --- |
| 机场品牌资料 MD | `raw-data/source/机场资料库_前20家_2026-12-23.md`（原文件由站长提供） | **已归档 1 份合集（含前 20 家已核实读者版品牌）** | 已解析导入 `20` 家品牌、`133` 条套餐规格与 `20` 条兼容记录（数据核对日 `2026-12-09`，原资料更新日 `2026-12-23`），第 20 家严格命名为「神行加速」；全部推广链接已标注 `推广返佣` 与 `rel="sponsored noopener noreferrer"` |
| 测速图片与记录 | `raw-data/tests/` | **0 份** | 保留脱敏元数据模板与灯箱组件，页面显示「待补」及单位规范说明 |
| 品牌 Logo 文件 | `raw-data/logos/` | **0 份** | 未从竞品抓取或使用未授权商标 |
| 设计效果图参考 | 用户提供图片 | **0 份** | 按指令「Sakura Nebula 樱语星云」规范原创生成分层背景与角色素材 |

## 2. 官方开源项目与文档核验

| 检查项 | URL | 实测结果（2026-12-29） | 结论与落点 |
| --- | --- | --- | --- |
| 旧 GitHub 仓库链接 | `https://github.com/chen08209/FlClash` | `HTTP/1.1 301 Moved Permanently` → `https://github.com/concord-net/FlClash` | 已在下载页与教程中如实说明当前重定向现状，并提示发布前继续复核 |
| 当前维护者仓库 | `https://github.com/concord-net/FlClash` | API 200 OK；许可证 `GPL-3.0`；默认分支 `main` | 所有安装直链均指向该仓库 Releases，本站不托管安装包 |
| 最新正式发布版本 | `https://github.com/concord-net/FlClash/releases/tag/v0.9.7` | 发布于 `2026-12-20T19:27:15Z`，含 16 个平台安装包 + `FlClash-0.9.7-SHA256SUMS` + `manifest.json` | 完整录入 `src/data/normalized/platforms.json` |
| 官方项目介绍页 | `https://concord-net.github.io/FlClash` | README 指向该地址 | 已在下载指南注明 |
| Mihomo 技术文档 | `https://wiki.metacubex.one/` | `HTTP/1.1 200 OK` | 作为 Clash/Mihomo 配置结构、规则与 DNS 参考来源 |
| **内核演进核查** | `concord-net/FlClash` README & Releases | 早期基于 ClashMeta/Mihomo；自 `v0.9.6` 起转向 **Concord** 核心，保持常见 Clash/Mihomo YAML 配置兼容性 | 全站如实解释 Mihomo 与 Concord 的历史与当前关系 |
| **iOS 官方构建核查** | `v0.9.7` Release Assets 清单 | **不存在任何 `.ipa` 或 iOS 构建产物** | `/download/` 与首页显式标注「无官方包」，拒绝把其它 iOS 客户端冒充为 FlClash |

### `v0.9.7` 已核验发布文件清单（共 16 个安装包 + 1 个校验文件）

- **Android**：`arm64.apk` (49,893,320 B)、`armv7.apk` (47,507,360 B)、`amd64.apk` (51,887,588 B) + 维护者 F-Droid 仓库（README 提供）。
- **Windows 10+**：`amd64-setup.exe` (38,246,079 B)、`amd64-portable.zip` (58,399,361 B)、`arm64-setup.exe` (35,783,700 B)、`arm64-portable.zip` (55,420,581 B)。
- **macOS 12+**：`arm64.dmg` (46,557,472 B)、`amd64.dmg` (49,920,166 B) + Homebrew Cask (`brew tap chen08209/tap && brew install --cask flclash`)；官方 README 注明未经过 Apple 公证，提供 `xattr -dr com.apple.quarantine /Applications/FlClash.app` 首次打开说明。
- **Linux**：`amd64`/`arm64` 的 `AppImage`、`.deb`、`.rpm` 共 6 个文件。
- **完整性校验**：`FlClash-0.9.7-SHA256SUMS` (1,494 B)。

## 3. 原创视觉素材来源与授权说明

| 文件路径 | 用途 | 生成与处理方式 | 版权/IP 边界 |
| --- | --- | --- | --- |
| `public/images/original/nebula-background.webp` / `.jpg` | 桌面端首屏全局背景（1920×1080） | 通过本项目 `image-generator` 原创生成并用 `sharp` 优化 | 无人物、无文字、无 Logo、非现有动漫 IP、非竞品素材 |
| `public/images/original/nebula-background-mobile.webp` | 移动端竖版裁切背景（780×1100） | 由上述原创原画右聚焦裁切生成 | 同上 |
| `public/images/original/guide-character.webp` / `.png` | 站内原创学习向导「星语」透明抠图 | 原创成年女性科技助手形象，纯白背景洪泛填充抠图 + 边缘羽化 | 虚构站内向导，非 FlClash 官方角色或真人客服，非现有 IP |
| `public/images/original/og-default.png` | 默认 Open Graph 分享图（1200×630） | 由原创星云背景叠加渐变遮罩与 SVG 排版合成 | 本站原创合成 |
| `public/favicon.svg` | 站点图标与 `BrandMark` 标识 | 原创星环 + 蝴蝶节点矢量 SVG | 非竞品 Logo，非官方 FlClash 图标 |

## 4. 竞品参考与合规边界

- 仅参考信息架构与用户路径（清晰首屏、功能分层、产品边界、FAQ），**未复制** `flclash.dev`、`flclash.my`、`flclashapp.org` 的代码、文本、用户评价、商业活动、测速数据或视觉资产。
- 针对跨客户端混标下载链接的做法，本站已明确加入风险提醒，并在 `/download/` 逐条校验官方域名与哈希。
