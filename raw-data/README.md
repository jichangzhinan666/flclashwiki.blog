# 原始资料导入目录（raw-data）

本目录保存站长/用户实际提供的原始资料，**构建流程永远不会覆盖或修改这里的文件**。

## 目录结构

- `brands/`：放入真实核验后的机场品牌 Markdown 文件（一个品牌一个 `.md` 文件，参考 `_templates/brand.template.md`）。
- `tests/`：放入经脱敏确认的测速图片与对应的 `.json` 元数据（参考 `_templates/test.template.json`）。
- `logos/`：放入各品牌合规授权的 Logo 文件（`.webp` / `.png` / `.svg`）。
- `_templates/`：标准模板文件，导入脚本会自动忽略此目录。

## 重要合规与真实性约定

1. **禁止写入私密信息**：不得在任何 Markdown、JSON 或图片中保留真实订阅链接令牌（`token=`、`sub=`、`auth=`）、账号、邮箱、密码或订单号。校验脚本 `scripts/validate-data.mjs` 会拦截常见敏感参数模式。
2. **禁止虚构数据**：未提供的测速记录、价格、协议、退款政策一律留空或标注「待核实」，不要使用估算值或他站数据冒充本站记录。
3. **如实标注来源**：区分 `已核实`、`服务商声明`、`用户提供记录`、`本站亲测`、`待核实` 与 `冲突` 六种状态。
4. **披露商业关联**：任何推广返佣、赞助或自营关联都必须在 `disclosure` 字段明确说明。

## 导入与校验命令

```bash
npm run data:import     # 从 raw-data/ 生成 src/data/normalized/
npm run data:validate   # 校验字段完整性、状态枚举与敏感令牌泄漏
npm run test            # 运行价格折算、单位与匹配逻辑单元测试
npm run build           # 自动执行导入 + 校验 + 静态站构建
```
