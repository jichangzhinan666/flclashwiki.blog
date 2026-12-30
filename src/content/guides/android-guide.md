---
title: FlClash Android 使用指南：APK 版本选择、配置管理与连接自查
seoTitle: FlClash 安卓版下载与使用指南｜APK 架构选择、VPN 授权与连接自查 - FlClashWiki
description: FlClash Android 版的使用说明：从上游获取 APK、arm64 / armv7 / amd64 怎么选、导入配置、VPN 授权与分应用代理、连接状态检查，以及常见故障和安全注意事项。
h1: FlClash Android 使用指南：APK 版本选择、配置管理与连接自查
category: 下载与平台
keywords:
  - FlClash Android
  - FlClash 安卓
  - FlClash 安卓版下载
  - FlClash APK
publishedAt: 2026-12-30
updatedAt: 2026-12-30
readingMinutes: 7
order: 4
featured: true
summary: Android 上的 FlClash 通过系统的 VPN 接口工作。选对 APK 架构、完成 VPN 授权、用分应用代理控制范围，是这个平台上最关键的三件事。
appliesTo: FlClash v0.9.7
systems: Android 手机、平板与 Android TV（最低系统版本以发布页为准）
sources:
  - label: concord-net/FlClash README
    url: https://github.com/concord-net/FlClash
    note: 三种 APK 架构、F-Droid 仓库、快捷设置磁贴、分应用代理、Android TV、链接导入与自动化 Action，2026-12-30 核对
  - label: FlClash v0.9.7 发布页
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: Android APK 文件名，2026-12-30 核对
  - label: 上游 CHANGELOG
    url: https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md
    note: v0.9.7 中与 Android VPN 地址、权限弹窗、应用内更新相关的条目
faqs:
  - q: 手机该下载哪个 APK？
    a: 上游 README 说明绝大多数手机选 arm64（arm64-v8a）。较老的 32 位设备选 armv7，x86_64 的模拟器或少数设备选 amd64。
  - q: 为什么状态栏会出现 VPN 图标？
    a: Android 上的代理客户端统一通过系统的 VPN 接口接管流量，所以系统会显示 VPN 标志。这不代表所有流量都走代理，进入客户端之后仍然按规则分流。
  - q: 可以和另一个 VPN 应用同时使用吗？
    a: 通常不行。Android 一般只允许一个 VPN 类应用处于连接状态，打开另一个会把当前的断开。
  - q: FlClash 有 iPhone 版吗？
    a: 上游 README 列出的平台里没有 iOS，发布页也没有 iOS 安装包。
related:
  - download-and-architecture
  - subscription
  - system-proxy-and-tun
  - connection-troubleshooting
---

Android 是 FlClash 支持的四个平台之一，也是和桌面端差别最大的一个：没有系统代理开关，流量统一通过系统的 VPN 接口接管。这篇指南按「获取 → 安装 → 导入 → 授权 → 检查」的顺序说明，并列出这个平台上特有的问题。

## 从可信来源获取 APK

上游提供两个获取渠道：

