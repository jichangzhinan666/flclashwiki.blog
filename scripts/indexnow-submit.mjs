// IndexNow 提交脚本（待配置方案）。
//
// 这个脚本不会被构建流程自动调用，也不会在没有真实 key 的情况下提交任何内容。
// 使用前需要站长完成两件事：
//   1. 生成一个 IndexNow key（8–128 位的十六进制/字母数字字符串），
//      并在 public/ 下放置同名文件 <key>.txt，文件内容就是这个 key。
//   2. 把站点部署上线，确认 https://flclashwiki.blog/<key>.txt 可以公开访问。
//
// 用法：
//   预览将要提交的 URL（默认，不联网）：
//     INDEXNOW_KEY=<key> node scripts/indexnow-submit.mjs --since=2026-12-30
//   只提交指定 URL：
//     INDEXNOW_KEY=<key> node scripts/indexnow-submit.mjs --urls=https://flclashwiki.blog/,https://flclashwiki.blog/wiki/
//   真正提交（仅在部署完成之后执行）：
//     INDEXNOW_KEY=<key> node scripts/indexnow-submit.mjs --since=2026-12-30 --submit
//
// IndexNow 只是通知搜索引擎「这些 URL 有变化」，不保证收录，也不影响排名。
// 只提交新增、实质更新或已删除的页面，不要每次都提交全站。

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const HOST = 'flclashwiki.blog';
const SITE_URL = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [k, v] = arg.replace(/^--/, '').split('=');
    return [k, v === undefined ? true : v];
  })
);

function fail(message) {
  console.error(`[indexnow] ${message}`);
  process.exit(1);
}

const key = process.env.INDEXNOW_KEY;
if (!key) fail('未设置环境变量 INDEXNOW_KEY。本站尚未配置 IndexNow key，请先按脚本顶部说明生成。');
if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) fail('INDEXNOW_KEY 格式不符合要求（8–128 位字母、数字或连字符）。');

const keyFile = path.join(ROOT, 'public', `${key}.txt`);
if (!fs.existsSync(keyFile)) fail(`未找到 public/${key}.txt。key 文件必须随站点一起部署。`);
if (fs.readFileSync(keyFile, 'utf8').trim() !== key) fail(`public/${key}.txt 的内容与 INDEXNOW_KEY 不一致。`);

let urlList = [];
if (typeof args.urls === 'string') {
  urlList = args.urls.split(',').map((u) => u.trim()).filter(Boolean);
} else {
  const sitemapPath = path.join(ROOT, 'dist', 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) fail('未找到 dist/sitemap.xml，请先运行 npm run build。');
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const entries = [...xml.matchAll(/<url>\s*<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>\s*<\/url>/g)].map((m) => ({
    loc: m[1],
    lastmod: m[2],
  }));
  if (typeof args.since !== 'string') {
    fail('请用 --since=YYYY-MM-DD 指定起始日期，或用 --urls= 指定 URL。为避免误提交全站，不支持无条件提交。');
  }
  urlList = entries.filter((e) => e.lastmod >= args.since).map((e) => e.loc);
}

const invalid = urlList.filter((u) => !u.startsWith(`${SITE_URL}/`));
if (invalid.length) fail(`以下 URL 不属于 ${HOST}：\n${invalid.join('\n')}`);
if (urlList.length === 0) fail('没有符合条件的 URL。');

const payload = {
  host: HOST,
  key,
  keyLocation: `${SITE_URL}/${key}.txt`,
  urlList,
};

console.log(`[indexnow] 共 ${urlList.length} 个 URL：`);
for (const u of urlList) console.log(`  ${u}`);

if (!args.submit) {
  console.log('[indexnow] 预览模式，未提交。确认站点已部署后，加上 --submit 再执行。');
  process.exit(0);
}

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});
console.log(`[indexnow] 响应状态：${res.status} ${res.statusText}`);
if (res.status !== 200 && res.status !== 202) {
  console.error('[indexnow] 提交未被接受。常见原因：key 文件无法公开访问（403）、URL 与 host 不匹配（422）。');
  process.exit(1);
}
