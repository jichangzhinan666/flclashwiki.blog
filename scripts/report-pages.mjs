// 从 dist/ 的静态输出里读出每个页面的 title、description、H1、canonical 与正文字数，
// 用于核对元数据与内容体量。只读，不修改任何文件。
// 用法：node scripts/report-pages.mjs [--json]
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.join(process.cwd(), 'dist');
if (!fs.existsSync(DIST)) {
  console.error('[report-pages] dist/ 不存在，请先运行 npm run build');
  process.exit(1);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const pick = (html, re) => {
  const m = html.match(re);
  return m ? m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
};

function mainText(html) {
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  let body = main ? main[1] : html;
  body = body
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<aside[\s\S]*?<\/aside>/gi, '')
    .replace(/<pre[\s\S]*?<\/pre>/gi, '')
    .replace(/<[^>]+>/g, ' ');
  return body;
}

const rows = walk(DIST)
  .map((file) => {
    const rel = path.relative(DIST, file).replace(/\\/g, '/');
    const route = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : `/${rel.replace(/index\.html$/, '')}`;
    const html = fs.readFileSync(file, 'utf8');
    const text = mainText(html);
    const articleMatch = html.match(/<div class="prose"[^>]*>([\s\S]*?)<\/div>\s*(?:<div class="article-|<aside|<\/article>)/i);
    const proseText = articleMatch
      ? articleMatch[1].replace(/<pre[\s\S]*?<\/pre>/gi, '').replace(/<[^>]+>/g, ' ')
      : '';
    return {
      route,
      title: pick(html, /<title>([\s\S]*?)<\/title>/i),
      titleLen: pick(html, /<title>([\s\S]*?)<\/title>/i).length,
      descLen: pick(html, /<meta\s+name="description"\s+content="([^"]*)"/i).length,
      h1: pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i),
      canonical: pick(html, /<link\s+rel="canonical"\s+href="([^"]*)"/i),
      cjkMain: (text.match(/[\u4e00-\u9fff]/g) || []).length,
      cjkProse: (proseText.match(/[\u4e00-\u9fff]/g) || []).length,
      ldTypes: [...html.matchAll(/"@type":"([A-Za-z]+)"/g)].map((m) => m[1]).filter((v, i, a) => a.indexOf(v) === i).join(','),
    };
  })
  .sort((a, b) => a.route.localeCompare(b.route));

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  for (const r of rows) {
    if (r.route.startsWith('/airports/') && r.route !== '/airports/') continue;
    console.log(`${r.route}\n  title(${r.titleLen}): ${r.title}\n  h1: ${r.h1}\n  desc=${r.descLen} 字符 · 正文汉字=${r.cjkMain}${r.cjkProse ? `（文章主体 ${r.cjkProse}）` : ''} · JSON-LD=${r.ldTypes}`);
  }
}