- **GitHub Releases**：<https://github.com/concord-net/FlClash/releases/latest>，可以下载各架构的 APK。
- **F-Droid 仓库**：README 提供了维护者自己的 F-Droid 仓库地址，添加之后可以在 F-Droid 客户端里安装和更新。入口在上游 [README 的下载部分](https://github.com/concord-net/FlClash#download)。

本站不托管 APK。第三方应用市场或网盘里的安装包，无法确认是否被重新打包，不建议使用。下载之后可以用发布页的 SHA256SUMS 文件核对哈希。

## 选择架构

v0.9.7 提供三种 APK：

| 文件名 | 架构 | 适用设备 |
| --- | --- | --- |
| `FlClash-0.9.7-android-arm64.apk` | arm64（arm64-v8a） | 绝大多数手机和平板 |
| `FlClash-0.9.7-android-armv7.apk` | armv7（armeabi-v7a） | 较老的 32 位设备 |
| `FlClash-0.9.7-android-amd64.apk` | amd64（x86_64） | x86_64 模拟器或少数 x86 设备 |

README 的说明是「绝大多数手机选 arm64」。架构选错时，系统会提示无法安装，换一个架构重新下载即可，不会损坏设备。v0.9.7 的更新日志提到修复了 32 位 ARM 设备上的内核问题，使用老设备的读者建议用这个版本或更新的版本。

## 安装

Android 默认不允许从应用商店以外安装应用。安装 APK 时，系统会要求你给「打开这个 APK 的应用」（通常是浏览器或文件管理器）授予安装权限：

1. 按系统提示，只给这一个应用授权；
2. 完成安装；
3. 安装完成后，可以回到系统设置把这个权限关掉。

这样做的目的是不让「允许安装未知应用」的权限长期开着。

## 导入配置

Android 版管理配置的方式与桌面端一致，支持通过订阅链接或文件导入，详细说明见 [订阅导入与更新教程](/guides/subscription/)。手机上有两点不同：

- **点击链接导入。**README 提供的 `clash://install-config?url=...` 链接格式在手机上很方便：在浏览器里点击服务商面板上的导入按钮，系统会询问用哪个应用打开，选择 FlClash 即可。`clashmeta://` 与 `flclash://` 开头的链接同样可用。
- **粘贴时注意完整。**手机上长按复制容易漏掉链接末尾的字符，粘贴后核对一下。

导入之后先打开配置预览，确认代理组和节点齐全，再启动。

## 系统授权

**VPN 授权。**第一次启动代理时，系统会弹出「连接请求」对话框，询问是否允许 FlClash 建立 VPN 连接。必须允许才能使用。这是 Android 对所有代理和 VPN 类应用的统一要求。

**通知权限。**较新的 Android 版本在应用首次需要显示通知时会请求权限。运行状态的常驻通知依赖它，是否允许由你决定。

**后台运行。**一些厂商的系统会限制后台应用。如果发现代理在锁屏一段时间后中断，可以在系统的电池或后台管理设置里，把 FlClash 设为不受限制。各品牌的设置位置不同，这里无法一一列出。

**分应用代理。**README 提到 Android 版支持分应用代理，可以指定哪些应用走代理、哪些不走。银行、支付类应用通常建议排除在外，避免因为网络环境变化触发风控。

**快捷设置磁贴。**README 还提到快捷设置磁贴：把它添加到下拉面板后，不用打开应用就能开关代理。

## 状态检查

启动之后，按顺序确认：

1. 状态栏出现 VPN 标志（钥匙图标或 VPN 字样）；
2. 应用界面显示正在运行，没有错误提示；
3. 用浏览器访问一个配置里会走代理的网站；
4. 回到 FlClash 的请求页面，确认出现了这条请求，并看它命中的规则和出口。

第 4 步最重要：它直接告诉你流量有没有进入客户端，以及是怎么被处理的。

## 常见故障

**VPN 开不起来，或者磁贴没有反应。**v0.9.7 修复了「VPN 权限对话框停留不消失，或导致快捷设置磁贴无响应」的问题。使用较早版本并遇到这种情况的，建议升级。

**开启后自动断开。**检查是否有另一个 VPN 类应用被打开；再检查系统是否限制了后台运行。v0.9.7 起，VPN 因隧道失败而停止时会显示原因。

**局域网设备或个别应用异常。**v0.9.7 允许自行设置 Android 的 VPN 地址，并会标记与 fake-IP 网段重叠的地址。看到这类提示时，换一个不冲突的地址段。

**应用内更新装不上。**v0.9.7 起，应用内更新会先请求安装应用的权限；取消安装时，已经下载的文件会保留。

**能连上但部分应用不走代理。**检查分应用代理的设置，确认这个应用没有被排除；再到请求页面看它的请求命中了哪条规则，可能是规则让它直连了。

连接层面的问题（节点超时、规则不符合预期）与平台无关，排查方法见 [无法连接时的排查步骤](/guides/connection-troubleshooting/)。

## 自动化（进阶）

README 说明，Tasker、MacroDroid 这类自动化应用可以通过启动 Activity 来控制代理，Action 分别是：

```text
com.follow.clash.action.START
com.follow.clash.action.STOP
com.follow.clash.action.TOGGLE
```

连着电脑时，也可以用 adb 触发：

```bash
adb shell am start -a com.follow.clash.action.TOGGLE
```

比如到家连上 Wi-Fi 时自动关闭、离开时自动打开，就可以用这种方式实现。

## 安全提醒

- 订阅链接带有个人令牌，不要在群聊里发送带完整链接的截图；
- 借用别人的手机测试之后，记得删除导入的配置；
- 不要安装自称「FlClash 增强版」「自带节点版」的修改版应用；
- Android TV 上的使用方式与手机相同，README 确认了对 Android TV 的支持。

其他平台的安装说明见 [客户端下载总览](/download/)。
