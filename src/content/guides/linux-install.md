---
title: FlClash Linux 安装与常见问题：DEB、RPM、AppImage 与托盘图标
seoTitle: FlClash Linux 安装与常见问题｜DEB、RPM、AppImage - FlClashWiki
description: FlClash Linux 版安装说明：按发行版选择 DEB、RPM 或 AppImage，按架构选择 x64 或 ARM64，安装命令、GNOME 托盘图标扩展、TUN auto-redirect 与无人值守环境的设置。
h1: FlClash Linux 安装与常见问题：DEB、RPM、AppImage 与托盘图标
category: 下载与平台
keywords:
  - FlClash Linux
  - FlClash Ubuntu
  - FlClash AppImage
  - FlClash deb
publishedAt: 2026-12-30
updatedAt: 2026-12-30
readingMinutes: 5
order: 6
featured: false
summary: Linux 上先按发行版选打包格式，再按 CPU 选架构。安装之后最常遇到的两个问题是 GNOME 下看不到托盘图标，以及 TUN 的权限。
appliesTo: FlClash v0.9.7
systems: 桌面 Linux 发行版（x64 / ARM64）
sources:
  - label: concord-net/FlClash README
    url: https://github.com/concord-net/FlClash
    note: 三种打包格式、x64 与 ARM64、托盘图标说明、无人值守环境变量，2026-12-30 核对
  - label: FlClash v0.9.7 发布页
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: Linux 安装包文件名与 SHA256SUMS，2026-12-30 核对
  - label: 上游 CHANGELOG
    url: https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md
    note: v0.9.7 桌面 Linux 的 TUN auto-redirect、KDE Plasma 图标与固定到面板相关条目
faqs:
  - q: DEB、RPM 和 AppImage 应该选哪个？
    a: Debian、Ubuntu 及其衍生版选 DEB；Fedora、RHEL、openSUSE 等选 RPM；不想安装到系统，或发行版不属于这两类，选 AppImage。
  - q: GNOME 下为什么看不到托盘图标？
    a: 上游 README 说明托盘图标是 StatusNotifierItem，GNOME 需要安装 AppIndicator and KStatusNotifierItem Support 扩展才能显示。
  - q: 可以在没有图形界面的服务器上运行吗？
    a: FlClash 是图形界面客户端，面向桌面环境。README 只针对容器等无人点击的环境给出了一个接受免责声明的环境变量，没有说明无界面运行的方式。
related:
  - download-and-architecture
  - getting-started
  - subscription
  - system-proxy-and-tun
---

Linux 版提供三种打包格式和两种架构，一共六个文件。选对之后，安装只需要一条命令。这篇说明给出选择方法、安装命令，以及 Linux 上特有的几个问题。

## 选择架构

先确认 CPU 架构：

```bash
uname -m
```

输出 `x86_64` 选文件名带 `amd64` 的，输出 `aarch64` 选带 `arm64` 的。上游 README 把这两种分别称为 x64 与 ARM64。

## 选择打包格式

| 格式 | 适用发行版 | 文件名示例（x64，v0.9.7） |
| --- | --- | --- |
| DEB | Debian、Ubuntu、Linux Mint 等 | `FlClash-0.9.7-linux-amd64.deb` |
| RPM | Fedora、RHEL、openSUSE 等 | `FlClash-0.9.7-linux-amd64.rpm` |
| AppImage | 不想安装到系统，或其他发行版 | `FlClash-0.9.7-linux-amd64.AppImage` |

三种格式里的程序是一样的，区别只在安装和卸载的方式。

## 下载与校验

从 [上游 Releases 页面](https://github.com/concord-net/FlClash/releases/latest) 下载。本站不托管安装包。下载后核对哈希：

```bash
sha256sum FlClash-0.9.7-linux-amd64.deb
```

把输出与发布页 `FlClash-0.9.7-SHA256SUMS` 里对应的那一行比较，一致再安装。

## 安装命令

下面的命令是各发行版安装本地软件包的通用做法，文件名请换成你实际下载的那一个。

**DEB（Debian / Ubuntu）：**

```bash
sudo apt install ./FlClash-0.9.7-linux-amd64.deb
```

**RPM（Fedora 等）：**

```bash
sudo dnf install ./FlClash-0.9.7-linux-amd64.rpm
```

**AppImage：**

```bash
chmod +x FlClash-0.9.7-linux-amd64.AppImage
./FlClash-0.9.7-linux-amd64.AppImage
```

AppImage 建议放在一个固定的目录里再运行，之后移动位置可能导致桌面快捷方式失效。

第一次启动时，README 说明需要先接受免责声明，内核才会启动。此时没有配置和节点是正常的，接下来按 [订阅导入与更新教程](/guides/subscription/) 导入。

## 托盘图标

README 对托盘图标的说明是：它是一个 StatusNotifierItem，KDE Plasma、XFCE 和多数面板可以直接显示；**GNOME 需要安装 AppIndicator and KStatusNotifierItem Support 扩展。**

所以在 GNOME 上装好之后看不到托盘图标，不是安装出了问题，装上这个扩展并启用即可。

v0.9.7 的更新日志里还有两条与桌面环境有关：应用图标可以在 Wayland 下的 KDE Plasma 概览中显示；如果之前把 FlClash 固定在面板或收藏夹里，升级到这个版本后需要重新固定一次。

## TUN 与权限

只使用系统代理时不需要额外权限。需要注意的是，Linux 上并非所有程序都读取桌面环境的代理设置，命令行工具通常要另外设置代理环境变量。

开启 TUN 需要更高的权限，按客户端和系统给出的授权提示操作。v0.9.7 的更新日志提到新增了桌面 Linux 的 TUN auto-redirect 支持，并且可以按 MAC 地址跳过设备。这项功能对系统环境有要求，本站没有在各发行版上逐一验证，开启之前请阅读对应版本的发布说明。两种接入方式的区别见 [TUN 与系统代理的区别](/guides/system-proxy-and-tun/)。

## 无人值守的环境

README 提到一种特殊情况：FlClash 要在免责声明被接受之后才会启动内核，在容器这类没有人能点击的环境里，可以在应用的环境变量中设置：

```bash
FLCLASH_ACCEPT_DISCLAIMER=1
```

首次启动时即视为接受。普通桌面用户不需要这一步，直接在界面上确认即可。

## 常见问题

**安装时提示依赖缺失。**用上面的 `apt install ./文件` 或 `dnf install ./文件` 形式安装，包管理器会自动处理依赖；直接用 `dpkg -i` 或 `rpm -i` 则不会。

**AppImage 无法运行。**先确认已经用 `chmod +x` 加了执行权限。部分较新的发行版默认没有安装 AppImage 所需的 FUSE 组件，按发行版文档安装后再试。

**启动失败。**v0.9.7 起各平台的启动失败都会显示原因，先看提示。再检查是否有其他代理程序占用了端口。

**关闭后网络异常。**检查桌面环境的网络代理设置是否已经还原为「无」；用过 TUN 的话，重新连接一次当前网络。

**卸载。**DEB 用 `sudo apt remove`，RPM 用 `sudo dnf remove`，包名可以用包管理器查询；AppImage 直接删除文件。

安装完成后的下一步见 [新手入门路径](/guides/getting-started/)；其他平台见 [客户端下载总览](/download/)。
