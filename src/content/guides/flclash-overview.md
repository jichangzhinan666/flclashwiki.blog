---
title: FlClash 工作原理详解：Clash.Meta、Mihomo 与 Concord 为什么不能混为一谈
seoTitle: FlClash 内核解析｜与 Clash.Meta、Mihomo、Concord 的关系 - FlClashWiki
description: 解释 FlClash 客户端与代理内核如何分工，梳理内核从 Mihomo（Clash.Meta）到 Concord 的变化、v0.9.6 起不再支持的配置项，以及如何验证一份旧配置是否仍然可用。
h1: FlClash 工作原理详解：Clash.Meta、Mihomo 与 Concord 为什么不能混为一谈
category: 技术百科
keywords:
  - FlClash 内核
  - FlClash 工作原理
  - FlClash Mihomo
  - FlClash Concord
  - Clash.Meta
publishedAt: 2026-12-29
updatedAt: 2026-12-30
readingMinutes: 8
order: 10
featured: true
summary: FlClash 是客户端，Mihomo 和 Concord 是它在不同时期使用的内核。分清这层关系，才能判断一篇教程、一份配置对你安装的版本是否还适用。
appliesTo: FlClash v0.9.7（涉及 v0.9.6 之前的部分已单独注明）
systems: Windows / macOS / Android / Linux
sources:
  - label: concord-net/FlClash README
    url: https://github.com/concord-net/FlClash
    note: 「基于 Concord 内核的多平台代理客户端」及功能列表，2026-12-30 核对
  - label: 上游 CHANGELOG
    url: https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md
    note: v0.9.6 内核切换、不再支持的配置项，v0.9.7 配置校验变化，2026-12-30 核对
  - label: Mihomo 文档（MetaCubeX Wiki）
    url: https://wiki.metacubex.one/
    note: 仅作为 Clash 生态配置概念的背景参考，不代表 FlClash 当前版本的行为
faqs:
  - q: FlClash 和 Clash、Mihomo 是一回事吗？
    a: 不是。Clash 是早期的内核项目，也是一类配置写法的统称；Mihomo（原 Clash.Meta）是内核项目；FlClash 是图形界面客户端。FlClash 旧版本使用 Mihomo 内核，上游更新日志记录 v0.9.6 起改用 Concord。
  - q: 我的版本用的是哪个内核？
    a: 看版本号。按上游更新日志，v0.9.6（2026-12-15）及之后的版本使用 Concord，更早的版本使用 mihomo。版本号可以在客户端的关于页面或安装包文件名中看到。
  - q: 换成 Concord 之后，以前的配置还能用吗？
    a: 不能一概而论。发布说明列出了不再支持的项目：relay 代理组、部分 Shadowsocks 加密方式、smart 组的 LightGBM 选项，这些条目会被跳过并给出警告。其他内容是否正常，要在你的版本上实际导入后确认。
  - q: Mihomo 的文档还有参考价值吗？
    a: 作为理解代理组、规则、DNS 等概念的背景资料仍然有用，但它描述的是 Mihomo 内核的行为。涉及 FlClash 当前版本支持哪些字段、报错是什么意思时，应以上游的发布说明和你实际看到的提示为准。
related:
  - subscription
  - rules-and-modes
  - system-proxy-and-tun
  - connection-troubleshooting
---

搜索 FlClash 的资料时，经常会在同一篇文章里看到 Clash、Clash.Meta、Mihomo、Concord 这几个名字，有的说 FlClash「基于 Mihomo」，有的说「基于 Concord」。两种说法都有出处，只是对应不同的时期。这篇文章把客户端和内核的关系讲清楚，再说明这个变化对你手里的配置意味着什么。

## 客户端与内核：两层各做什么

打开 FlClash 时你看到的界面，和真正处理网络连接的程序，是两个部分。

**客户端**是 FlClash 本身。它负责导入和保存配置、展示代理组和节点、让你切换出站模式、显示请求和日志，以及向操作系统申请系统代理或 TUN 所需的权限。

**内核**是被客户端调用的程序。它负责解析配置文件、按规则判断每一条连接该直连还是走代理、与节点建立连接并转发数据、处理 DNS 查询。

可以把它们的关系理解成「操作台」和「发动机」：你在操作台上做的每一个选择，最终都由发动机执行。所以同一个客户端换了内核之后，界面看上去差别不大，但它能读懂哪些配置、支持哪些协议、出错时怎么提示，都可能不一样。

## 一条请求在内核里经过了什么

以规则模式下访问一个网站为例：

1. 应用发出的请求通过系统代理或 TUN 进入客户端，交到内核手里。
2. 内核拿到目标域名或 IP，按配置里规则的书写顺序从上往下比对，命中第一条就停止。
3. 规则给出的结果要么是直连，要么是某个代理组。
4. 如果是代理组，再由它按自身的策略（手动选择、自动测速等）给出一个具体节点。
5. 内核通过这个节点建立连接，把数据送到目标服务，再把响应带回来。

客户端里的请求页面展示的就是这个过程的结果：一条连接命中了哪条规则、从哪个出口出去、成功还是失败。排查问题时，这些信息比「感觉连不上」可靠得多。

