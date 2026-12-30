---
title: FlClash 新手入门：从下载安装到首次配置的完整路径
seoTitle: FlClash 新手入门教程｜下载、订阅导入与首次使用步骤 - FlClashWiki
description: 面向初次接触 FlClash 的中文用户，按下载核验、区分客户端与机场服务、导入配置文件、选择代理模式到验证连通性的顺序完成入门。
h1: FlClash 新手入门：从下载安装到首次配置的完整路径
category: 入门必读
keywords:
  - FlClash入门
  - FlClash怎么用
  - FlClash新手教程
  - FlClash首次配置
publishedAt: 2026-12-29
updatedAt: 2026-12-30
appliesTo: FlClash v0.9.7
systems: Windows / macOS / Android / Linux
readingMinutes: 6
order: 1
featured: true
summary: 这篇导读把第一次使用 FlClash 拆成五个低风险步骤：确认官方发布来源、理解配置与节点的边界、安全导入订阅、切换合适的工作模式，以及验证流量是否按预期分流。
sources:
  - label: concord-net/FlClash 仓库与 README
    url: https://github.com/concord-net/FlClash
    note: 平台、功能与安装说明，2026-12-30 核对
  - label: FlClash v0.9.7 发布页
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: 发布于 2026-12-20（UTC），附 SHA256SUMS 校验文件
  - label: 上游 CHANGELOG
    url: https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md
    note: v0.9.6 内核切换与 v0.9.7 配置校验相关条目
faqs:
  - q: 安装好 FlClash 后打开是空的，是不是下载错了？
    a: 不是。FlClash 是开源代理客户端，本身不自带免费节点。初次打开没有节点或配置文件属于正常现象，你需要导入自己持有或合法购买的 YAML 配置文件或订阅链接。
  - q: 新手第一天推荐用「规则模式」还是「全局模式」？
    a: 建议优先使用「规则模式」。它会按配置中的分流规则让境内常用站点直连、目标站点走代理，既节省订阅流量，也减少本地业务误受影响。
  - q: 为什么手机和电脑要分别导入订阅？
    a: FlClash 各平台端独立运行配置。若想在多台设备间同步配置或偏好，可以使用应用内置的本地备份或 WebDAV 同步，但请确认服务商套餐允许的在线设备数量。
related:
  - flclash-overview
  - download-and-architecture
  - subscription
  - rules-and-modes
  - connection-troubleshooting
---

如果你是第一次听到 **FlClash**，最容易踩的坑并不是某一个按钮点错了，而是把**客户端软件**、**代理内核**、**配置文件**和**机场节点服务**混成同一件事。只要在动手前先把这几层关系理顺，后面的安装、导入和排查都会顺畅很多。

## 第一步：分清你即将用到的四个角色

可以把整个使用过程类比成「音乐播放器」：

- **FlClash 客户端**：相当于播放器界面，负责在 Windows、macOS、Android、Linux 上提供统一的开关、节点列表、日志查看和备份同步入口。它开源且不含广告，但本身不带任何流量或节点。
- **代理内核**：相当于解码引擎，负责解析配置、匹配规则并建立连接。上游 README 当前标明的内核是 **Concord**；更新日志记录 `v0.9.6` 起改用它，更早的版本使用 Mihomo（原 Clash.Meta）。两个时期的教程不能直接混用，详见 [FlClash 工作原理详解](/guides/flclash-overview/)。
- **配置文件与订阅（Profile）**：相当于播放列表，记录了服务器节点、代理组策略、DNS 参数与分流规则。
- **机场 / 节点服务商**：相当于提供网络出口的服务商。不同服务商的协议、流量计费、设备上限和订阅兼容性各不相同。

## 第二步：从可信发布页获取对应平台安装包

下载环节最关键的是**核对仓库归属与 CPU 架构**。2026 年 12 月 30 日核对时，历史仓库 `chen08209/FlClash` 会跳转到 `concord-net/FlClash`，最近核实的正式版为 `v0.9.7`，覆盖：

