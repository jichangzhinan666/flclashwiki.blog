# 上线与 Bing 收录执行清单（release-checklist.md）

核对日期：`2026-12-29`

## 1. 当前真实状态（严格如实记录）

- **本地构建与验证**：✅ 已完成（静态产物输出至 `dist/`，23 个 HTML 页面 + `sitemap.xml` + `robots.txt` + `search-index.json` + `_headers`）。
- **品牌与测速资料导入**：⏳ **待用户补充**（当前 `raw-data/brands/` 与 `raw-data/tests/` 为空，网站以诚实空状态运行）。
- **Cloudflare Pages 生产部署**：⏳ **未执行**（当前环境未配置 Cloudflare API Token 或 Git 远程仓库连接）。
- **Bing Webmaster Tools 验证与 Sitemap 提交**：⏳ **未执行**（需域名线上可访问及站长账号权限）。
- **IndexNow 密钥配置与 URL 通知**：⏳ **未执行**（需线上验证文件可访问后才能真实提交并记录 HTTP 响应）。

## 2. 上线前（第 0 步）准备事项

1. **导入真实品牌与测速资料（可选但强烈建议）**：
   - 将核验后的机场 `.md` 文件放入 `raw-data/brands/`（参考 `raw-data/_templates/brand.template.md`）。
   - 将脱敏后的测速图片放入 `public/images/tests/`，元数据 JSON 放入 `raw-data/tests/`（设 `redactionConfirmed: true`）。
   - 运行 `npm run build` 与 `npm run audit:seo` 确认无令牌泄露与失效链接。
2. **部署到 Cloudflare Pages**：
   - 推送源码到你的 GitHub / GitLab 仓库，在 Cloudflare Pages 连接该仓库：
     - Framework preset: `Astro`
     - Build command: `npm run build`
     - Build output directory: `dist`
     - Node version: `22`（或 `24`）
   - 绑定自定义域 `flclashwiki.blog`，确认 HTTPS 强制跳转、`www` 重定向策略（统一主域 `https://flclashwiki.blog/`）与尾斜线行为正常。
3. **线上冒烟检查**：
   - 检查 `https://flclashwiki.blog/`、`/airports/`、`/download/`、`/robots.txt`、`/sitemap.xml`、`/search-index.json` 均返回 `200 OK`；
   - 检查不存在的路由返回真实 `404` 状态码与自定义 404 页面；
   - 确认线上页面可读取完整初始 HTML（不依赖 JS 渲染正文）。

## 3. Bing 短期发现与抓取执行计划（不承诺固定收录天数或排名）

### 第 0–2 天：验证、提交与通知
- 登录 [Bing Webmaster Tools](https://www.bing.com/webmasters/)，验证 `https://flclashwiki.blog/` 所有权（DNS TXT 或验证文件）。
- 提交 Sitemap：`https://flclashwiki.blog/sitemap.xml`。
- 配置 IndexNow：生成 32 位十六进制随机 key，将 `{key}.txt` 放置于 `public/` 并重新部署，确保 `https://flclashwiki.blog/{key}.txt` 返回 `200 OK` 与 key 文本；随后仅对新增、实质更新或删除的规范 URL 调用 IndexNow 接口并记录响应状态码。
- 官方文档参考：
  - https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a
  - https://www.bing.com/webmasters/help/URL-Submission-62f2860b
  - https://www.bing.com/webmasters/help/url-inspection-55a30305
  - https://www.bing.com/indexnow/getstarted
  - https://www.indexnow.org/documentation

### 第 3–14 天：抓取与索引诊断
- 使用 URL Inspection 与 Site Explorer 核查首页、`/airports/`、`/download/`、`/what-is-flclash/` 及核心 `/guides/` URL 的抓取、canonical 与索引状态。
- 优先修复真实的抓取错误、跳转链或慢资源；**避免在无搜索数据依据时频繁改动核心 Title 与 H1**。

### 第 15–30 天：查询表现与内容迭代
- 跟踪核心中文查询（`FlClash`、`FlClash 机场`、`FlClash 机场推荐`、`FlClash 梯子`、`FlClash 下载`、`FlClash 教程`）的曝光、点击、CTR 与平均位置。
- 依据真实用户问题补充 P1 指南（Windows / macOS / Android / Linux 平台专属教程、DNS/Fake-IP 进阶、WebDAV 备份指南）与真实测速更新。
- 提醒：IndexNow 仅通知搜索引擎「URL 已更新」，不能证明一定收录或保证排名。
