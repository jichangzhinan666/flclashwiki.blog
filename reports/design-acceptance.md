# 视觉、动效与交互验收报告（design-acceptance.md）

验收日期：`2026-12-29`
测试浏览器：`C:\Program Files\Google\Chrome\Application\chrome.exe`（Headless Chrome via `playwright-core`）
独立静态预览地址：`http://127.0.0.1:58045`（`verify-site.mjs` 内置临时端口，避免冲突）

## 1. Sakura Nebula 视觉系统检查

- **配色规范**（`src/styles/tokens.css`）：星云紫 `#7658E8`、深紫夜空 `#17152F`、樱花粉 `#F5A9D2`、冰蓝 `#7AD9F1`、珍珠白 `#FAF9FF`、墨色 `#24243C`；日间正文为默认，夜间模式 `[data-theme="dark"]` 完整适配并持久化至 `localStorage`。
- **排版与网格**：桌面 1240px 容器宽，可靠的 CJK 系统字体栈（`PingFang SC` / `Hiragino Sans GB` / `Microsoft YaHei` / `Noto Sans SC`），H1 桌面 `clamp(2.15rem, 4.4vw, 3.7rem)`，正文 16px+ 行高 1.72–1.82。
- **首屏构图**：原创 16:9 星云城市夜景（左侧深紫蒙层保证白字高对比），左侧主标题与三入口 CTA（机场推荐 / 新手教程 / 可信下载），右侧 40–45% 为原创虚构学习向导「星语」（透明抠图边缘清晰、无白边、未遮挡任何文字）。
- **无障碍与可读性**：保留 skip-link、明确 `:focus-visible` 焦点环、颜色+文字双状态徽章（不单靠颜色区分状态）。

## 2. 轻量动效与减弱动态效果验收

- **Idle 呼吸浮现**：星语 `5.4s ease-in-out` 轻微上下浮动（`0 ↔ -6px`），仅使用 `transform` / `opacity`。
- **视差控制**：仅在首屏处于视口内（`IntersectionObserver`）且桌面宽屏（`> 768px`）时更新 `--hero-parallax`，不动文字/链接/表格；无常驻 `requestAnimationFrame` 循环、无无限 canvas 粒子、无滚轮劫持。
- **暂停动效开关**：点击顶部「暂停动效」后 `<html data-motion="paused">`，漂浮花瓣隐藏、星语与光环动画暂停、角色保持 100% 不透明度。
- **`prefers-reduced-motion: reduce`**：实测自动切换 `<html data-motion="paused">` 且顶部按钮同步显示「开启动效」。
- **移动端优化**：`<= 768px` 隐藏漂浮花瓣、关闭背景视差并强制所有 `[data-reveal]` 立即以 `opacity: 1` 可见，避免滚动前内容空白。

## 3. 多视口溢出检查（0 溢出）

| 视口 | `scrollWidth` | `clientWidth` | 水平溢出 |
| --- | --- | --- | --- |
| `375×812` | `375` | `375` | ❌ 无 |
| `390×844` | `390` | `390` | ❌ 无 |
| `768×1024` | `768` | `768` | ❌ 无 |
| `1024×768` | `1024` | `1024` | ❌ 无 |
| `1440×900` | `1440` | `1440` | ❌ 无 |

## 4. 真实浏览器交互测试结果（14/14 通过）

- 首页 H1：`FlClash 中文百科： 从机场选择到配置入门`
- 星语「新手路线」弹窗开启：`true`；`Esc` 关闭：`true`
- 站内搜索弹窗检索 `TUN` 命中条数：`4`；`Esc` 关闭：`true`
- 暂停动效开关切换：`data-motion="paused"`
- 夜间模式切换：`data-theme="dark"`；刷新持久化：`true`
- 学习路线勾选与进度统计（`1 / 5`）：`true`
- 下载页切换 `macOS` 标签：`true`；切换 `iOS` 标签展示「无官方构建」：`true`
- 机场目录页卡片总数验证：`airportDirectoryCardCount = 20`
- 套餐横向对比器切换槽位验证（含第 20 家「神行加速」）：`true`
- 兼容性选购向导提交筛选（`Android` / `25`）实时回显：`true`
- 390px 移动菜单展开：`true`；`Esc` 关闭：`true`
- `prefers-reduced-motion: reduce` 自动识别：`data-motion="paused"`
- 控制台/页面未捕获错误：**`0`**；本地资源请求失败（>= 400）：**`0`**

## 6. 实测截图清单（含 20 家品牌上线后新截图）

- `reports/screenshots/01-desktop-hero-1440.png`（1440px 桌面首屏）
- `reports/screenshots/02-desktop-full-1440.png`（1440px 桌面整页）
- `reports/screenshots/03-mobile-home-390.png`（390px 手机整页）
- `reports/screenshots/04-airports-desktop.png`（机场推荐 20 家目录页与实时筛选栏）
- `reports/screenshots/05-guides-article-desktop.png`（教程文章页与 S06 Sticky 目录）
- `reports/screenshots/06-download-desktop.png`（客户端下载页与平台切换）
- `reports/screenshots/07-character-guide-open.png`（星语「新手路线」弹窗展开状态）
- `reports/screenshots/08-reduced-motion-1440.png`（`prefers-reduced-motion: reduce` 状态）
- `reports/screenshots/09-dark-mode-1440.png`（夜间模式状态）
- `reports/screenshots/10-brand-detail-desktop.png`（灵动云 × FlClash 品牌详情页）
- `reports/screenshots/11-compare-desktop.png`（2–4 家交互式横向套餐对比器，含神行加速）
