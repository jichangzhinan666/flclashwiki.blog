export const SITE = {
  name: 'FlClashWiki',
  brandSlug: 'flclashwiki',
  subtitle: 'FlClash 中文百科',
  domain: 'flclashwiki.blog',
  url: 'https://flclashwiki.blog',
  lang: 'zh-CN',
  locale: 'zh_CN',
  defaultTitle: 'FlClash 中文百科 2027 - 客户端下载、配置教程与使用指南',
  defaultDescription:
    'FlClashWiki 提供全面的 FlClash 中文资料，涵盖 Windows、Android、macOS、Linux 客户端下载与安装、订阅导入、代理规则、内核解析、机场兼容性与常见问题。',
  defaultOgImage: '/images/original/og-default.png',
  /** 首版内容的核验基准日；未在后续轮次实质修改的页面沿用这个日期。 */
  lastVerifiedDate: '2026-12-29',
  /** 最近一次对照上游 README、CHANGELOG 与 Releases 复核的日期。 */
  upstreamVerifiedDate: '2026-12-30',
  planningYear: '2027',
  repoUrl: 'https://github.com/concord-net/FlClash',
  legacyRepoUrl: 'https://github.com/chen08209/FlClash',
  upstreamSiteUrl: 'https://concord-net.github.io/FlClash/',
  releasesLatestUrl: 'https://github.com/concord-net/FlClash/releases/latest',
  upstreamChangelogUrl: 'https://github.com/concord-net/FlClash/blob/main/CHANGELOG.md',
  mihomoWikiUrl: 'https://wiki.metacubex.one/',
  editorName: 'FlClashWiki 编辑部',
  disclaimer:
    '本站为独立的中文学习与资料百科（flclashwiki.blog），非 FlClash 官方站点、非官方开发团队，亦不托管第三方安装包或代理节点服务。',
};

export const NAV_LINKS = [
  { href: '/', label: '首页' },
  { href: '/what-is-flclash/', label: 'FlClash 是什么' },
  { href: '/download/', label: '客户端下载' },
  { href: '/guides/', label: '配置教程' },
  { href: '/wiki/', label: '技术百科' },
  { href: '/troubleshooting/', label: '故障排查' },
  { href: '/subscription-risk/', label: '订阅链接风险专题' },
  { href: '/airports/', label: '机场推荐' },
];

/** 移动端抽屉与页脚使用的次级入口。 */
export const SECONDARY_LINKS = [
  { href: '/changelog/', label: '版本与更新记录' },
  { href: '/about/', label: '关于本站' },
  { href: '/compatibility/', label: '兼容性选购向导' },
  { href: '/compare/', label: '套餐横向对比' },
  { href: '/tests/', label: '测速证据与单位' },
  { href: '/methodology/', label: '资料与测评方法' },
  { href: '/disclosure/', label: '商业关联披露' },
];

export const FOOTER_GROUPS = [
  {
    title: '认识与下载',
    links: [
      { href: '/what-is-flclash/', label: 'FlClash 是什么' },
      { href: '/wiki/', label: '技术百科与术语' },
      { href: '/download/', label: '客户端下载总览' },
      { href: '/guides/windows-install/', label: 'Windows 安装指南' },
      { href: '/guides/android-guide/', label: 'Android 使用指南' },
      { href: '/guides/macos-install/', label: 'macOS 安装指南' },
      { href: '/guides/linux-install/', label: 'Linux 安装指南' },
    ],
  },
  {
    title: '配置与排查',
    links: [
      { href: '/guides/', label: '全部使用教程' },
      { href: '/guides/subscription/', label: '订阅导入与更新' },
      { href: '/guides/rules-and-modes/', label: '代理组与分流规则' },
      { href: '/guides/system-proxy-and-tun/', label: 'TUN 与系统代理' },
      { href: '/subscription-risk/', label: '订阅链接风险专题' },
      { href: '/troubleshooting/', label: '故障排查手册' },
      { href: '/guides/connection-troubleshooting/', label: '无法连接怎么办' },
    ],
  },
  {
    title: '机场与本站',
    links: [
      { href: '/airports/', label: 'FlClash 机场目录' },
      { href: '/guides/airport-selection/', label: '机场订阅怎么选' },
      { href: '/compatibility/', label: '兼容性选购向导' },
      { href: '/disclosure/', label: '商业关联披露' },
      { href: '/methodology/', label: '资料与测评方法' },
      { href: '/changelog/', label: '版本与更新记录' },
      { href: '/about/', label: '关于本站' },
    ],
  },
];

/**
 * 静态页面的实质更新日期（用于 sitemap lastmod 与 JSON-LD dateModified）。
 * 只有内容确实改动过的页面才在这里登记新日期；未登记的页面沿用 SITE.lastVerifiedDate。
 */
export const PAGE_UPDATED: Record<string, string> = {
  '/': '2026-12-30',
  '/what-is-flclash/': '2026-12-30',
  '/download/': '2026-12-30',
  '/guides/': '2026-12-30',
  '/wiki/': '2026-12-30',
  '/troubleshooting/': '2026-12-30',
  '/subscription-risk/': '2026-12-30',
  '/airports/': '2026-12-30',
  '/changelog/': '2026-12-30',
  '/about/': '2026-12-30',
};

export function pageUpdated(path: string): string {
  return PAGE_UPDATED[path] ?? SITE.lastVerifiedDate;
}

export function absoluteUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return new URL(clean, SITE.url).toString();
}

/** 全站共用的发布者信息：本站自身，不冒充上游项目开发者。 */
export function publisherLd() {
  return {
    '@type': 'Organization',
    name: SITE.name,
    alternateName: SITE.subtitle,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/favicon.svg'),
  };
}
