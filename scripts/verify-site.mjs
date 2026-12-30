import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright-core';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const OUT_DIR = path.join(ROOT, 'reports', 'screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST, decodeURIComponent(reqUrl));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        const notFound = path.join(DIST, '404.html');
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : 'Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.statusCode = 200;
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!executablePath) {
  console.error('[verify-site] 未找到本地 Chrome/Edge 浏览器可执行文件');
  process.exit(1);
}

async function run() {
  const { server, baseUrl: BASE_URL } = await startStaticServer();
  let browser;
  const results = {
    browser: executablePath,
    serverUrl: BASE_URL,
    viewports: {},
    interactions: {},
    errors: [],
    failedAssets: [],
    screenshots: [],
  };

  try {
    browser = await chromium.launch({ executablePath, headless: true });

    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('pageerror', (err) => results.errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') results.errors.push(`console.error: ${msg.text()}`);
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && res.url().startsWith(BASE_URL)) {
        results.failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);

    // Confirm we are definitely inspecting FlClashWiki
    const h1Text = await page.locator('h1').textContent();
    results.interactions.heroH1 = (h1Text || '').replace(/\s+/g, ' ').trim();

    // 1. Hero screenshot
    await page.screenshot({ path: path.join(OUT_DIR, '01-desktop-hero-1440.png') });
    results.screenshots.push('reports/screenshots/01-desktop-hero-1440.png');

    // 2. Full page screenshot (scroll through once so reveal animations become visible)
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 70));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT_DIR, '02-desktop-full-1440.png'), fullPage: true });
    results.screenshots.push('reports/screenshots/02-desktop-full-1440.png');

    // Interaction: Xingyu route popover
    await page.click('[data-guide-toggle]');
    await page.waitForTimeout(150);
    results.interactions.xingyuPopover = await page.isVisible('#xingyu-route-popover');
    await page.screenshot({ path: path.join(OUT_DIR, '07-character-guide-open.png') });
    results.screenshots.push('reports/screenshots/07-character-guide-open.png');
    await page.keyboard.press('Escape');
    results.interactions.xingyuPopoverEscClose = !(await page.isVisible('#xingyu-route-popover'));

    // Interaction: Search modal
    await page.click('[data-search-open]');
    await page.fill('#search-input', 'TUN');
    await page.waitForTimeout(250);
    results.interactions.searchModalResultsForTUN = await page.locator('#search-results .search-item').count();
    await page.keyboard.press('Escape');
    results.interactions.searchEscClose = !(await page.isVisible('#search-modal'));

    // Interaction: Motion pause toggle
    await page.click('[data-motion-toggle]');
    results.interactions.motionPausedAttr = await page.getAttribute('html', 'data-motion');
    await page.click('[data-motion-toggle]');

    // Interaction: Dark mode toggle + persistence
    await page.click('[data-theme-toggle]');
    await page.waitForTimeout(200);
    results.interactions.darkThemeAttr = await page.getAttribute('html', 'data-theme');
    await page.screenshot({ path: path.join(OUT_DIR, '09-dark-mode-1440.png') });
    results.screenshots.push('reports/screenshots/09-dark-mode-1440.png');
    await page.reload({ waitUntil: 'networkidle' });
    results.interactions.darkThemePersisted = (await page.getAttribute('html', 'data-theme')) === 'dark';
    await page.click('[data-theme-toggle]');

    // Interaction: Learning path persistence
    await page.locator('[data-lp-check="step-install"]').check();
    const lpSummary = await page.locator('[data-lp-summary]').textContent();
    results.interactions.learningPathChecked = Boolean(lpSummary && lpSummary.includes('1 / 5'));

    // Subpage screenshots
    await page.goto(`${BASE_URL}/airports/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '04-airports-desktop.png'), fullPage: false });
    results.screenshots.push('reports/screenshots/04-airports-desktop.png');
    const dirCardCount = await page.locator('[data-dir-card]').count();
    results.interactions.airportDirectoryCardCount = dirCardCount;

    await page.goto(`${BASE_URL}/airports/lingdongyun/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '10-brand-detail-desktop.png'), fullPage: false });
    results.screenshots.push('reports/screenshots/10-brand-detail-desktop.png');

    await page.goto(`${BASE_URL}/compare/`, { waitUntil: 'networkidle' });
    await page.selectOption('#cmp-slot-3', 'shenxing');
    await page.waitForTimeout(150);
    results.interactions.compareIncludesShenxing = await page.locator('[data-cmp-table]').textContent().then((t) => Boolean(t && t.includes('神行加速')));
    await page.screenshot({ path: path.join(OUT_DIR, '11-compare-desktop.png'), fullPage: false });
    results.screenshots.push('reports/screenshots/11-compare-desktop.png');

    await page.goto(`${BASE_URL}/guides/getting-started/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '05-guides-article-desktop.png') });
    results.screenshots.push('reports/screenshots/05-guides-article-desktop.png');

    await page.goto(`${BASE_URL}/download/`, { waitUntil: 'networkidle' });
    await page.click('[data-platform-tab="macos"]');
    results.interactions.downloadMacTabActive = await page.isVisible('#panel-macos');
    await page.click('[data-platform-tab="ios"]');
    results.interactions.downloadIosTabVisible = await page.isVisible('#panel-ios');
    await page.click('[data-platform-tab="windows"]');
    await page.waitForTimeout(220);
    await page.mouse.move(10, 10);
    await page.screenshot({ path: path.join(OUT_DIR, '06-download-desktop.png') });
    results.screenshots.push('reports/screenshots/06-download-desktop.png');

    // Compatibility wizard filter test
    await page.goto(`${BASE_URL}/compatibility/`, { waitUntil: 'networkidle' });
    await page.selectOption('#wz-platform', 'Android');
    await page.fill('#wz-budget', '25');
    await page.click('[data-wizard-form] button[type="submit"]');
    const wzText = await page.locator('[data-wizard-results]').textContent();
    results.interactions.wizardReflectsFilter = Boolean(wzText && wzText.includes('Android') && wzText.includes('25'));

    // Responsive overflow sweep across 5 viewports
    const sweepSizes = [
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
    ];
    for (const vp of sweepSizes) {
      await page.setViewportSize(vp);
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        overflows: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      }));
      results.viewports[`${vp.width}x${vp.height}`] = overflow;
      if (vp.width === 390) {
        await page.click('[data-menu-toggle]');
        results.interactions.mobileMenuOpen = await page.isVisible('#mobile-drawer');
        await page.keyboard.press('Escape');
        results.interactions.mobileMenuEscClose = !(await page.isVisible('#mobile-drawer'));
        await page.screenshot({ path: path.join(OUT_DIR, '03-mobile-home-390.png'), fullPage: true });
        results.screenshots.push('reports/screenshots/03-mobile-home-390.png');
      }
    }
    // Key-route sweep: horizontal overflow, single H1 inside the viewport, visible TOC and buttons
    const keyRoutes = [
      '/',
      '/what-is-flclash/',
      '/download/',
      '/guides/',
      '/wiki/',
      '/troubleshooting/',
      '/subscription-risk/',
      '/changelog/',
      '/about/',
      '/airports/',
      '/guides/subscription/',
      '/guides/windows-install/',
      '/guides/android-guide/',
      '/guides/flclash-overview/',
      '/guides/connection-troubleshooting/',
    ];
    const routeSizes = [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
    ];
    results.routeSweep = [];
    for (const vp of routeSizes) {
      await page.setViewportSize(vp);
      for (const route of keyRoutes) {
        const res = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
        const info = await page.evaluate(() => {
          const doc = document.documentElement;
          const h1s = Array.from(document.querySelectorAll('h1'));
          const rect = h1s[0] ? h1s[0].getBoundingClientRect() : null;
          return {
            overflows: doc.scrollWidth > doc.clientWidth + 1,
            scrollWidth: doc.scrollWidth,
            clientWidth: doc.clientWidth,
            h1Count: h1s.length,
            h1InsideViewport: rect ? rect.left >= 0 && rect.right <= doc.clientWidth + 1 : false,
            h1Height: rect ? Math.round(rect.height) : 0,
          };
        });
        results.routeSweep.push({ route, viewport: `${vp.width}x${vp.height}`, status: res ? res.status() : 0, ...info });
      }
    }

    // Home: TOC links resolve to real sections, hero buttons are visible at each size
    results.homeChecks = [];
    for (const vp of routeSizes) {
      await page.setViewportSize(vp);
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
      const check = await page.evaluate(() => {
        const tocLinks = Array.from(document.querySelectorAll('.home-toc a'));
        const missing = tocLinks
          .map((a) => a.getAttribute('href'))
          .filter((href) => !href || !document.querySelector(href));
        const buttons = Array.from(document.querySelectorAll('.hero-actions a')).map((a) => {
          const r = a.getBoundingClientRect();
          return { text: a.textContent.trim(), visible: r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= document.documentElement.clientWidth + 1 };
        });
        return { tocCount: tocLinks.length, tocMissingTargets: missing, buttons };
      });
      results.homeChecks.push({ viewport: `${vp.width}x${vp.height}`, ...check });
    }

    // Shared navigation: no wrapping, no overlap with the action buttons, correct active item
    results.navChecks = [];
    const navWidths = [375, 768, 1024, 1200, 1201, 1280, 1360, 1361, 1440];
    for (const width of navWidths) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ['/', '/subscription-risk/']) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
        const nav = await page.evaluate(() => {
          const desktopNav = document.querySelector('.desktop-nav');
          const desktopVisible = desktopNav && getComputedStyle(desktopNav).display !== 'none';
          const links = desktopVisible ? Array.from(desktopNav.querySelectorAll('a')) : [];
          const rects = links.map((a) => a.getBoundingClientRect());
          const actions = document.querySelector('.header-actions').getBoundingClientRect();
          const brand = document.querySelector('.brand-link').getBoundingClientRect();
          const inner = document.querySelector('.header-inner');
          const menuBtn = document.querySelector('[data-menu-toggle]');
          const actionButtons = Array.from(document.querySelectorAll('.header-actions .icon-btn'))
            .filter((b) => getComputedStyle(b).display !== 'none')
            .map((b) => b.getBoundingClientRect());
          const active = Array.from(document.querySelectorAll('.desktop-nav a[aria-current="page"], .mobile-nav a[aria-current="page"]'))
            .map((a) => a.textContent.trim());
          return {
            desktopVisible: Boolean(desktopVisible),
            menuButtonVisible: getComputedStyle(menuBtn).display !== 'none',
            linkCount: links.length,
            hasRiskLink: Array.from(document.querySelectorAll('.desktop-nav a, .mobile-nav a')).some(
              (a) => a.getAttribute('href') === '/subscription-risk/' && a.textContent.trim() === '订阅链接风险专题'
            ),
            wrapped: rects.some((r) => r.height > 44),
            sameRow: rects.length ? Math.max(...rects.map((r) => r.top)) - Math.min(...rects.map((r) => r.top)) < 2 : true,
            navOverlapsActions: rects.length ? Math.max(...rects.map((r) => r.right)) > actions.left - 1 : false,
            navOverlapsBrand: rects.length ? Math.min(...rects.map((r) => r.left)) < brand.right - 1 : false,
            actionsInside: actionButtons.every((r) => r.left >= 0 && r.right <= document.documentElement.clientWidth + 1 && r.width > 0),
            headerOverflow: inner.scrollWidth > inner.clientWidth + 1,
            pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
            active,
          };
        });
        results.navChecks.push({ width, route, ...nav });
      }
    }

    // Risk topic page: TOC targets, footnote targets, checklist state stays in the page only
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/subscription-risk/`, { waitUntil: 'networkidle' });
    const storageBefore = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
    const riskRequests = [];
    const onRequest = (req) => riskRequests.push(req.url());
    page.on('request', onRequest);
    for (let i = 1; i <= 5; i++) await page.locator(`[data-risk-check="${i}"]`).check();
    await page.waitForTimeout(200);
    page.off('request', onRequest);
    results.riskPage = await page.evaluate((before) => {
      const hrefs = Array.from(document.querySelectorAll('.risk-toc a, .prose sup a')).map((a) => a.getAttribute('href'));
      return {
        tocAndFootnoteLinks: hrefs.length,
        missingTargets: hrefs.filter((h) => !h || !document.querySelector(h)),
        statusText: document.querySelector('[data-risk-status]').textContent.trim(),
        riskCards: document.querySelectorAll('.risk-card').length,
        checkboxes: document.querySelectorAll('[data-risk-check]').length,
        sources: document.querySelectorAll('.source-list li').length,
        inputsOrForms: document.querySelectorAll('main form, main input:not([type="checkbox"]), main textarea').length,
        storageUnchanged: JSON.stringify(Object.keys(localStorage).sort()) === before,
        breadcrumb: document.querySelector('.breadcrumbs').textContent.replace(/\s+/g, ' ').trim(),
      };
    }, storageBefore);
    results.riskPage.requestsWhileChecking = riskRequests.length;
    await page.reload({ waitUntil: 'networkidle' });
    results.riskPage.checkedAfterReload = await page.locator('[data-risk-check]:checked').count();
    await page.screenshot({ path: path.join(OUT_DIR, '16-risk-topic-desktop.png') });
    results.screenshots.push('reports/screenshots/16-risk-topic-desktop.png');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${BASE_URL}/subscription-risk/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '17-risk-topic-mobile-375.png') });
    results.screenshots.push('reports/screenshots/17-risk-topic-mobile-375.png');
    await page.locator('#risk-cards').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT_DIR, '18-risk-cards-mobile-375.png') });
    results.screenshots.push('reports/screenshots/18-risk-cards-mobile-375.png');
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(`${BASE_URL}/subscription-risk/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '19-risk-topic-1024.png') });
    results.screenshots.push('reports/screenshots/19-risk-topic-1024.png');
    await page.setViewportSize({ width: 1201, height: 800 });
    await page.goto(`${BASE_URL}/subscription-risk/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '20-nav-1201.png'), clip: { x: 0, y: 0, width: 1201, height: 80 } });
    results.screenshots.push('reports/screenshots/20-nav-1201.png');

    // Extra screenshots for this round
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '12-mobile-hero-375.png') });
    results.screenshots.push('reports/screenshots/12-mobile-hero-375.png');
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '13-tablet-hero-768.png') });
    results.screenshots.push('reports/screenshots/13-tablet-hero-768.png');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${BASE_URL}/guides/subscription/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '14-mobile-article-375.png') });
    results.screenshots.push('reports/screenshots/14-mobile-article-375.png');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/wiki/`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT_DIR, '15-wiki-desktop.png') });
    results.screenshots.push('reports/screenshots/15-wiki-desktop.png');

    await ctx.close();

    // Reduced motion context screenshot
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await rmPage.waitForTimeout(250);
    results.interactions.reducedMotionAttr = await rmPage.getAttribute('html', 'data-motion');
    await rmPage.screenshot({ path: path.join(OUT_DIR, '08-reduced-motion-1440.png') });
    results.screenshots.push('reports/screenshots/08-reduced-motion-1440.png');
    await rmCtx.close();

    fs.writeFileSync(
      path.join(ROOT, 'reports', 'verify-site-result.json'),
      JSON.stringify(results, null, 2) + '\n',
      'utf8'
    );
    console.log(JSON.stringify(results, null, 2));

    const hasOverflow = Object.values(results.viewports).some((v) => v.overflows);
    const sweepFailures = (results.routeSweep || []).filter(
      (r) => r.status !== 200 || r.overflows || r.h1Count !== 1 || !r.h1InsideViewport
    );
    const homeFailures = (results.homeChecks || []).filter(
      (c) => c.tocMissingTargets.length > 0 || c.buttons.some((b) => !b.visible)
    );
    const navFailures = (results.navChecks || []).filter((n) => {
      const expectedActive = n.route === '/subscription-risk/' ? '订阅链接风险专题' : '首页';
      return (
        !n.hasRiskLink ||
        n.wrapped ||
        !n.sameRow ||
        n.navOverlapsActions ||
        n.navOverlapsBrand ||
        !n.actionsInside ||
        n.headerOverflow ||
        n.pageOverflow ||
        n.desktopVisible === n.menuButtonVisible ||
        !n.active.includes(expectedActive) ||
        (n.desktopVisible && n.linkCount !== 8)
      );
    });
    const rp = results.riskPage || {};
    const riskFailures = [];
    if (rp.missingTargets && rp.missingTargets.length) riskFailures.push(`目录或脚注目标缺失：${rp.missingTargets.join(', ')}`);
    if (rp.riskCards !== 3) riskFailures.push(`风险卡片数量 ${rp.riskCards}`);
    if (rp.checkboxes !== 5) riskFailures.push(`自查项数量 ${rp.checkboxes}`);
    if (rp.sources !== 5) riskFailures.push(`参考来源数量 ${rp.sources}`);
    if (rp.inputsOrForms !== 0) riskFailures.push('页面出现了可输入链接的表单控件');
    if (!rp.storageUnchanged) riskFailures.push('勾选后 localStorage 发生变化');
    if (rp.requestsWhileChecking !== 0) riskFailures.push(`勾选时产生了 ${rp.requestsWhileChecking} 个网络请求`);
    if (rp.checkedAfterReload !== 0) riskFailures.push('刷新后勾选状态仍被保留');
    if (!/5 \/ 5/.test(rp.statusText || '')) riskFailures.push(`自查状态文字异常：${rp.statusText}`);
    results.navFailures = navFailures;
    results.riskFailures = riskFailures;
    results.sweepFailures = sweepFailures;
    results.homeFailures = homeFailures;
    fs.writeFileSync(
      path.join(ROOT, 'reports', 'verify-site-result.json'),
      JSON.stringify(results, null, 2) + '\n',
      'utf8'
    );
    console.log(`[verify-site] 路由扫描 ${results.routeSweep.length} 项，失败 ${sweepFailures.length}；首页检查失败 ${homeFailures.length}`);
    console.log(`[verify-site] 导航检查 ${results.navChecks.length} 项，失败 ${navFailures.length}；风险专题检查失败 ${riskFailures.length}`);
    if (sweepFailures.length) console.log(JSON.stringify(sweepFailures, null, 2));
    if (homeFailures.length) console.log(JSON.stringify(homeFailures, null, 2));
    if (navFailures.length) console.log(JSON.stringify(navFailures, null, 2));
    if (riskFailures.length) console.log(JSON.stringify(riskFailures, null, 2));
    if (
      results.errors.length ||
      results.failedAssets.length ||
      hasOverflow ||
      sweepFailures.length ||
      homeFailures.length ||
      navFailures.length ||
      riskFailures.length
    ) {
      process.exitCode = 1;
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error('[verify-site] 失败：', err);
  process.exit(1);
});
