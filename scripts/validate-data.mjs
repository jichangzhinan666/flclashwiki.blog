import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.join(process.cwd(), 'src', 'data', 'normalized');
const VALID_STATUSES = new Set(['已核实', '服务商声明', '用户提供记录', '本站亲测', '待核实', '冲突']);
const VALID_TRAFFIC_UNITS = new Set(['GB', 'GiB', 'TB', 'TiB']);
const VALID_SPEED_UNITS = new Set(['Mbps', 'MB/s', 'ms', '%']);

const TOKEN_PATTERNS = [
  { label: 'token 参数', regex: /[?&](?:token|access_token|auth_token|api_key)=([a-zA-Z0-9._-]{8,})/i },
  { label: 'sub 订阅令牌参数', regex: /[?&]sub=([a-zA-Z0-9._-]{8,})/i },
  { label: 'auth 参数', regex: /[?&]auth=([a-zA-Z0-9._-]{8,})/i },
  { label: 'Bearer 凭证', regex: /Bearer\s+[a-zA-Z0-9._-]{16,}/i },
];

function checkSensitive(text, where, errors) {
  for (const p of TOKEN_PATTERNS) {
    if (p.regex.test(text)) {
      errors.push(`${where} 检测到疑似敏感令牌（${p.label}），请立即脱敏后重试。`);
    }
  }
}

function validate() {
  const errors = [];
  const brands = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'brands.json'), 'utf8'));
  const plans = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'plans.json'), 'utf8'));
  const compat = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'compatibility.json'), 'utf8'));
  const tests = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'tests.json'), 'utf8'));
  const platforms = JSON.parse(fs.readFileSync(path.join(OUT_DIR, 'platforms.json'), 'utf8'));

  const seenSlugs = new Set();
  for (const brand of brands) {
    if (!brand.slug || !brand.name) errors.push(`品牌记录缺少 slug 或 name：${JSON.stringify(brand)}`);
    if (brand.name === '神行云') errors.push('命名错误：第 20 家品牌必须使用「神行加速」，不得写成「神行云」。');
    if (seenSlugs.has(brand.slug)) errors.push(`存在重复品牌 slug：${brand.slug}`);
    seenSlugs.add(brand.slug);
    if (!VALID_STATUSES.has(brand.verificationStatus)) {
      errors.push(`品牌 ${brand.slug} 的核验状态非法：${brand.verificationStatus}`);
    }
    if (!brand.affiliateUrl || !/^https?:\/\//.test(brand.affiliateUrl)) {
      errors.push(`品牌 ${brand.slug} 缺少有效的官网/推广链接`);
    }
    if (brand.disclosure.hasAffiliate && brand.disclosure.relationship === '无商业关联') {
      errors.push(`品牌 ${brand.slug} 推广披露字段不一致`);
    }
    if (!brand.plans || brand.plans.length === 0) {
      errors.push(`品牌 ${brand.slug} 未解析出任何套餐`);
    }
    checkSensitive(JSON.stringify(brand), `品牌 ${brand.slug}`, errors);
  }

  for (const plan of plans) {
    if (!VALID_TRAFFIC_UNITS.has(plan.trafficUnit)) {
      errors.push(`套餐 ${plan.id} 的流量单位非法：${plan.trafficUnit}`);
    }
    if (!Number.isFinite(plan.cycleMonths) || plan.cycleMonths <= 0) {
      errors.push(`套餐 ${plan.id} 的周期月数非法：${plan.cycleMonths}`);
    }
    if (!Number.isFinite(plan.cyclePriceCny) || plan.cyclePriceCny <= 0) {
      errors.push(`套餐 ${plan.id} 的金额非法：${plan.cyclePriceCny}`);
    }
    if (!VALID_STATUSES.has(plan.verificationStatus)) {
      errors.push(`套餐 ${plan.id} 的核验状态非法：${plan.verificationStatus}`);
    }
  }

  for (const c of compat) {
    if (!VALID_STATUSES.has(c.status)) {
      errors.push(`兼容性记录（${c.brandSlug} / ${c.platform}）状态非法：${c.status}`);
    }
  }

  for (const t of tests) {
    if (!VALID_STATUSES.has(t.verificationStatus)) {
      errors.push(`测速记录 ${t.id} 核验状态非法：${t.verificationStatus}`);
    }
    if (!t.redactionConfirmed) {
      errors.push(`测速记录 ${t.id} 尚未确认完成脱敏（redactionConfirmed !== true）。`);
    }
    for (const m of t.metrics || []) {
      if (!VALID_SPEED_UNITS.has(m.unit)) {
        errors.push(`测速记录 ${t.id} 指标「${m.label}」单位非法：${m.unit}`);
      }
    }
    checkSensitive(JSON.stringify(t), `测速记录 ${t.id}`, errors);
  }

  const ios = platforms.platforms.find((p) => p.id === 'ios');
  if (ios && ios.supported) {
    errors.push('platforms.json 将 iOS 标记为支持，请再次核实维护者 Releases 是否真有 iOS 包。');
  }

  if (errors.length > 0) {
    console.error('[validate-data] 校验失败：\n' + errors.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }

  console.log(
    `[validate-data] 校验通过：brands=${brands.length}, plans=${plans.length}, compat=${compat.length}, tests=${tests.length}, platforms=${platforms.platforms.length}`
  );
}

validate();
