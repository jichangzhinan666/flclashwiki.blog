---
title: FlClash Windows 客户端下载与安装：如何选择架构、检查权限及完成首次运行
seoTitle: FlClash Windows 下载与安装指南｜x64 / ARM64 选择与首次运行 - FlClashWiki
description: FlClash Windows 版的下载与安装说明：上游下载入口、Windows 10 及以上的系统要求、x64 与 ARM64 怎么分辨、安装版与便携版的区别、哈希校验、首次启动检查和常见问题。
h1: FlClash Windows 客户端下载与安装：如何选择架构、检查权限及完成首次运行
category: 下载与平台
keywords:
  - FlClash Windows
  - FlClash Windows 下载
  - FlClash 电脑版
  - FlClash 安装
publishedAt: 2026-12-30
updatedAt: 2026-12-30
readingMinutes: 7
order: 3
featured: true
summary: 在 Windows 上安装 FlClash 只需要确认三件事：系统是 Windows 10 及以上，处理器是 x64 还是 ARM64，想用安装版还是便携版。本文按顺序说明下载、校验、首次运行和常见问题。
appliesTo: FlClash v0.9.7
systems: Windows 10 及以上（x64 / ARM64）
sources:
  - label: concord-net/FlClash README
    url: https://github.com/concord-net/FlClash
    note: Windows 10 及以上、安装版与便携版、x64 与 ARM64，2026-12-30 核对
  - label: FlClash v0.9.7 发布页
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: Windows 安装包文件名与 SHA256SUMS，2026-12-30 核对
  - label: 上游 CHANGELOG
    url: https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md
    note: v0.9.7 中与 Windows Helper 服务、TUN 授权、启动失败原因相关的条目
faqs:
  - q: amd64 是不是只能装在 AMD 处理器的电脑上？
    a: 不是。amd64 是 64 位 x86 架构的通用叫法，也写作 x64 或 x86_64。Intel 和 AMD 处理器的普通电脑都选这个版本。
  - q: 安装版和便携版可以同时用吗？
    a: 不建议。两份程序各自保存设置，同时运行还可能争用端口和系统代理。选一种长期使用即可。
  - q: Windows 提示安全警告，还能继续安装吗？
    a: 先确认文件是从上游仓库下载的，并用 SHA256SUMS 核对哈希。来源和哈希都没有问题，再由你自己决定是否继续。不需要为此关闭 Windows 的安全功能。
  - q: 如何卸载？
    a: 安装版在 Windows 的「设置 → 应用」里卸载；便携版先退出程序，再删除解压出来的文件夹。卸载前如果开着系统代理或 TUN，先在客户端里关闭。
related:
  - download-and-architecture
  - getting-started
  - subscription
  - system-proxy-and-tun
---

Windows 是 FlClash 用户最多的桌面平台之一。安装本身不复杂，容易出错的地方集中在三处：从哪里下载、选哪个文件、第一次启动时系统弹出的提示怎么处理。下面按实际操作的顺序说明。

## 上游下载入口

FlClash 的 Windows 安装包只在上游发布：

- 项目网站：<https://concord-net.github.io/FlClash/>，README 说明它会为你的设备选好安装包；
- GitHub Releases：<https://github.com/concord-net/FlClash/releases/latest>。

本站不托管安装包。通过搜索引擎找到的其他下载站，文件来源和内容都无法确认，不建议使用。历史地址 `chen08209/FlClash` 目前会跳转到 `concord-net/FlClash`，两者是同一个仓库。

## 系统要求

上游 README 标注的是 **Windows 10 及以上**。更早的系统不在支持范围内，本站也没有在旧系统上验证过。

## x64 还是 ARM64

Windows 版按处理器架构分成两种，文件名里分别带有 `amd64` 和 `arm64`：

- **amd64（x64）**：使用 Intel 或 AMD 处理器的台式机和笔记本，绝大多数 Windows 电脑属于这一类。
- **arm64**：使用骁龙等 ARM 处理器的笔记本。README 的说明是「骁龙等 ARM 架构笔记本选 ARM64」。

不确定的话，按下面的方法查看：

1. 打开「设置」；
2. 进入「系统 → 系统信息」（部分版本显示为「关于」）；
3. 找到「系统类型」一行。

显示「基于 x64 的处理器」选 amd64，显示「基于 ARM 的处理器」选 arm64。

## 安装版还是便携版

每种架构都提供两种形式。以 v0.9.7 为例：