## 历史与当前：Clash、Mihomo、Concord 各指什么

**Clash** 最早是一个规则代理内核项目。随着周边工具越来越多，这个名字也逐渐成为一类配置写法和软件生态的统称。名字里带 Clash 的客户端有很多，它们并不是同一个程序。

**Mihomo** 原名 Clash.Meta，是 Clash 生态里的内核项目，由 MetaCubeX 社区维护。许多 Clash 类配置教程里的字段说明都出自它的文档。

**Concord** 是上游 README 当前标明的 FlClash 内核。README 第一句对 FlClash 的描述就是「基于 Concord 内核的多平台代理客户端」，功能列表里写的也是「Concord 内核：规则分流、代理组、延迟测试、系统代理与 TUN 模式」。

三者与 FlClash 的关系可以这样概括：

| 名称 | 类型 | 与 FlClash 的关系 |
| --- | --- | --- |
| Clash | 早期内核项目与生态统称 | 名称和配置写法的来源 |
| Mihomo（Clash.Meta） | 内核项目 | FlClash 旧版本使用的内核 |
| Concord | 内核 | 上游当前标明的内核，v0.9.6 起使用 |

FlClash 这个名字里的「Clash」反映的是它的出身，不代表它现在仍然运行 Clash 或 Mihomo 内核，更不代表任何带 Clash 字样的配置和协议都一定兼容。

## 版本变化：v0.9.6 发生了什么

根据上游 CHANGELOG，可以确认以下几点：

- **v0.9.6 之前**：更新日志里有「把内核更新到 mihomo v1.19.33」「更新到 mihomo v1.19.34」这样的条目，说明当时使用并跟随升级的是 mihomo 内核。
- **v0.9.6（2026-12-15）**：发布说明写明「FlClash 现在运行在 Concord 内核上」，并在「破坏性变更」中写明原来的 Go 内核已经移除。
- **v0.9.7（2026-12-21）**：继续在 Concord 上修复和调整，例如配置由内核统一构建、执行覆写脚本并校验。

v0.9.6 的破坏性变更直接关系到旧配置，值得逐条看：

1. 使用 **relay 代理组**的配置：发布说明建议改用 `dialer-proxy`。
2. 使用只有 sing-shadowsocks2 才提供的 **Shadowsocks 加密方式**的节点。
3. **smart 组**里的 LightGBM 选项。

对这三类内容，发布说明的说法是：配置仍会加载，但会给出警告，相关条目被跳过。另外，外部面板不能再通过 `/restart` 和 `/upgrade` 接口重启或升级内核。

这也是「不能混为一谈」的原因：一篇针对 Mihomo 时期写的教程，如果用到了上面这些项目，在新版本上的结果就会和教程描述的不同。

需要说明的是，本文只转述上游文档里写明的内容。Concord 的内部实现方式、与 Mihomo 在性能上的差别，上游文档没有给出可以引用的结论，本站也没有做过对比测试，所以这里不做评价。

## 怎么验证一份旧配置是否仍然可用

与其猜测兼容性，不如在自己的版本上直接验证。可以按下面的顺序做：

1. **先确认版本。**在客户端的关于页面查看版本号，判断属于 v0.9.6 之前还是之后。
2. **留好退路。**导入新配置或升级之前，先用客户端的备份功能（WebDAV 或本地文件）保存当前可用的状态。
3. **导入并看提示。**v0.9.7 起，读取配置时会一次列出所有类型写错的键；规则或出口引用了不存在的代理时，配置会被直接拒绝，而不是悄悄回退。
4. **核对代理组和节点。**导入成功后，对照原来的配置检查有没有代理组或节点消失，特别是上面提到的 relay 组和特殊加密方式的节点。
5. **做一次真实访问。**打开请求页面，访问平时常用的网站，确认命中的规则和出口与预期一致。

有一点容易被忽略：v0.9.7 起，配置应用失败时连接会被拒绝，而不是改走直连。这意味着「配置有问题但网页还能打开」的情况变少了，问题会更早暴露出来。

如果验证不通过，先把客户端给出的报错原文记下来，再对照 [订阅导入与更新教程](/guides/subscription/) 里的错误分类处理。订阅由服务商生成的话，配置里用到了不再支持的项目，需要服务商那边调整，自己改本地文件只能临时解决，下次更新订阅又会被覆盖。

## 读教程时的三个判断

最后给出三个简单的判断方法，帮你筛掉不适用的资料：

- **看日期和版本号。**没有写明版本的教程，默认它可能已经过时。
- **看它说的是界面还是配置。**界面操作随客户端版本变，配置字段随内核变，两者要分别对照。
- **看来源。**涉及「支持什么、不支持什么」的结论，以上游的 [README](https://github.com/concord-net/FlClash) 和 [CHANGELOG](https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md) 为准。本站的 [版本记录](/changelog/) 也整理了近期版本的要点。

想继续了解配置各部分的含义，可以读 [技术百科](/wiki/) 里的术语表，或者接着看 [代理组、规则模式与分流机制](/guides/rules-and-modes/)。
