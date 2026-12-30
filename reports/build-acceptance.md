# 构建与自检验收报告（build-acceptance.md）

验收日期：`2026-12-29`
运行环境：Windows PowerShell 5.1 · Node `v24.22.0` · npm `10.8.2` · Astro `^5.17.1`

## 1. 最终验证流水线结果（导入 20 家机场后，全部 Exit Code `0`）

| 步骤 | 命令 | 结果 | 关键指标 |
| --- | --- | --- | --- |
| 数据导入与校验 | `npm run data:import && npm run data:validate`（含在 `build` 内） | ✅ PASS (`0`) | `brands=20, plans=133, compat=20, tests=0, platforms=5`；命名与推广字段校验通过，无敏感订阅令牌泄漏 |
| 静态站点构建 | `npm run build` | ✅ PASS (`0`) | 构建 **43 个页面**（含 20 个品牌详情页 + `/404.html`），耗时 `4.60s`，输出至 `dist/` |
| 单元测试 | `npm run test` | ✅ PASS (`0`) | 7/7 通过（含 20 家真实数据完整性、神行加速命名与推广链接校验） |
| 类型与模板检查 | `npm run check` | ✅ PASS (`0`) | 46 个文件：**0 errors, 0 warnings, 1 hint** |
| SEO 与 HTML 审计 | `npm run audit:seo` | ✅ PASS (`0`) | HTML=43，可索引 canonical/sitemap URL=42，**0 错误 0 警告** |
| Chrome UI 与截图验收 | `npm run verify:ui` | ✅ PASS (`0`) | 5 视口 0 溢出，16/16 交互通过（含 20 张机场卡片与 4 槽对比器含「神行加速」），0 错误，11 张截图生成 |

## 2. 自检过程中发现并修复的问题

1. **YAML 日期类型不匹配（Astro Content Schema）**：`airport-selection.md` 等文件中的 `2026-12-29` 被 YAML 解析为 `Date` 对象，导致首次 `build` 报错。已在 `src/content.config.ts` 增加 `isoDate` transform 统一转为 `YYYY-MM-DD` 字符串。
2. **子目录页面相对导入路径**：`src/pages/airports/index.astro` 与 `src/pages/guides/index.astro` 误用 `../`，修正为 `../../` 后构建与 `astro check` 零报错通过。
3. **SEO 审计脚本正则误报**：修正 `scripts/audit-seo.mjs`，在检查站内 `href="/..."` 时先剔除 `<script>` 内联 JS 拼接字符串；在核验无权官方声明时精确排除免责声明原句。
4. **本地预览端口冲突**：原定 `4329` 端口被无关本地项目占用。已将 `scripts/verify-site.mjs` 改为使用 Node 内置 `http.createServer` 在临时随机端口直接托管 `dist/`，彻底消除端口冲突并确保零遗留进程。
5. **四项视觉细节打磨**：修复下载页激活标签与 iOS 标签对比度、调整星语弹窗桌面偏移避免遮挡角色、修复暂停动效时误淡化角色主体、在移动端 `<= 768px` 关闭渐进显隐等待确保首屏与长页立即可见。
6. **Astro 5 编译器 `getStaticPaths` 重复提升问题**：在 `src/pages/airports/[slug].astro` 中，frontmatter 辅助函数触发编译器重复输出 `export async function getStaticPaths()` 报错 `Unexpected "export"`。将 `formatCycleOptions` 和 `getAmortizedHint` 抽离至 `src/lib/pricing.ts` 后，43 个页面编译通过。

## 3. 尚未完成 / 待用户提供的事项

1. **测速图片与实测数据**：当前 `raw-data/tests/` 为空（原 MD 注明不含测速截图，由各博客单独上传），各品牌详情页与 `/tests/` 均诚实保持「待补」状态。
2. **其余 14 家机场资料**：用户本次仅提供了前 20 家读者版 MD。
3. **唯一非阻塞 hint**：`src/components/SearchModal.astro:142` 的 `ts(80006)` 建议将 `loadIndex` 转为 `async`（不影响运行与编译）。
4. **线上部署与 Bing 验证凭据**：需配置 Cloudflare Pages 仓库连接、Bing Webmaster Tools 域名验证与 IndexNow Key（详见 `reports/release-checklist.md`）。
