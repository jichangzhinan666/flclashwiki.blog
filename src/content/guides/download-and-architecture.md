---
title: FlClash 下载怎么选？不同系统与 CPU 架构的认识
seoTitle: FlClash 下载怎么选？Windows、macOS、Android、Linux 架构指南 - FlClashWiki
description: 详细解释 amd64 (x64)、arm64 与 armv7 的区别，梳理 concord-net/FlClash v0.9.7 各平台官方安装包格式、校验方式及无官方 iOS 构建的事实。
h1: FlClash 下载怎么选？不同系统与 CPU 架构的认识
category: 下载与平台
keywords:
  - FlClash下载
  - FlClash最新版
  - FlClash安卓版
  - FlClash Windows
  - FlClash Mac
  - FlClash Linux
publishedAt: 2026-12-29
updatedAt: 2026-12-30
appliesTo: FlClash v0.9.7
systems: Windows / macOS / Android / Linux
readingMinutes: 6
order: 2
featured: true
summary: 面对一排 .exe、.zip、.dmg、.apk、.deb 和 .rpm，其实只需搞清「操作系统 + CPU 架构 + 打包格式」三个问题，就能一次选对官方安装包。
sources:
  - label: concord-net/FlClash v0.9.7 Releases
    url: https://github.com/concord-net/FlClash/releases/tag/v0.9.7
    note: 2026-12-30 核对，含 16 个平台安装包与 SHA256SUMS
  - label: concord-net/FlClash README
    url: https://github.com/concord-net/FlClash#download
    note: 含 Homebrew、F-Droid 与 macOS 首次打开说明
faqs:
  - q: amd64 是不是只能用在 AMD 芯片的电脑上？
    a: 不是。amd64 是 64 位 x86 架构（x86_64 / x64）的通用行业名称，无论是 Intel 处理器还是 AMD 处理器，只要是常规桌面电脑，都应下载 amd64 版本。
  - q: 安装包下载完了怎么确认没有被篡改？
    a: 可以同时下载同版本的 FlClash-0.9.7-SHA256SUMS 文件，用系统自带的 sha256sum（Linux/macOS）或 Get-FileHash（Windows PowerShell）比对本地文件的 SHA-256 哈希值。
  - q: 为什么 FlClash 官方没有 iOS 安装包？
    a: 2026-12-30 核对上游 README 与 v0.9.7 发布页，平台列表和安装包里都没有 iOS。若看到声称「FlClash iOS 版」的下载入口，请先确认它是不是把其他软件贴上了 FlClash 的名字。
related:
  - windows-install
  - android-guide
  - macos-install
  - linux-install
  - getting-started
---

打开 GitHub Releases 页面看到十几二十个文件名时，很多新手会犹豫该点哪一个。其实命名规律非常固定：`FlClash-{版本号}-{系统}-{架构}.{格式}`。下面逐一拆解，帮你一次性选对。

## 先认识三个最常见的 CPU 架构名

- **`amd64`（又称 `x64` / `x86_64`）**：绝大多数 Intel / AMD 芯片的 Windows 台式机、笔记本、旧款 Intel Mac、以及主流 Linux 桌面电脑。**注意：名字里带 amd 不代表只能用在 AMD 芯片上。**
- **`arm64`（又称 `aarch64` / `arm64-v8a`）**：近几年的绝大多数 Android 手机与平板、Apple Silicon（M1/M2/M3/M4 系列）Mac、Windows on ARM 骁龙笔记本，以及树莓派等 ARM64 Linux 设备。
- **`armv7`（又称 `armeabi-v7a`）**：仅用于少数较老的 32 位 Android 设备。

## 各平台官方包怎么选（基于 v0.9.7 核验记录）

### Windows（Windows 10 及以上）

- **怎么查架构**：打开「设置 → 系统 → 系统信息」，看「系统类型」是「基于 x64 的处理器」还是「基于 ARM 的处理器」。
- **安装包（`-setup.exe`）vs 便携版（`-portable.zip`）**：
  - 安装版适合日常长期使用，自动创建快捷方式与卸载入口。
  - 便携版解压就能运行，适合希望把程序目录独立存放的用户。
- 大多数 Windows 用户选择 `FlClash-0.9.7-windows-amd64-setup.exe`。完整步骤见 [Windows 安装指南](/guides/windows-install/)。

### macOS（macOS 12 及以上）

- **怎么查架构**：点击左上角苹果菜单「关于本机」，查看「芯片」为 Apple M 系列（选 `arm64.dmg`）还是 Intel 处理器（选 `amd64.dmg`）。
- **Homebrew 渠道**：上游 README 提供了 Homebrew 安装方式：
  ```bash
  brew tap chen08209/tap
  brew install --cask flclash
  ```
- **首次打开提醒**：上游 README 写明应用未经 Apple 公证，macOS 第一次会拒绝打开。确认文件来自上游仓库并核对哈希后，可以在「系统设置 > 隐私与安全性」里点「仍要打开」，或按 README 的说明在终端执行：
  ```bash
  xattr -dr com.apple.quarantine /Applications/FlClash*.app
  ```
- 完整步骤见 [macOS 安装指南](/guides/macos-install/)。

### Android（手机、平板与 Android TV）

- **首选**：`FlClash-0.9.7-android-arm64.apk` 适用于绝大多数现代安卓手机。
- **备用**：老款 32 位机型选 `armv7.apk`；电脑上的 x86_64 模拟器选 `amd64.apk`。
- **F-Droid 渠道**：上游 README 提供了维护者的 F-Droid 仓库地址，适合希望集中管理开源应用更新的用户。
- 安装与授权步骤见 [Android 使用指南](/guides/android-guide/)。

### Linux（桌面发行版）

- **Debian / Ubuntu / Linux Mint**：推荐 `.deb` 包。
- **Fedora / RHEL / openSUSE**：推荐 `.rpm` 包。
- **跨发行版便携运行**：推荐 `AppImage`（赋予可执行权限后运行）。
- 注意根据机器 CPU 选择 `amd64` 或 `arm64`。上游 README 说明 GNOME 需要安装 AppIndicator and KStatusNotifierItem Support 扩展才能显示托盘图标。安装命令见 [Linux 安装说明](/guides/linux-install/)。

### iOS / iPadOS（明确说明：无官方构建）

2026 年 12 月 30 日核对 `concord-net/FlClash` 的 README 与发布页，**平台列表和安装包里都没有 iOS**。某些第三方网站把标着 FlClash 的下载按钮指向了其他客户端软件，这种混用既误导用户，也存在安全隐患。

## 下载后做一次 10 秒钟的完整性校验

从 GitHub 下载安装包后，可以在 Windows PowerShell 中运行：

```powershell
Get-FileHash .\FlClash-0.9.7-windows-amd64-setup.exe -Algorithm SHA256
```

把输出的字符串与发布页里的 `FlClash-0.9.7-SHA256SUMS` 对应行比对，完全一致即可放心安装。更多各平台直链请前往本站 [客户端下载指南](/download/)。
