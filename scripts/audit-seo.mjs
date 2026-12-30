import fs from 'node:fs';
import path from 'node:path';

const DIST = path.join(process.cwd(), 'dist');
const SITE_URL = 'https://flclashwiki.blog';

function walkHtml(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, results);
    else if (entry.name.endsWith('.html')) results.push(full);
  }
  return results;
}

function getTagContent(html, regex) {
  const m = html.match(regex);
  return m ? m[1].trim() : null;
}

function htmlNoScriptsEarly(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, '');
}

function audit() {
  const errors = [];
  const warnings = [];
  if (!fs.existsSync(DIST)) {
    console.error('[audit-seo] dist/ 不存在，请先运行 npm run build');
    process.exit(1);
  }

  const htmlFiles = walkHtml(DIST);
  const titles = new Map();
  const descs = new Map();
  const indexableUrls = new Set();
  const allBuiltPaths = new Set();

  for (const file of htmlFiles) {
    const rel = path.relative(DIST, file).replace(/\\/g, '/');
    const is404 = rel === '404.html';
    const routePath = is404 ? '/404.html' : rel === 'index.html' ? '/' : `/${rel.replace(/index\.html$/, '')}`;
    allBuiltPaths.add(routePath);
    const html = fs.readFileSync(file, 'utf8');

    if (!/<html[^>]*lang="zh-CN"/i.test(html)) {
      errors.push(`${routePath}: 缺少 lang="zh-CN"`);
    }
    const title = getTagContent(html, /<title>([\s\S]*?)<\/title>/i);
    const desc = getTagContent(html, /<meta\s+name="description"\s+content="([^"]*)"/i);
    const canonical = getTagContent(html, /<link\s+rel="canonical"\s+href="([^"]*)"/i);
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;

    if (!title) errors.push(`${routePath}: 缺少 <title>`);
    if (!desc) errors.push(`${routePath}: 缺少 meta description`);
    if (!canonical) errors.push(`${routePath}: 缺少 canonical`);
    if (h1Count !== 1) errors.push(`${routePath}: <h1> 数量异常（当前 ${h1Count}，要求 1）`);

    if (/FlClash\s*官方官网|唯一正版下载|官方授权/i.test(html)) {
      const stripped = html
        .replace(/不使用「FlClash 官方官网」「唯一正版下载」/g, '')
        .replace(/不使用「FlClash 官方官网」|不使用「唯一正版下载」|非 FlClash 官方站点|不是 FlClash 官方站点|声称「FlClash iOS 正版」|声称提供「FlClash iOS 正版」/g, '');
      if (/FlClash\s*官方官网|唯一正版下载/i.test(stripped)) {
        errors.push(`${routePath}: 检测到疑似无权官方身份声明`);
      }
    }

    const isNoindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);

    if (!is404) {
      const expectedCanonical = `${SITE_URL}${routePath}`;
      if (canonical !== expectedCanonical) {
        errors.push(`${routePath}: canonical 不匹配（实际 ${canonical}，期望 ${expectedCanonical}）`);
      }
      if (titles.has(title)) errors.push(`${routePath}: 重复 title「${title}」（同 ${titles.get(title)}）`);
      titles.set(title, routePath);
      if (descs.has(desc)) warnings.push(`${routePath}: 重复 description（同 ${descs.get(desc)}）`);
      descs.set(desc, routePath);
      // noindex 页面不应进入 sitemap
      if (!isNoindex) indexableUrls.add(expectedCanonical);

      if (desc && (desc.length < 40 || desc.length > 170)) {
        warnings.push(`${routePath}: description 长度 ${desc.length}（建议 40–170 字符）`);
      }

      // Open Graph 基本字段
      for (const prop of ['og:title', 'og:description', 'og:url', 'og:type', 'og:image']) {
        const re = new RegExp(`<meta\\s+property="${prop}"\\s+content="([^"]+)"`, 'i');
        const value = getTagContent(html, re);
        if (!value) errors.push(`${routePath}: 缺少 ${prop}`);
        if (prop === 'og:url' && value && value !== expectedCanonical) {
          errors.push(`${routePath}: og:url 与 canonical 不一致（${value}）`);
        }
      }

      // Verify JSON-LD parses cleanly
      const ldMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
      if (ldMatches.length === 0) {
        warnings.push(`${routePath}: 未包含 JSON-LD 结构化数据`);
      }
      const visibleText = html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, '')
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
      for (const m of ldMatches) {
        let parsed;
        try {
          parsed = JSON.parse(m[1]);
        } catch (e) {
          errors.push(`${routePath}: JSON-LD 解析失败：${e.message}`);
          continue;
        }
        // FAQPage 的每个问题都必须是页面上真实可见的问答
        if (parsed['@type'] === 'FAQPage') {
          for (const q of parsed.mainEntity || []) {
            if (!visibleText.includes(q.name)) {
              errors.push(`${routePath}: FAQPage 问题未出现在页面可见内容中：「${q.name}」`);
            }
            const answer = q.acceptedAnswer && q.acceptedAnswer.text;
            if (answer && !visibleText.includes(answer)) {
              errors.push(`${routePath}: FAQPage 答案与页面可见内容不一致：「${q.name}」`);
            }
          }
        }
        // 结构化数据中不应出现评分、评论或价格类标记
        if (/"(aggregateRating|review|offers)"\s*:/.test(m[1])) {
          errors.push(`${routePath}: JSON-LD 含有评分/评论/价格类标记，请确认有真实依据`);
        }
      }

      // 新窗口外链必须带 noopener
      const blankLinks = [...htmlNoScriptsEarly(html).matchAll(/<a\s[^>]*target="_blank"[^>]*>/gi)];
      for (const b of blankLinks) {
        if (!/rel="[^"]*noopener/i.test(b[0])) {
          errors.push(`${routePath}: target="_blank" 链接缺少 rel="noopener"：${b[0].slice(0, 120)}`);
        }
      }
    }

    // Check internal href targets exist (strip inline <script> blocks to avoid JS template concatenation strings)
    const htmlNoScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');
    const hrefMatches = [...htmlNoScripts.matchAll(/href="(\/[^"#?]*)"/gi)];
    for (const m of hrefMatches) {
      const target = m[1];
      if (target === '/sitemap.xml' || target === '/favicon.svg' || target === '/search-index.json') continue;
      if (target.startsWith('/_astro/') || target.startsWith('/images/')) {
        const assetPath = path.join(DIST, target.slice(1));
        if (!fs.existsSync(assetPath)) errors.push(`${routePath}: 缺失静态资源引用 ${target}`);
        continue;
      }
      const norm = target.endsWith('/') ? target : `${target}/`;
      const targetFile = path.join(DIST, norm.slice(1), 'index.html');
      if (!fs.existsSync(targetFile) && !fs.existsSync(path.join(DIST, target.slice(1)))) {
        errors.push(`${routePath}: 失效站内链接 ${target}`);
      }
    }
  }

  // Check OG image exists
  if (!fs.existsSync(path.join(DIST, 'images', 'original', 'og-default.png'))) {
    errors.push('缺失默认 OG 分享图 dist/images/original/og-default.png');
  }

  // Check robots.txt
  const robotsPath = path.join(DIST, 'robots.txt');
  if (!fs.existsSync(robotsPath)) {
    errors.push('缺失 dist/robots.txt');
  } else {
    const robots = fs.readFileSync(robotsPath, 'utf8');
    if (!robots.includes(`${SITE_URL}/sitemap.xml`)) {
      errors.push('robots.txt 未正确引用 Sitemap URL');
    }
  }

  // Check sitemap.xml matches indexable routes
  const sitemapPath = path.join(DIST, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    errors.push('缺失 dist/sitemap.xml');
  } else {
    const xml = fs.readFileSync(sitemapPath, 'utf8');
    const locs = new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]));
    for (const m of xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1])) errors.push(`sitemap.xml lastmod 格式异常：${m[1]}`);
    }
    for (const u of indexableUrls) {
      if (!locs.has(u)) errors.push(`sitemap.xml 缺少可索引页面：${u}`);
    }
    for (const loc of locs) {
      if (!indexableUrls.has(loc)) errors.push(`sitemap.xml 包含未构建或不可索引 URL：${loc}`);
    }
  }

  // Check search-index.json
  const searchPath = path.join(DIST, 'search-index.json');
  if (!fs.existsSync(searchPath)) {
    errors.push('缺失 dist/search-index.json');
  } else {
    const idx = JSON.parse(fs.readFileSync(searchPath, 'utf8'));
    if (!Array.isArray(idx) || idx.length < 15) {
      errors.push(`search-index.json 条目过少：${Array.isArray(idx) ? idx.length : 'invalid'}`);
    }
  }

  if (warnings.length) {
    console.warn('[audit-seo] 警告：\n' + warnings.map((w) => `  - ${w}`).join('\n'));
  }
  if (errors.length) {
    console.error('[audit-seo] 审计失败：\n' + errors.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }

  console.log(`[audit-seo] 全部通过！已审计 HTML=${htmlFiles.length}，可索引 canonical/sitemap URL=${indexableUrls.size}，警告=${warnings.length}`);
}

audit();