| 形式 | 文件名（x64） | 特点 |
| --- | --- | --- |
| 安装版 | `FlClash-0.9.7-windows-amd64-setup.exe` | 运行安装程序，会创建开始菜单项和卸载入口 |
| 便携版 | `FlClash-0.9.7-windows-amd64-portable.zip` | 解压即可运行，不写入安装信息 |

ARM64 的文件名把 `amd64` 换成 `arm64`，其余相同。

**怎么选：**打算长期在这台电脑上使用，选安装版，升级和卸载都更省事。想把程序放在自己指定的文件夹里、或者只是临时试用，选便携版。便携版要解压到一个固定的、有写入权限的文件夹中再运行，不要直接在压缩包里双击。

## 下载后核对文件

发布页附带一个 `FlClash-0.9.7-SHA256SUMS` 文件，里面是每个安装包的 SHA-256 哈希。在 PowerShell 里计算下载文件的哈希：

```powershell
Get-FileHash .\FlClash-0.9.7-windows-amd64-setup.exe -Algorithm SHA256
```

把输出的字符串与 SHA256SUMS 里对应的那一行比较。完全一致，说明文件完整、没有被替换；不一致就重新下载，不要安装。

## 安装与首次运行

**安装。**双击安装程序，按提示完成。如果 Windows 弹出安全提示，先确认两件事：文件来自上面的上游地址，哈希核对通过。确认之后由你决定是否继续。不需要关闭 Windows 安全中心或防火墙。

**首次启动。**README 说明，FlClash 要在免责声明被接受之后才会启动内核。所以第一次打开时会先看到免责声明，接受之后才能使用。

**启动后的检查。**按顺序确认下面几项：

1. 界面正常打开，没有启动失败的提示。v0.9.7 起，启动失败会显示原因。
2. 此时没有任何配置和节点，这是正常的。FlClash 不自带线路，需要你自己导入，步骤见 [订阅导入与更新教程](/guides/subscription/)。
3. 系统托盘里出现了图标。README 提到桌面端有托盘菜单和全局快捷键。
4. 导入配置并启动后，先只开系统代理，用浏览器访问一个网站，在请求页面确认有记录。

**防火墙提示。**程序第一次监听端口时，Windows 防火墙可能询问是否允许访问网络。只在本机使用的话，允许专用网络即可，不必勾选公用网络。

## 权限与 TUN

日常使用系统代理不需要额外权限。TUN 模式需要系统授权，从 v0.9.7 的更新日志看，Windows 上这部分由一个 Helper 服务负责。这个版本有几处相关的修复：

- 从旧版本升级后，残留的旧 Helper 服务会导致 TUN 授权失败，已修复；
- 安装了 Helper 服务后，局域网设备无法访问代理端口的问题，已修复；
- 开启了 Teredo 的 Windows 上，连接每 30 秒全部断开的问题，已修复。

如果你从较早的版本升级，并且遇到过 TUN 无法开启的情况，可以先升级到当前版本再试。系统代理与 TUN 的区别和选择方法，见 [TUN 与系统代理的区别](/guides/system-proxy-and-tun/)。

## 更新

v0.9.5 的更新日志提到，自动检查更新和更新通道的设置在「关于」页面，可以选择正式版或预发布版。一般用户选正式版即可。手动更新时，从上游发布页下载新版本的安装程序，同样先核对哈希再安装。

## 常见问题

**双击安装程序没有反应。**先确认下载的架构与电脑一致：在 x64 电脑上运行 ARM64 的安装包是无法安装的。再确认文件下载完整，哈希是否一致。

**安装后启动失败。**看客户端给出的失败原因。同时检查是否有另一个代理客户端占用了端口，或者电脑上同时装了安装版和便携版。

**开启系统代理后浏览器仍然直连。**到「设置 → 网络和 Internet → 代理」看代理服务器是否已经打开；再检查浏览器有没有安装会覆盖系统设置的代理扩展。

**TUN 开不起来。**留意系统的授权弹窗是否被取消或被安全软件拦截；确认没有其他 VPN 同时运行。客户端会显示授权失败的状态。

**退出后其他程序上不了网。**多半是系统代理没有还原。到「设置 → 网络和 Internet → 代理」关闭代理服务器即可。以后退出之前，先在客户端里关掉系统代理。

安装完成之后的下一步，是按 [新手入门路径](/guides/getting-started/) 导入配置并做第一次连接验证。其他平台的安装包见 [客户端下载总览](/download/)。
