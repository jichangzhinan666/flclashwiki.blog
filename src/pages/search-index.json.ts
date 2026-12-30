import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import brandsData from '../data/normalized/brands.json';
import glossaryData from '../data/normalized/glossary.json';
import faqData from '../data/normalized/faq.json';
import platformsData from '../data/normalized/platforms.json';
import type { Brand } from '../lib/types';

export const GET: APIRoute = async () => {
  const guides = await getCollection('guides');
  const brands = brandsData as Brand[];

  const items = [
    { type: '页面', title: '首页 — FlClash 中文百科', description: 'FlClash 是什么、能做什么、怎么下载和配置，以及常见问题。', url: '/', keywords: 'FlClash FlClashWiki 首页 中文百科' },
    { type: '页面', title: 'FlClash 是什么', description: '客户端、内核、订阅与节点各自负责什么，适合谁用，使用前的安全注意事项。', url: '/what-is-flclash/', keywords: 'FlClash是什么 有什么用 功能 原理 Mihomo Concord' },
    { type: '页面', title: 'FlClash 技术百科', description: '术语表、客户端与内核的关系、配置文件的基本结构。', url: '/wiki/', keywords: '百科 术语 内核 配置 Concord Mihomo Clash' },
    { type: '专题', title: '订阅链接风险专题', description: 'FlClash 订阅链接的隐私、钓鱼、配置与节点风险，可信来源的辨别方法，以及泄露后的处理。', url: '/subscription-risk/', keywords: '订阅链接 风险 安全 泄露 钓鱼 免费订阅 订阅格式 Clash订阅 token' },
    { type: '页面', title: 'FlClash 机场推荐', description: '按订阅兼容、折算月价与核验状态整理的机场目录。', url: '/airports/', keywords: 'FlClash机场 FlClash机场推荐 订阅' },
    { type: '页面', title: '客户端下载总览', description: `各平台安装包、架构选择与哈希校验，最近核实版本 ${platformsData.latestTag}（上游没有 iOS 版）。`, url: '/download/', keywords: 'FlClash下载 客户端 Windows macOS Android Linux iOS GitHub 版本' },
    { type: '页面', title: '兼容性查询与选购向导', description: '按系统、预算、流量与协议筛选匹配项与协议适配参考。', url: '/compatibility/', keywords: '兼容性 协议 选购向导' },
    { type: '页面', title: '套餐横向对比器', description: '2–4 家品牌价格、流量、设备与证据并排比较。', url: '/compare/', keywords: '价格 对比 套餐' },
    { type: '页面', title: '测速证据与单位', description: '测速记录、Mbps 与 MB/s 换算与脱敏说明。', url: '/tests/', keywords: '测速 Mbps MB/s 证据' },
    { type: '页面', title: '常见故障及排查指南', description: '按症状查找排查文章，并附客户端、配置、网络、服务端四层自查清单。', url: '/troubleshooting/', keywords: '无法连接 连不上 超时 订阅失败 导入失败 排查' },
    { type: '页面', title: '资料与测评方法', description: '六级核验状态、折算月价公式与 GB/GiB 口径。', url: '/methodology/', keywords: '方法论 口径 核验' },
    { type: '页面', title: '关于本站', description: '独立非官方身份、编辑原则、资料来源与勘误方式。', url: '/about/', keywords: '关于 独立 声明 来源 编辑' },
    { type: '页面', title: '商业关联披露', description: '推广返佣、赞助与自营关联透明说明。', url: '/disclosure/', keywords: '披露 推广 返佣' },
    { type: '页面', title: 'FlClash 版本记录与更新日志', description: 'FlClash 近期版本的变化摘要，以及本站的更新与勘误。', url: '/changelog/', keywords: '版本 更新 记录 勘误 v0.9.7 v0.9.6' },
    ...guides.map((g) => ({
      type: `教程 · ${g.data.category}`,
      title: g.data.title,
      description: g.data.summary,
      url: `/guides/${g.id}/`,
      keywords: g.data.keywords.join(' '),
    })),
    ...platformsData.platforms.map((p) => ({
      type: '平台下载',
      title: `FlClash ${p.name} 下载与说明`,
      description: p.summary,
      url: p.guideSlug ? `/guides/${p.guideSlug}/` : '/download/',
      keywords: `${p.name} ${p.shortName} 下载 安装`,
    })),
    ...glossaryData.map((t) => ({
      type: '术语',
      title: `${t.term}${t.en ? ` (${t.en})` : ''}`,
      description: t.summary,
      url: `/wiki/#term-${t.id}`,
      keywords: `${t.term} ${t.en || ''} ${t.category}`,
    })),
    ...faqData.map((f) => ({
      type: 'FAQ',
      title: f.question,
      description: f.answer,
      url: f.relatedUrl || '/troubleshooting/',
      keywords: f.topic,
    })),
    ...brands.map((b) => ({
      type: '机场品牌',
      title: b.name,
      description: b.tagline,
      url: `/airports/${b.slug}/`,
      keywords: `${b.name} ${b.protocols.join(' ')} ${b.subscriptionType}`,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