- **Windows 10 及以上**：`amd64`（主流 x64 电脑）与 `arm64`（骁龙等 ARM 笔记本），各提供安装版 `.exe` 与便携版 `.zip`。详见 [Windows 安装指南](/guides/windows-install/)。
- **macOS 12 及以上**：Apple Silicon 选 `arm64` DMG，Intel 机型选 `amd64` DMG，也可以用上游 README 记录的 Homebrew 命令安装。详见 [macOS 安装指南](/guides/macos-install/)。
- **Android**：绝大多数手机选 `arm64`（`arm64-v8a`）APK，维护者同时提供 F-Droid 仓库。详见 [Android 使用指南](/guides/android-guide/)。
- **Linux**：提供 `.deb`、`.rpm` 与 `AppImage`，覆盖 `amd64` 与 `arm64`。详见 [Linux 安装说明](/guides/linux-install/)。
- **iOS**：上游平台列表与发布页都没有 iOS，请勿轻信任何声称提供「FlClash iOS 正版」的第三方网站。

下载后可以对照同版本发布页里的 `FlClash-0.9.7-SHA256SUMS` 核对文件哈希值，确保安装包未被篡改。

## 第三步：准备并安全导入订阅配置

拿到自己有权使用、来源可信的订阅链接或本地 YAML 文件后，在 FlClash 的配置页面添加一份新配置（具体按钮名称以你安装的版本为准）：

1. 用订阅链接导入时，直接粘贴服务商提供的链接，并确认网络能正常获取配置。
2. 服务商同时提供多种格式的链接时，选择标明用于 Clash 类客户端的那一种。
3. **安全提醒**：订阅链接里通常带有你的个人身份令牌（token），**不要**把它贴进公开群聊、论坛截图，也**不要**随便粘贴到来源不明的在线订阅转换网站。

导入成功后，先打开配置预览，确认代理组和规则是否完整。`v0.9.7` 起，规则或出口引用了不存在的代理、或者有类型写错的键时，配置会被拒绝并给出提示，而不是在没有任何提示的情况下回退到直连。导入失败的分类处理见 [订阅导入与更新教程](/guides/subscription/)。

## 第四步：选择代理模式与流量接入方式

首次连接时建议遵循「最小改动、便于回退」的原则：

- **路由模式**：默认选择 **规则（Rule）**。如果你只想先验证单个节点能否连通，可以短暂测试目标站点；确认正常后保持规则模式即可。
- **桌面端接入方式**：普通浏览器和遵循系统代理的应用，优先开启 **系统代理（System Proxy）**。只有当终端工具、桌面客户端或特定应用明确不读取系统代理时，再考虑开启 **TUN 模式**。
- **Android 端接入方式**：通过系统标准的 Android VPN 接口接管流量，可按需使用应用分流（Per-app proxy）控制哪些软件走代理。

## 第五步：验证连通性与做好日常备份

启动代理后，可以从三件事确认是否正常工作：

1. 在代理组页面发起一次延迟测速，观察是否能拿到合理的响应（注意：单纯低延迟不代表实际带宽高或流媒体可用）。
2. 打开 FlClash 的「连接 / 请求 / 日志」面板，访问一个目标域名，看它是否命中了预期的代理组，而不是意外走到直连或报错。
3. 配置稳定后，可以使用应用自带的本地文件导出或 HTTPS **WebDAV 同步**备份偏好设置与自定义规则，重装或换机时更省心。

## 常见误区与限制说明

- **不要一断网就关闭系统防火墙或卸载网卡驱动**：绝大多数新手问题出在订阅地址失效、系统代理未生效、其他 VPN 冲突或本地时间偏差上。
- **不要把单次测速当成长期结论**：节点速度受时段、本地宽带、运营商出口影响明显，建议结合 [套餐与测速读法](/guides/plans-and-speedtests/) 理性判断。
- **不要把未知来源软件当成 FlClash**：有些第三方站点会把其它客户端安装包贴上 FlClash 的按钮标签，下载前务必看清链接域名是否指向维护者 GitHub。
