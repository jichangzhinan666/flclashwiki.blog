---
title: FlClash macOS 下载与安装指南：芯片选择、首次打开与 Homebrew
seoTitle: FlClash macOS 下载与安装指南｜芯片选择与首次打开 - FlClashWiki
description: FlClash macOS 版安装说明：macOS 12 及以上的系统要求、Apple Silicon 与 Intel 镜像怎么选、DMG 与 Homebrew 两种安装方式、未公证应用首次打开的两种处理办法和常见问题。
h1: FlClash macOS 下载与安装指南：芯片选择、首次打开与 Homebrew
category: 下载与平台
keywords:
  - FlClash macOS
  - FlClash Mac
  - FlClash Mac 下载
  - FlClash Homebrew
publishedAt: 2026-12-30
updatedAt: 2026-12-30
readingMinutes: 5
order: 5
featured: false
summary: Mac 上安装 FlClash 有两个要点：按芯片选对 DMG，以及处理未公证应用第一次打开时被系统拦下的情况。上游 README 对后者给出了两种办法。
appliesTo: FlClash v0.9.7
systems: macOS 12 及以上（Apple Silicon / Intel）
sources:
  - label: concord-net/FlClash README
    url: https://github.com/concord-net/FlClash
    note: macOS 12 及以上、两种 DMG、Homebrew 命令、未公证说明与首次打开方法，2026-12-30 核对
  - label: FlClash v0.9.7 发布页
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: macOS 镜像文件名与 SHA256SUMS，2026-12-30 核对
  - label: 上游 CHANGELOG
    url: https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md
    note: v0.9.5 应用内更新，v0.9.7 macOS TUN 与 DNS 相关条目
faqs:
  - q: M 系列芯片的 Mac 应该下载哪个文件？
    a: 选文件名带 arm64 的 DMG。Intel 处理器的 Mac 选带 amd64 的 DMG。
  - q: 为什么第一次打开会被 macOS 拦下？
    a: 上游 README 写明应用未经 Apple 公证，macOS 第一次会拒绝打开。README 给出了两种处理办法，见正文。
  - q: 用 Homebrew 安装和下载 DMG 有什么区别？
    a: 得到的是同一个应用，区别只在安装和管理的方式。习惯用 Homebrew 管理软件的人可以用它，其他人直接用 DMG 即可。
related:
  - download-and-architecture
  - getting-started
  - subscription
  - system-proxy-and-tun
---

macOS 版的安装步骤很短，但有一处和多数 Mac 应用不同：上游 README 写明应用未经 Apple 公证，第一次打开会被系统拒绝。这篇指南说明怎么选文件、怎么安装，以及这一步该怎么处理。

## 系统要求与芯片选择

上游 README 标注的要求是 **macOS 12 及以上**，提供两种 DMG 镜像：

| 文件名（v0.9.7） | 适用机型 |
| --- | --- |
| `FlClash-0.9.7-macos-arm64.dmg` | Apple Silicon（M 系列芯片） |
| `FlClash-0.9.7-macos-amd64.dmg` | Intel 处理器 |

不确定自己的 Mac 是哪一种，点击屏幕左上角的苹果菜单，选择「关于本机」：显示「芯片」并以 Apple M 开头的是 Apple Silicon；显示「处理器」并带有 Intel 字样的是 Intel 机型。

## 方式一：下载 DMG 安装

1. 从 [上游 Releases 页面](https://github.com/concord-net/FlClash/releases/latest) 下载对应芯片的 DMG；
2. 用发布页的 SHA256SUMS 文件核对哈希（见下文）；
3. 打开 DMG，把 FlClash 拖进「应用程序」文件夹；
4. 按「首次打开」一节处理系统的拦截提示。

核对哈希的命令：

```bash
shasum -a 256 ~/Downloads/FlClash-0.9.7-macos-arm64.dmg
```

把输出与 `FlClash-0.9.7-SHA256SUMS` 里对应的那一行比较，完全一致再安装。

## 方式二：通过 Homebrew 安装

README 提供的命令如下：

```bash
brew tap chen08209/tap
brew install --cask flclash
```

这种方式适合已经在用 Homebrew 的读者。首次打开时同样可能遇到下面说的拦截。

## 首次打开

因为应用未经公证，macOS 第一次会拒绝打开。README 给出了两种办法，任选其一：

**办法一：在系统设置里放行。**尝试打开一次应用，被拦下之后，进入「系统设置 > 隐私与安全性」，在页面下方找到关于 FlClash 的提示，点击「仍要打开」。

**办法二：在终端里移除隔离属性。**

```bash
xattr -dr com.apple.quarantine /Applications/FlClash*.app
```

这两种办法做的是同一件事：告诉系统你确认要运行这个应用。因此，**先核对来源和哈希，再放行**，顺序不要反过来。只对从上游仓库下载、哈希一致的文件这样做，不要对来历不明的应用使用同样的命令。

打开之后，README 说明需要先接受免责声明，内核才会启动。此时没有任何配置和节点是正常的，接下来按 [订阅导入与更新教程](/guides/subscription/) 导入配置。

## 权限与 TUN

只使用系统代理时不需要额外权限。开启 TUN 需要系统授权，按客户端和系统给出的提示完成即可。

v0.9.7 的更新日志里有两条与 macOS 的 TUN 有关：TUN 不再把自己的 DNS 地址当作系统上游；修复了 TUN 的 DNS 设置没有在原网络接口上还原的问题。如果你在较早的版本上遇到过关闭 TUN 后域名解析异常的情况，可以升级后再试。两种接入方式的区别见 [TUN 与系统代理的区别](/guides/system-proxy-and-tun/)。

## 更新

README 说明，之后的更新可以在应用内直接安装；v0.9.5 的更新日志也记录了「在应用内安装 macOS 更新」这一项。通过 Homebrew 安装的读者也可以用 Homebrew 升级。

## 常见问题

**提示应用已损坏或无法打开。**这是未公证应用被隔离时的常见表现。先确认文件来源和哈希，再按「首次打开」的任一办法处理。

**下载的架构不对。**在 Intel 机型上无法运行 arm64 版本。按「关于本机」显示的信息重新下载。

**退出后无法上网。**多半是系统代理没有还原。进入「系统设置 > 网络」，选择当前网络的「详细信息 > 代理」，关闭已勾选的代理项。以后退出之前，先在客户端里关闭系统代理或 TUN。

**菜单栏里找不到图标。**README 提到桌面端有托盘菜单。刘海屏机型在菜单栏图标较多时，部分图标会被遮挡，可以退出几个不常用的菜单栏应用再看。

安装完成后的下一步见 [新手入门路径](/guides/getting-started/)；其他平台见 [客户端下载总览](/download/)。
