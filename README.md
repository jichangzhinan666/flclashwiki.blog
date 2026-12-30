<!-- 本文件由 scripts/build-readme.mjs 根据 src/data/normalized/ 下的数据生成，请勿手工修改；更新数据后运行 npm run readme。 -->

# FlClashWiki｜FlClash 中文百科

**FlClash 是什么、怎么下载、怎么配置、出了问题怎么查**，以及可以导入 FlClash 使用的机场订阅资料，都整理在这里。

网站：**[flclashwiki.blog](https://flclashwiki.blog/)**　·　[FlClash 是什么](https://flclashwiki.blog/what-is-flclash/)　·　[客户端下载](https://flclashwiki.blog/download/)　·　[配置教程](https://flclashwiki.blog/guides/)　·　[故障排查](https://flclashwiki.blog/troubleshooting/)　·　[机场目录](https://flclashwiki.blog/airports/)

> **非官方声明**：FlClashWiki 是独立的中文资料站，不是 FlClash 官方站点或开发团队，不托管客户端安装包，也不出售代理节点。客户端的源码与安装包请前往上游仓库 [concord-net/FlClash](https://github.com/concord-net/FlClash)。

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

FlClash 是一款开源的跨平台网络代理客户端。它读取你提供的配置，把里面的节点、代理组和规则交给代理内核去执行，并用图形界面展示运行状态。上游 README 对它的描述是「基于 Concord 内核的多平台代理客户端，简单易用，开源无广告」，以 GPL-3.0 协议发布。

它**不是**机场：不提供网络线路，不附带节点和流量。第一次打开时界面里没有任何节点是正常现象，你需要自己准备一份有权使用、来源可信的订阅或配置文件。

使用时会碰到四样东西，它们各管一摊：

| 角色 | 负责什么 |
| --- | --- |
| 客户端（FlClash） | 导入和管理配置、切换代理组、显示请求与日志、备份与恢复 |
| 内核（当前为 Concord） | 解析配置、按规则判断每条连接的去向、建立连接、处理 DNS |
| 配置与订阅 | 描述有哪些节点、怎么分组、按什么规则分流 |
| 节点与服务商 | 提供实际的线路、流量、账号和售后 |

完整介绍：[FlClash 是什么？功能、原理及使用场景](https://flclashwiki.blog/what-is-flclash/)

## 核心功能

- **配置管理**：通过订阅链接或本地文件导入配置，内置编辑器，支持覆写脚本与自定义规则。
- **节点与代理组**：节点是一条具体线路，代理组按手动选择、自动测速等策略把节点组织起来。
- **规则分流**：规则按书写顺序自上而下匹配，命中即停止，决定一条连接直连还是走代理。
- **系统代理与 TUN**：系统代理改动小、容易恢复；TUN 接管范围更大，需要系统授权。
- **连接诊断**：实时查看连接、请求、DNS 查询和日志，判断一条请求命中了哪条规则、从哪个出口发出。
- **备份与恢复**：通过 WebDAV 或本地文件。备份里可能包含订阅链接，保存和分享前注意遮盖凭据。

Android 上另有快捷设置磁贴、分应用代理和 Android TV 支持；桌面端有托盘菜单和全局快捷键。

## 支持的系统与下载

最近核实版本：**[v0.9.7](https://github.com/concord-net/FlClash/releases/tag/v0.9.7)**（2026-12-30 核对）。版本会继续更新，请以上游 [Releases 页面](https://github.com/concord-net/FlClash/releases/latest) 为准。

| 平台 | 系统要求 | 安装包格式 | 架构 | 安装说明 |
| --- | --- | --- | --- | --- |
| Windows | Windows 10 及以上 | 安装包 (.exe)、便携版 (.zip) | amd64 (x64)、arm64 | [安装说明](https://flclashwiki.blog/guides/windows-install/) |
| macOS | macOS 12 及以上 | 磁盘镜像 (.dmg) | arm64 (Apple Silicon)、amd64 (Intel) | [安装说明](https://flclashwiki.blog/guides/macos-install/) |
| Android | 最低系统版本以发布页为准 | APK 安装包 | arm64 (arm64-v8a)、armv7 (armeabi-v7a)、amd64 (x86_64) | [安装说明](https://flclashwiki.blog/guides/android-guide/) |
| Linux | 桌面发行版（x64 / ARM64） | AppImage、Debian 包 (.deb)、RPM 包 (.rpm) | amd64 (x64)、arm64 | [安装说明](https://flclashwiki.blog/guides/linux-install/) |

- 下载入口只有上游：[项目网站](https://concord-net.github.io/FlClash/) 与 [GitHub Releases](https://github.com/concord-net/FlClash/releases/latest)。本仓库和 FlClashWiki 都不托管安装包。
- 下载后可以用发布页的 [SHA256SUMS](https://github.com/concord-net/FlClash/releases/download/v0.9.7/FlClash-0.9.7-SHA256SUMS) 核对文件哈希。
- **没有 iOS 版**：上游的平台列表和发布页里都没有 iOS，遇到所谓「FlClash iOS 版」请谨慎。

各平台安装包对照：[FlClash 客户端下载与系统兼容性](https://flclashwiki.blog/download/)

## 内核：从 Mihomo 到 Concord

FlClash 是客户端，真正解析规则、建立连接的是内核。两个时期的教程不能直接混用：

- **v0.9.6 之前**：上游更新日志记录的是 mihomo（原 Clash.Meta）内核升级。
- **v0.9.6（2026-12-15）起**：发布说明写明改用 Concord 内核，原 Go 内核移除。

v0.9.6 同时列出了不再支持的配置项，这些条目会被跳过并给出警告：

- relay 代理组（发布说明建议改用 `dialer-proxy`）
- 部分 Shadowsocks 加密方式
- smart 组的 LightGBM 选项

所以「名字里带 Clash」不等于任何 Clash 配置都能原样使用。详细说明：[FlClash 工作原理详解](https://flclashwiki.blog/guides/flclash-overview/)

## 最近核实的版本

**v0.9.7**（上游更新日志日期 2026-12-21）的主要变化，依据上游 CHANGELOG 摘要：

- 配置由内核统一构建、执行覆写脚本并校验；规则或出口引用了不存在的代理时，配置会被拒绝而不是悄悄回退。
- 读取配置时一次列出所有类型写错的键；配置应用失败时连接会被拒绝，而不是改走直连。
- TUN 授权失败时保留你保存的开关选择，并显示系统代理未能设置的原因；各平台的启动失败都会显示原因。
- Android 可以自行设置 VPN 地址，与 fake-IP 网段重叠的地址会被标记；修复 32 位 ARM 设备上的内核问题。
- 桌面 Linux 支持 TUN auto-redirect；Windows 与 Linux 上更新订阅时的默认 User-Agent 重新标识为 FlClash。
- 可以下拉更新订阅或刷新代理页；未变化的订阅资源不再重复下载。

原始发布说明：[v0.9.7](https://github.com/concord-net/FlClash/releases/tag/v0.9.7)　·　[上游 CHANGELOG](https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md)　·　[本站版本记录](https://flclashwiki.blog/changelog/)

## 六步上手

1. **选对安装包**：分清操作系统与 CPU 架构。→ [不同系统与架构怎么选](https://flclashwiki.blog/guides/download-and-architecture/)
2. **核对版本与系统要求**：确认版本号和校验文件。→ [客户端下载总览](https://flclashwiki.blog/download/)
3. **准备订阅或配置**：客户端不自带线路。→ [新手入门路径](https://flclashwiki.blog/guides/getting-started/)
4. **导入并核对配置**：通过链接或文件导入，先看配置预览。→ [订阅导入与更新教程](https://flclashwiki.blog/guides/subscription/)
5. **理解模式与规则**：规则、全局、直连的区别。→ [代理组、规则模式与分流机制](https://flclashwiki.blog/guides/rules-and-modes/)
6. **学会自己排查**：先看报错和请求记录。→ [无法连接怎么办](https://flclashwiki.blog/guides/connection-troubleshooting/)

系统代理和 TUN 该开哪个：[TUN 与系统代理的区别](https://flclashwiki.blog/guides/system-proxy-and-tun/)

## 常见问题

<details>
<summary><strong>FlClash 是免费软件吗？</strong></summary>

FlClash 客户端以 GPL-3.0 协议开源，上游 README 写明开源无广告，从上游发布页获取安装包不需要付费。机场套餐是另一回事：线路与流量由第三方服务商提供并按各自的价格收费，和客户端本身是否免费没有关系。

</details>

<details>
<summary><strong>FlClash 自带节点或机场订阅吗？</strong></summary>

不自带。FlClash 是读取配置、调用内核并提供操作界面的客户端，本身不提供线路。首次打开时没有任何节点属于正常现象，你需要自行准备有权使用、来源可信并且与当前版本兼容的订阅或本地配置文件。

</details>

<details>
<summary><strong>FlClash 支持哪些系统？</strong></summary>

以实际版本的上游发布说明为准。2026-12-30 核对上游 README，列出的平台是 Android、Windows 10 及以上、macOS 12 及以上和 Linux，桌面端同时提供 x64 与 ARM64 版本。

</details>

<details>
<summary><strong>FlClash 支持 iPhone 或 iPad 吗？</strong></summary>

2026-12-30 核对的上游平台列表里没有 iOS，v0.9.7 发布页也没有 iOS 安装包，所以本站不提供任何所谓的 iOS 下载入口。遇到声称提供「FlClash iOS 版」的网站，请先确认它是不是把其他软件贴上了 FlClash 的名字。

</details>

<details>
<summary><strong>为什么 FlClash 订阅导入失败？</strong></summary>

常见原因有四类：链接复制不完整或已经失效；服务端返回的不是当前客户端能读取的配置格式；网络请求本身出错（超时、证书或被拦截）；配置内容没有通过校验。先看客户端给出的具体报错再对号入座，排查和求助时不要公开带 token 的订阅链接。

</details>

<details>
<summary><strong>为什么节点延迟正常却无法连接？</strong></summary>

延迟测试只说明测试请求能在某个时刻通过该节点得到响应，不代表你要访问的服务也能连通。还需要检查请求是否命中了预期的规则与代理组、DNS 解析是否正常、服务端是否限制了目标站点，以及当前网络环境是否稳定。

</details>

<details>
<summary><strong>系统代理与 TUN 模式有什么区别？</strong></summary>

系统代理只对读取系统代理设置的应用生效，改动小、容易恢复；TUN 通过虚拟网络接口在更底层接管流量，覆盖范围更大，但需要系统授权，也更容易与其他 VPN 或安全软件冲突。两者的具体行为随系统与版本不同，按实际需要选择即可。

</details>

<details>
<summary><strong>FlClash 与 Mihomo 是同一个软件吗？</strong></summary>

不是。FlClash 是图形界面客户端，Mihomo（原 Clash.Meta）是代理内核项目。FlClash 的旧版本使用 Mihomo 内核，上游更新日志记录 v0.9.6 起改用 Concord 内核。查阅教程时要留意它对应的是哪个版本。

</details>

更多问题：[FlClash 常见故障及排查指南](https://flclashwiki.blog/troubleshooting/)

## 订阅链接安全提醒

订阅链接里通常带有个人凭据，应该像密码一样保管。四条基本原则：

1. **来源可核实**：从自己已确认的服务商账户后台获取，不用陌生私信、短链接或二维码里的链接。
2. **格式可匹配**：使用标明支持 FlClash 或 Clash 配置的订阅，不自行改链接参数强行适配。
3. **凭据不外传**：不把完整链接发到群聊、公开截图、在线转换站或检测工具里。
4. **配置可检查**：导入后看配置预览，陌生的证书、脚本和额外权限保持关闭。

链接已经泄露时，只删除客户端里的配置没有用，需要到服务商那里重置。完整说明：[订阅链接风险专题](https://flclashwiki.blog/subscription-risk/)

## FlClash 机场品牌目录

> **推广披露**：下表「官网直达」均为**推广返佣链接**，通过它们购买，本站可能获得佣金。表格顺序是**编辑收录顺序，不是速度或质量排名**。品牌资料由站长提供并核对（数据核对 2026-12-09，资料更新 2026-12-23），本站**没有做过测速或稳定性实测**。价格、优惠与条款以服务商结算页为准。

共 20 家。「可导入 FlClash」指资料中标明可以导入 Clash / FlClash；多数品牌的订阅链接需要联系客服获取或开通，具体见下一节。

| # | 品牌 | 线路 · 协议 · 兼容 | 起步价格 · 流量 | 优惠码 · 退款 | 链接（含推广） |
| --- | --- | --- | --- | --- | --- |
| 01 | **灵动云**<br>LingDongYun / LingDong Cloud | IEPL 专线<br>Shadowsocks<br>可导入 FlClash | ¥20（月付）· 100 GB/月 | `ld888` 8 折<br>退款：支持退款 | [官网直达](https://varnexa.lingdongaff.com/#/?code=LUCcoYub)<br>[套餐详情](https://flclashwiki.blog/airports/lingdongyun/) |
| 02 | **暮光加速**<br>Twilight | IPLC 专线<br>VLESS<br>可导入 FlClash | ¥20（月付）· 120 GB/月 | `mm88` 8 折<br>退款：支持退款 | [官网直达](https://varnexa.twilightaff.com/#/?code=J541nwG0)<br>[套餐详情](https://flclashwiki.blog/airports/twilight/) |
| 03 | **微风网络**<br>Breezenet | IPLC 专线<br>VLESS<br>可导入 FlClash | ¥25（月付）· 200 GB/月 | `weifeng90` 9 折<br>退款：不支持退款 | [官网直达](https://edp01.breezenetaff.com/#/?code=ERPDWCI0)<br>[套餐详情](https://flclashwiki.blog/airports/breezenet/) |
| 04 | **飞猫云**<br>FlyCat Cloud | IPLC 专线<br>VLESS / Shadowsocks<br>可导入 FlClash | ¥25（月付）· 150 GB/月 | `flycat888` 8 折<br>退款：需联系客服 | [官网直达](https://flycat1.flycatvipaff.cc/#/?code=Sy0560Tc)<br>[套餐详情](https://flclashwiki.blog/airports/flycat/) |
| 05 | **大佬云**<br>DalaoYun | IEPL 专线<br>VLESS<br>可导入 FlClash | ¥19.99（月付）· 120 GB/月 | `dly888` 7 折<br>退款：需联系客服 | [官网直达](https://a01vipaff.dalaoyunaff.com/#/?code=VNBNRLZL)<br>[套餐详情](https://flclashwiki.blog/airports/dalaoyun/) |
| 06 | **飞V**<br>FlyV | IEPL 专线<br>Shadowsocks<br>可导入 FlClash | ¥25（月付）· 150 GB/月 | `fly20` 8 折（例如入门方案月付折后约 ¥20）<br>退款：需联系客服 | [官网直达](https://varnexa.flyvaff.com/#/?code=RQu8TVtE)<br>[套餐详情](https://flclashwiki.blog/airports/flyv/) |
| 07 | **浪网**<br>WaveNet | IEPL 专线<br>VLESS<br>可导入 FlClash | ¥30（月付）· 150 GB/月 | `lw888` 8 折<br>退款：需联系客服 | [官网直达](https://varnexa.wavenetaff.com/#/?code=auP9Tve0)<br>[套餐详情](https://flclashwiki.blog/airports/wavenet/) |
| 08 | **隐形人**<br>Invisible Network | IEPL 专线<br>VLESS<br>可导入 FlClash | ¥24（月付）· 144 GB/月 | `yxr888` 8 折<br>退款：支持退款 | [官网直达](https://varnexa.invisibleaff.com/#/?code=EK3xs9ZO)<br>[套餐详情](https://flclashwiki.blog/airports/invisible/) |
| 09 | **梯子云**<br>LadderCloud | IEPL 专线<br>VLESS<br>可导入 FlClash | ¥25（月付）· 125 GB/月 | `tzy888` 8 折<br>退款：未公开 | [官网直达](https://tiziy01.ladderaff.com/#/?code=LGBPYVFE)<br>[套餐详情](https://flclashwiki.blog/airports/laddercloud/) |
| 10 | **无忧连接**<br>WuyouLink | IEPL 专线<br>VLESS / Trojan<br>可导入 FlClash | ¥25（月付）· 160 GB/月 | `wuyou666` 8 折<br>退款：需联系客服 | [官网直达](https://wep01.worryfreeaff.com/#/?code=FCliUHlf)<br>[套餐详情](https://flclashwiki.blog/airports/wuyoulink/) |
| 11 | **Firefly** | IPLC 专线<br>VLESS<br>可导入 FlClash | ¥25（月付）· 150 GB/月 | `firefly` 8 折<br>退款：需联系客服 | [官网直达](https://vip02.fireflyaff.com/#/?code=xoDD1QBg)<br>[套餐详情](https://flclashwiki.blog/airports/firefly/) |
| 12 | **全球云**<br>QuanQiu Cloud | IPLC 专线<br>VLESS / Shadowsocks<br>可导入 FlClash | ¥20（月付）· 120 GB/月 | `qq88` 8 折<br>退款：未公开 | [官网直达](https://n3oplhjnm.quanqiugttt1.club/#/?code=dNDKX0yU)<br>[套餐详情](https://flclashwiki.blog/airports/quanqiucloud/) |
| 13 | **唯兔云**<br>OnlyRabbit | IEPL 专线<br>VLESS / Shadowsocks<br>可导入 FlClash | ¥14.9（月付）· 100 GB/月 | `rabbit` 9 折<br>退款：需联系客服 | [官网直达](https://fast.v2yunvipaff.com/#/?code=j6Rl9xQZ)<br>[套餐详情](https://flclashwiki.blog/airports/onlyrabbit/) |
| 14 | **灵猫网络**<br>CivetNet | IPLC 专线<br>VLESS / Shadowsocks<br>可导入 FlClash | ¥25（月付）· 150 GB/月 | `lingmao` 8 折<br>退款：需联系客服 | [官网直达](https://vip02.civetaff.com/#/?code=V5tYYZpW)<br>[套餐详情](https://flclashwiki.blog/airports/civetnet/) |
| 15 | **跨界云**<br>KuaJie | IPLC 专线<br>VLESS / Shadowsocks<br>可导入 FlClash | ¥20（月付）· 120 GB/月 | `kuajie` 8 折<br>退款：需联系客服 | [官网直达](https://vip02.kuajieaff.com/#/?code=RRYaGiux)<br>[套餐详情](https://flclashwiki.blog/airports/kuajie/) |
| 16 | **闪跃**<br>FlashLeap | IPLC 专线<br>VLESS<br>可导入 FlClash | ¥24（月付）· 150 GB/月 | `shanyue` 8 折<br>退款：需联系客服 | [官网直达](https://vip02.flashleapaff.com/#/?code=lD8lLXqy)<br>[套餐详情](https://flclashwiki.blog/airports/flashleap/) |
| 17 | **Sogo云**<br>SOGO Cloud | IEPL 专线<br>VLESS / Shadowsocks<br>可导入 FlClash | ¥25（月付）· 150 GB/月 | `SOGO10000` 8 折<br>退款：不支持退款 | [官网直达](https://wzjc.sogoyunaff.cc/#/?code=NVvbkIIM)<br>[套餐详情](https://flclashwiki.blog/airports/sogocloud/) |
| 18 | **星岛梦**<br>StarDream | IEPL 专线<br>Shadowsocks<br>可导入 FlClash | ¥25（月付）· 150 GB/月 | `nmw888` 9 折<br>退款：需联系客服 | [官网直达](https://vip05.xdmaffvip.com/#/?code=hwCvKvoe)<br>[套餐详情](https://flclashwiki.blog/airports/stardream/) |
| 19 | **光速云**<br>LightSpeed | IEPL 专线<br>VLESS / Shadowsocks<br>可导入 FlClash | ¥25（月付）· 168 GB/月 | `AMM` 8 折<br>退款：需联系客服 | [官网直达](https://eszqd.guangzssytt.cyou/#/?code=nnRRD56A)<br>[套餐详情](https://flclashwiki.blog/airports/lightspeed/) |
| 20 | **神行加速**<br>ShenXing（ShenXingYun） | IPLC 专线<br>VLESS<br>可导入 FlClash | ¥19.88（月付）· 100 GB/月 | `sx0077` 7 折<br>退款：未公开 | [官网直达](https://a01vipaff.shenxingaff.com/#/?code=jPcNagIs)<br>[套餐详情](https://flclashwiki.blog/airports/shenxing/) |

怎么挑：[适用于 FlClash 的机场订阅如何选择](https://flclashwiki.blog/guides/airport-selection/)　·　[按系统、预算与协议筛选](https://flclashwiki.blog/compatibility/)　·　[套餐横向对比](https://flclashwiki.blog/compare/)

## 各品牌兼容说明

点击品牌名称展开。内容来自同一份品牌资料，没有补充任何未经核对的信息；标注「未公开」「待核实」的项目，表示资料里没有。

<details>
<summary><strong>#01 灵动云（LingDongYun / LingDong Cloud）</strong></summary>

- **一句话介绍**：主打 IEPL / IPLC 专线，全节点 1x 倍率、不限设备，月付 ¥20 起
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，所有套餐都可联系客服获取对应的订阅链接
- **支持的系统**：Windows、macOS、Android（官方客户端），iOS（Nextin 客户端，具体获取方式联系客服）
- **协议与线路**：Shadowsocks；IEPL 专线、IPLC 专线、BGP 优化
- **节点数量**：60 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥20（月付）· 100 GB/月
- **优惠码**：`ld888`（8 折）
- **退款**：支持退款
- **试用**：没有免费试用，月付就是最便宜的试用方式。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://varnexa.lingdongaff.com/#/?code=LUCcoYub>
- **完整套餐与限制**：https://flclashwiki.blog/airports/lingdongyun/

</details>

<details>
<summary><strong>#02 暮光加速（Twilight）</strong></summary>

- **一句话介绍**：大流量档位机场，至尊版每月 1500 GB 只要 ¥180，全节点 1x、不限速
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：购买套餐后联系客服，即可开通第三方客户端使用
- **支持的系统**：Windows、macOS、iOS、Android
- **协议与线路**：VLESS；IPLC 专线、BGP 优化
- **节点数量**：60 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥20（月付）· 120 GB/月
- **优惠码**：`mm88`（8 折）
- **退款**：支持退款
- **试用**：没有免费试用，先买一个月最划算。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://varnexa.twilightaff.com/#/?code=J541nwG0>
- **完整套餐与限制**：https://flclashwiki.blog/airports/twilight/

</details>

<details>
<summary><strong>#03 微风网络（Breezenet）</strong></summary>

- **一句话介绍**：低单价入门机场，每 GB 成本低，不限设备、所有设备共享流量
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：购买套餐后联系客服，即可开通第三方客户端使用
- **支持的系统**：Windows 10 及以上、macOS 10.15 及以上、Android 5.0 及以上、iOS 15 及以上（iOS 通过 Nextin 登录）
- **协议与线路**：VLESS；IPLC 专线
- **节点数量**：53 个节点
- **设备限制**：不限同时在线设备数，所有设备共用同一份流量
- **起步价格**：¥25（月付）· 200 GB/月
- **优惠码**：`weifeng90`（9 折）
- **退款**：不支持退款
- **试用**：无免费试用
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://edp01.breezenetaff.com/#/?code=ERPDWCI0>
- **完整套餐与限制**：https://flclashwiki.blog/airports/breezenet/

</details>

<details>
<summary><strong>#04 飞猫云（FlyCat Cloud）</strong></summary>

- **一句话介绍**：多地区覆盖的 IPLC 专线机场，入门 ¥25/月含 150 GB，另有 ¥84 学生年付版
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：购买套餐后联系客服，即可开通第三方客户端使用
- **支持的系统**：Windows、macOS、Android、iOS
- **协议与线路**：VLESS、Shadowsocks；IPLC 专线
- **节点数量**：63 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥25（月付）· 150 GB/月
- **优惠码**：`flycat888`（8 折）
- **退款**：需联系客服
- **试用**：没有免费试用。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://flycat1.flycatvipaff.cc/#/?code=Sy0560Tc>
- **完整套餐与限制**：https://flclashwiki.blog/airports/flycat/

</details>

<details>
<summary><strong>#05 大佬云（DalaoYun）</strong></summary>

- **一句话介绍**：2026 年新上线的低价专线机场，最低月付 ¥19.99，全节点 1x、不限设备
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：购买套餐后联系客服，即可开通第三方客户端使用
- **支持的系统**：Windows、macOS、Android（官方客户端），iOS（通过 Nextin）
- **协议与线路**：VLESS；IEPL 专线
- **节点数量**：60 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥19.99（月付）· 120 GB/月
- **优惠码**：`dly888`（7 折）
- **退款**：需联系客服
- **试用**：官方不提供试用，¥19.99 的月付就是最低成本的体验方式。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://a01vipaff.dalaoyunaff.com/#/?code=VNBNRLZL>
- **完整套餐与限制**：https://flclashwiki.blog/airports/dalaoyun/

</details>

<details>
<summary><strong>#06 飞V（FlyV）</strong></summary>

- **一句话介绍**：主打专线线路和官方客户端，登录即用；如需导入 Clash 等第三方客户端，可联系客服获取订阅链接
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接
- **支持的系统**：Windows、macOS、Android、iOS
- **协议与线路**：Shadowsocks；IEPL 专线、IPLC 专线、BGP 优化
- **节点数量**：60个节点
- **设备限制**：常规周期套餐不限同时在线设备数，所有设备共享同一套餐流量
- **起步价格**：¥25（月付）· 150 GB/月
- **优惠码**：`fly20`（8 折（例如入门方案月付折后约 ¥20））
- **退款**：需联系客服
- **试用**：能不能试用也要问客服。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://varnexa.flyvaff.com/#/?code=RQu8TVtE>
- **完整套餐与限制**：https://flclashwiki.blog/airports/flyv/

</details>

<details>
<summary><strong>#07 浪网（WaveNet）</strong></summary>

- **一句话介绍**：大流量档位的 IEPL 专线机场，月付 ¥30 起，商业档每月 2 TB（官方标注）
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接
- **支持的系统**：Windows 10 及以上、macOS 10.15 及以上、iOS 12.0 及以上、Android 5.0 及以上
- **协议与线路**：VLESS；IEPL 专线
- **节点数量**：60 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥30（月付）· 150 GB/月
- **优惠码**：`lw888`（8 折）
- **退款**：需联系客服
- **试用**：需联系客服
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://varnexa.wavenetaff.com/#/?code=auP9Tve0>
- **完整套餐与限制**：https://flclashwiki.blog/airports/wavenet/

</details>

<details>
<summary><strong>#08 隐形人（Invisible Network）</strong></summary>

- **一句话介绍**：大流量、多套餐的 IEPL 专线机场，入门月付 ¥24 含 144 GB，顶档每月 1600 GB
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接
- **支持的系统**：Windows、macOS、Linux、iOS、Android
- **协议与线路**：VLESS；IEPL 专线、BGP 优化
- **节点数量**：60 个节点
- **设备限制**：周期套餐不限设备；一次性流量包限 1 / 2 / 3 台
- **起步价格**：¥24（月付）· 144 GB/月
- **优惠码**：`yxr888`（8 折）
- **退款**：支持退款
- **试用**：无免费试用
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://varnexa.invisibleaff.com/#/?code=EK3xs9ZO>
- **完整套餐与限制**：https://flclashwiki.blog/airports/invisible/

</details>

<details>
<summary><strong>#09 梯子云（LadderCloud）</strong></summary>

- **一句话介绍**：按用量分档的机场，四档常规订阅月付 ¥25 起，最高每月 1600 GB
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接，可用于 Clash、Clash Verge、Shadowrocket、sing-box 等
- **支持的系统**：Windows、macOS、Android、iOS（官方自研客户端）
- **协议与线路**：VLESS；IEPL 专线、BGP 优化
- **节点数量**：60 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥25（月付）· 125 GB/月
- **优惠码**：`tzy888`（8 折）
- **退款**：未公开
- **试用**：未见免费试用说明
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://tiziy01.ladderaff.com/#/?code=LGBPYVFE>
- **完整套餐与限制**：https://flclashwiki.blog/airports/laddercloud/

</details>

<details>
<summary><strong>#10 无忧连接（WuyouLink）</strong></summary>

- **一句话介绍**：低门槛入门机场，月付 ¥25 起含 160 GB，年付 MINI ¥79，主打跨境电商与 TikTok
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：购买套餐后联系客服，即可开通第三方客户端使用
- **支持的系统**：Windows、macOS、iOS、Android
- **协议与线路**：VLESS、Trojan、Hysteria2；IEPL 专线、IPLC 专线
- **节点数量**：50 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥25（月付）· 160 GB/月
- **优惠码**：`wuyou666`（8 折）
- **退款**：需联系客服
- **试用**：没有免费试用，可以买常规月付套餐体验。
- **资料状态**：已核实（核对于 2026-12-13）
- **官网（推广链接）**：<https://wep01.worryfreeaff.com/#/?code=FCliUHlf>
- **完整套餐与限制**：https://flclashwiki.blog/airports/wuyoulink/

</details>

<details>
<summary><strong>#11 Firefly</strong></summary>

- **一句话介绍**：IPLC 专线入门机场，月付 ¥25 含 150 GB，主打低延迟与晚高峰稳定
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接
- **支持的系统**：Windows 10 及以上、macOS 10.15 及以上、Android 5.0 及以上、iOS 12.0 及以上
- **协议与线路**：VLESS；IPLC 专线
- **节点数量**：49 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥25（月付）· 150 GB/月
- **优惠码**：`firefly`（8 折）
- **退款**：需联系客服
- **试用**：没有免费试用，可以买最低的月付套餐体验。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://vip02.fireflyaff.com/#/?code=xoDD1QBg>
- **完整套餐与限制**：https://flclashwiki.blog/airports/firefly/

</details>

<details>
<summary><strong>#12 全球云（QuanQiu Cloud）</strong></summary>

- **一句话介绍**：大流量机场，入门月付 ¥20 含 120 GB，顶档每月 1500 GB
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接
- **支持的系统**：Windows、macOS、iOS、Android、路由器
- **协议与线路**：VLESS、Shadowsocks；IPLC 专线、BGP 优化
- **节点数量**：60 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥20（月付）· 120 GB/月
- **优惠码**：`qq88`（8 折）
- **退款**：未公开
- **试用**：能不能试用，需要联系客服询问。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://n3oplhjnm.quanqiugttt1.club/#/?code=dNDKX0yU>
- **完整套餐与限制**：https://flclashwiki.blog/airports/quanqiucloud/

</details>

<details>
<summary><strong>#13 唯兔云（OnlyRabbit）</strong></summary>

- **一句话介绍**：低价入门、多地区节点的专线机场，月付 ¥19.9 起含 150 GB
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：购买套餐后联系客服，即可开通第三方客户端使用
- **支持的系统**：Windows、macOS、iOS、Android
- **协议与线路**：VLESS、Shadowsocks；IEPL 专线、IPLC 专线
- **节点数量**：65 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥14.9（月付）· 100 GB/月
- **优惠码**：`rabbit`（9 折）
- **退款**：需联系客服
- **试用**：无免费试用，可购买普通版月付套餐体验
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://fast.v2yunvipaff.com/#/?code=j6Rl9xQZ>
- **完整套餐与限制**：https://flclashwiki.blog/airports/onlyrabbit/

</details>

<details>
<summary><strong>#14 灵猫网络（CivetNet）</strong></summary>

- **一句话介绍**：全 IPLC 专线、不限设备的机场，年付性价比高
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：购买套餐后联系客服，即可开通第三方客户端使用
- **支持的系统**：Windows、macOS、iOS、Android
- **协议与线路**：VLESS、Shadowsocks；IPLC 专线
- **节点数量**：50 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥25（月付）· 150 GB/月
- **优惠码**：`lingmao`（8 折）
- **退款**：需联系客服
- **试用**：无免费试用
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://vip02.civetaff.com/#/?code=V5tYYZpW>
- **完整套餐与限制**：https://flclashwiki.blog/airports/civetnet/

</details>

<details>
<summary><strong>#15 跨界云（KuaJie）</strong></summary>

- **一句话介绍**：大流量 IPLC 专线机场，顶档每月 1800 GB 月付 ¥130，入门 ¥20 含 120 GB
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接
- **支持的系统**：Windows 10 及以上、macOS 10.15 及以上、iOS 12.0 及以上、Android 5.0 及以上
- **协议与线路**：VLESS、Shadowsocks、Trojan；IPLC 专线
- **节点数量**：50 个节点
- **设备限制**：不限登录设备数
- **起步价格**：¥20（月付）· 120 GB/月
- **优惠码**：`kuajie`（8 折）
- **退款**：需联系客服
- **试用**：没有免费试用，¥20 的轻云月付可以当作试用。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://vip02.kuajieaff.com/#/?code=RRYaGiux>
- **完整套餐与限制**：https://flclashwiki.blog/airports/kuajie/

</details>

<details>
<summary><strong>#16 闪跃（FlashLeap）</strong></summary>

- **一句话介绍**：纯 IPLC 专线机场，主打晚高峰稳定，入门档约 ¥0.16/GB
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接
- **支持的系统**：Windows、macOS、iOS、Android、Linux
- **协议与线路**：VLESS；IPLC 专线
- **节点数量**：50 个节点
- **设备限制**：全套餐不限设备
- **起步价格**：¥24（月付）· 150 GB/月
- **优惠码**：`shanyue`（8 折）
- **退款**：需联系客服
- **试用**：没有免费试用。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://vip02.flashleapaff.com/#/?code=lD8lLXqy>
- **完整套餐与限制**：https://flclashwiki.blog/airports/flashleap/

</details>

<details>
<summary><strong>#17 Sogo云（SOGO Cloud）</strong></summary>

- **一句话介绍**：IEPL 专线机场，入门 ¥25 含 150 GB，另有 4 档不限时流量包
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接
- **支持的系统**：Windows、macOS、iOS、Android、主流软路由
- **协议与线路**：VLESS、Shadowsocks；IEPL 专线、BGP 优化
- **节点数量**：55 个节点
- **设备限制**：不限同时在线设备数
- **起步价格**：¥25（月付）· 150 GB/月
- **优惠码**：`SOGO10000`（8 折）
- **退款**：不支持退款
- **试用**：无免费试用
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://wzjc.sogoyunaff.cc/#/?code=NVvbkIIM>
- **完整套餐与限制**：https://flclashwiki.blog/airports/sogocloud/

</details>

<details>
<summary><strong>#18 星岛梦（StarDream）</strong></summary>

- **一句话介绍**：套餐形式丰富的 IEPL / IPLC 专线机场，入门 ¥25 含 150 GB
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：购买套餐后联系客服，即可开通第三方客户端使用
- **支持的系统**：Windows、macOS、iOS、Android
- **协议与线路**：Shadowsocks；IEPL 专线、IPLC 专线
- **节点数量**：50+ 个节点
- **设备限制**：不限设备，电脑、手机、路由器可同时在线
- **起步价格**：¥25（月付）· 150 GB/月
- **优惠码**：`nmw888`（9 折）
- **退款**：需联系客服
- **试用**：能不能试用需要联系客服询问，买之前可以先问一句。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://vip05.xdmaffvip.com/#/?code=hwCvKvoe>
- **完整套餐与限制**：https://flclashwiki.blog/airports/stardream/

</details>

<details>
<summary><strong>#19 光速云（LightSpeed）</strong></summary>

- **一句话介绍**：全 IEPL 专线机场，月付 ¥25 起含 168 GB，轻量B版为 IPLC 专线，有美国原生家宽 IP 定制
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：购买套餐后联系客服，即可开通第三方客户端使用
- **支持的系统**：Windows、macOS、iOS、Android、Linux
- **协议与线路**：VLESS、Shadowsocks；IEPL 专线、IPLC 专线
- **节点数量**：60+ 个节点
- **设备限制**：不限设备，电脑、手机、路由器可同时在线
- **起步价格**：¥25（月付）· 168 GB/月
- **优惠码**：`AMM`（8 折）
- **退款**：需联系客服
- **试用**：没有免费试用。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://eszqd.guangzssytt.cyou/#/?code=nnRRD56A>
- **完整套餐与限制**：https://flclashwiki.blog/airports/lightspeed/

</details>

<details>
<summary><strong>#20 神行加速（ShenXing（ShenXingYun））</strong></summary>

- **一句话介绍**：低单价的专线机场，入门月付 ¥19.88，使用原生家宽 IP
- **订阅兼容**：可导入 Clash / FlClash（需联系客服获取或开通）
- **订阅获取方式**：订阅链接不在用户中心直接显示，需联系客服获取对应的订阅链接
- **支持的系统**：Windows、macOS、Android（官方客户端），iOS（通过 Nextin）
- **协议与线路**：VLESS；IPLC 专线、BGP 优化
- **节点数量**：50+ 个节点
- **设备限制**：全部套餐不限设备
- **起步价格**：¥19.88（月付）· 100 GB/月
- **优惠码**：`sx0077`（7 折）
- **退款**：未公开
- **试用**：不提供免费试用，可以买 ¥19.88 的性价比包当作付费体验，用上新客码后成本更低。
- **资料状态**：已核实（核对于 2026-12-09）
- **官网（推广链接）**：<https://a01vipaff.shenxingaff.com/#/?code=jPcNagIs>
- **完整套餐与限制**：https://flclashwiki.blog/airports/shenxing/

</details>

## 网站栏目

| 栏目 | 内容 |
| --- | --- |
| [FlClash 是什么](https://flclashwiki.blog/what-is-flclash/) | 客户端、内核、订阅与节点的关系，适合谁用 |
| [客户端下载](https://flclashwiki.blog/download/) | 各平台安装包、架构选择与哈希校验 |
| [配置教程](https://flclashwiki.blog/guides/) | 安装、订阅导入、规则、TUN 等 13 篇教程 |
| [技术百科](https://flclashwiki.blog/wiki/) | 术语表、客户端与内核对照、配置基本结构 |
| [故障排查](https://flclashwiki.blog/troubleshooting/) | 按症状查找排查文章，四层自查清单 |
| [订阅链接风险专题](https://flclashwiki.blog/subscription-risk/) | 订阅链接的风险识别与安全使用 |
| [机场推荐](https://flclashwiki.blog/airports/) | 20 家品牌的套餐、限制与兼容资料 |
| [版本与更新记录](https://flclashwiki.blog/changelog/) | FlClash 近期版本摘要与本站勘误 |
| [关于本站](https://flclashwiki.blog/about/) | 来源、编辑原则与商业关系披露 |

## 关于本仓库

这是 flclashwiki.blog 的网站源码，使用 Astro 5 构建。本地运行、目录结构、构建与检查命令见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。

- 上游资料最近核对日期：2026-12-30（README、CHANGELOG 与 Releases）
- 发现内容有误，欢迎在本仓库提交 Issue
- FlClash 软件本身的问题，请提交到上游仓库的 [Issues](https://github.com/concord-net/FlClash/issues)
