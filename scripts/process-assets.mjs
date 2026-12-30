import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'images', 'original');
fs.mkdirSync(OUT_DIR, { recursive: true });

const BG_INPUT = process.argv[2] || '';
const CHAR_INPUT = process.argv[3] || '';

/**
 * 基于边框洪泛填充的纯白背景抠图算法：
 * 仅移除与图像四周边界连通的近白色背景区域，保护角色白色夹克等内部高光区域！
 * 对背景边缘做平滑羽化，消除白边锯齿。
 */
async function cutoutWhiteCharacter(inputPath, outputWebp, outputPng) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const total = width * height;
  const visited = new Uint8Array(total);
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  function isNearWhite(idx) {
    const o = idx * channels;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const min = Math.min(r, g, b);
    const max = Math.max(r, g, b);
    return min >= 232 && max - min <= 20;
  }

  function push(x, y) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isNearWhite(idx)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  }

  // Seed all 4 outer edges
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % width;
    const y = (cur - x) / width;
    if (x > 0) push(x - 1, y);
    if (x + 1 < width) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y + 1 < height) push(x, y + 1);
  }

  // Remove background and feather 2px halo softly
  const alphaOut = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (isBg[i]) {
      alphaOut[i] = 0;
    } else {
      alphaOut[i] = 255;
    }
  }

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      if (isBg[i]) continue;
      let bgNeighbors = 0;
      if (isBg[i - 1]) bgNeighbors++;
      if (isBg[i + 1]) bgNeighbors++;
      if (isBg[i - width]) bgNeighbors++;
      if (isBg[i + width]) bgNeighbors++;
      if (bgNeighbors > 0) {
        const o = i * channels;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        // Softly attenuate ultra-bright white edge pixels next to background
        if (luma > 215) {
          const t = Math.max(0, Math.min(1, (255 - luma) / 40));
          alphaOut[i] = Math.round(255 * t);
        } else {
          alphaOut[i] = Math.round(255 * (1 - bgNeighbors * 0.12));
        }
      }
    }
  }

  for (let i = 0; i < total; i++) {
    data[i * channels + 3] = alphaOut[i];
  }

  // Trim excess transparent padding while keeping subtle breathing margin
  const base = sharp(data, { raw: { width, height, channels } })
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize({ height: 960, withoutEnlargement: true });

  await base.clone().webp({ quality: 88, alphaQuality: 92 }).toFile(outputWebp);
  await base.clone().png({ compressionLevel: 9 }).toFile(outputPng);
  console.log(`[assets] Saved character cutout: ${outputWebp} & ${outputPng}`);
}

async function processBackground(inputPath) {
  const desktopWebp = path.join(OUT_DIR, 'nebula-background.webp');
  const mobileWebp = path.join(OUT_DIR, 'nebula-background-mobile.webp');
  const fallbackJpg = path.join(OUT_DIR, 'nebula-background.jpg');
  const ogPng = path.join(OUT_DIR, 'og-default.png');

  await sharp(inputPath)
    .resize(1920, 1080, { fit: 'cover', position: 'center' })
    .webp({ quality: 82 })
    .toFile(desktopWebp);

  await sharp(inputPath)
    .resize(1920, 1080, { fit: 'cover', position: 'center' })
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(fallbackJpg);

  await sharp(inputPath)
    .resize(780, 1100, { fit: 'cover', position: 'right' })
    .webp({ quality: 78 })
    .toFile(mobileWebp);

  // Compose real 1200x630 Open Graph card
  const ogSvg = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="scrim" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#17152F" stop-opacity="0.90"/>
        <stop offset="65%" stop-color="#17152F" stop-opacity="0.62"/>
        <stop offset="100%" stop-color="#17152F" stop-opacity="0.30"/>
      </linearGradient>
      <linearGradient id="badge" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#7658E8"/>
        <stop offset="100%" stop-color="#7AD9F1"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#scrim)"/>
    <rect x="72" y="128" width="236" height="44" rx="22" fill="url(#badge)" fill-opacity="0.92"/>
    <text x="190" y="157" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="22" font-weight="700" fill="#17152F" text-anchor="middle">FlClash 中文百科</text>
    <text x="72" y="274" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="68" font-weight="800" fill="#FAF9FF">FlClashWiki</text>
    <text x="72" y="346" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="34" font-weight="600" fill="#E6E1FF">从机场选择到配置入门的独立资料站</text>
    <text x="72" y="410" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="24" fill="#BBDDF5">可信发布入口 · 订阅兼容核验 · 四层故障排查</text>
    <text x="72" y="542" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="22" fill="#F5A9D2">flclashwiki.blog ｜ 独立非官方站点</text>
  </svg>`);

  await sharp(inputPath)
    .resize(1200, 630, { fit: 'cover', position: 'center' })
    .composite([{ input: ogSvg, top: 0, left: 0 }])
    .png({ compressionLevel: 8 })
    .toFile(ogPng);

  console.log(`[assets] Saved backgrounds & OG card into ${OUT_DIR}`);
}

async function main() {
  if (BG_INPUT && fs.existsSync(BG_INPUT)) {
    await processBackground(BG_INPUT);
  }
  if (CHAR_INPUT && fs.existsSync(CHAR_INPUT)) {
    await cutoutWhiteCharacter(
      CHAR_INPUT,
      path.join(OUT_DIR, 'guide-character.webp'),
      path.join(OUT_DIR, 'guide-character.png')
    );
  }
  if (!BG_INPUT && !CHAR_INPUT) {
    console.log('Usage: node scripts/process-assets.mjs <bg-image-path> <character-image-path>');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
