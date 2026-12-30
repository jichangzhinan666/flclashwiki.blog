import type { Brand, MatchCriteria, MatchResult, Plan, TrafficUnit } from './types.ts';

export interface AmortizedPrice {
  monthlyCny: number;
  cyclePriceCny: number;
  cycleMonths: number;
  cycleLabel: string;
  firstPaymentTotalCny: number;
  displayMonthly: string;
  displayTotal: string;
}

/**
 * 计算折算月价，同时保留实际周期总额与首次实付总额，避免将年付折月价误导为真实月付。
 */
export function calculateMonthlyPrice(plan: Pick<Plan, 'cyclePriceCny' | 'cycleMonths' | 'cycleLabel' | 'firstPaymentTotalCny'>): AmortizedPrice {
  if (!Number.isFinite(plan.cyclePriceCny) || plan.cyclePriceCny < 0) {
    throw new Error(`Invalid cyclePriceCny: ${plan.cyclePriceCny}`);
  }
  if (!Number.isFinite(plan.cycleMonths) || plan.cycleMonths <= 0) {
    throw new Error(`Invalid cycleMonths: ${plan.cycleMonths}`);
  }
  const monthlyCny = Math.round((plan.cyclePriceCny / plan.cycleMonths) * 100) / 100;
  const firstPay = Number.isFinite(plan.firstPaymentTotalCny) ? plan.firstPaymentTotalCny : plan.cyclePriceCny;
  return {
    monthlyCny,
    cyclePriceCny: plan.cyclePriceCny,
    cycleMonths: plan.cycleMonths,
    cycleLabel: plan.cycleLabel,
    firstPaymentTotalCny: firstPay,
    displayMonthly: `¥${monthlyCny.toFixed(2)}/月`,
    displayTotal: `¥${firstPay.toFixed(2)}（${plan.cycleLabel}实付）`,
  };
}

/**
 * 保留 GB 与 GiB（以及 TB 与 TiB）口径区别，不静默混为一谈。
 * 仅在需要区间筛选参考时返回十进制 GB 近似值，并标明口径差异。
 */
export function trafficToDecimalGbApprox(amount: number, unit: TrafficUnit): { approxGb: number; exactLabel: string; isBinary: boolean } {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`Invalid traffic amount: ${amount}`);
  }
  switch (unit) {
    case 'GB':
      return { approxGb: amount, exactLabel: `${amount} GB（十进制）`, isBinary: false };
    case 'GiB':
      return { approxGb: Math.round(amount * 1.073741824 * 100) / 100, exactLabel: `${amount} GiB（二进制，约 ${(amount * 1.073741824).toFixed(1)} GB）`, isBinary: true };
    case 'TB':
      return { approxGb: amount * 1000, exactLabel: `${amount} TB（十进制）`, isBinary: false };
    case 'TiB':
      return { approxGb: Math.round(amount * 1099.511627776 * 100) / 100, exactLabel: `${amount} TiB（二进制，约 ${(amount * 1099.511627776).toFixed(1)} GB）`, isBinary: true };
    default:
      return { approxGb: amount, exactLabel: `${amount} ${unit}`, isBinary: false };
  }
}

/**
 * 解释并换算网络带宽 Mbps 与实际文件传输速度 MB/s（1 MB/s = 8 Mbps 理论值）。
 */
export function formatSpeedComparison(value: number, unit: 'Mbps' | 'MB/s'): string {
  if (!Number.isFinite(value) || value < 0) return '待核实';
  if (unit === 'Mbps') {
    const mbs = (value / 8).toFixed(2);
    return `${value} Mbps（理论约 ${mbs} MB/s）`;
  }
  const mbps = (value * 8).toFixed(1);
  return `${value} MB/s（理论约 ${mbps} Mbps）`;
}

/**
 * 格式化文件字节数为人类可读 MB 大小（用于安装包展示）。
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '未知';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * 获取品牌折算月价最低的有效套餐（不把缺失套餐当成 ¥0）。
 */
export function getLowestMonthlyPlan(plans: Plan[]): { plan: Plan; monthlyCny: number } | null {
  if (!plans || plans.length === 0) return null;
  let best: { plan: Plan; monthlyCny: number } | null = null;
  for (const plan of plans) {
    if (!Number.isFinite(plan.cyclePriceCny) || !Number.isFinite(plan.cycleMonths) || plan.cycleMonths <= 0) continue;
    const { monthlyCny } = calculateMonthlyPrice(plan);
    if (!best || monthlyCny < best.monthlyCny) {
      best = { plan, monthlyCny };
    }
  }
  return best;
}

/**
 * 基于真实字段进行筛选与匹配，明确输出「匹配原因」与「待确认/未知项」，绝不编造结论。
 */
export function matchBrands(brands: Brand[], criteria: MatchCriteria): MatchResult[] {
  const results: MatchResult[] = [];
  for (const brand of brands) {
    const reasons: string[] = [];
    const unknowns: string[] = [];
    let excluded = false;

    if (criteria.onlyVerified) {
      if (brand.verificationStatus === '已核实' || brand.verificationStatus === '本站亲测') {
        reasons.push(`核验状态为「${brand.verificationStatus}」`);
      } else {
        excluded = true;
      }
    }

    if (criteria.platform && criteria.platform !== 'all') {
      const target = criteria.platform.toLowerCase();
      const compat = brand.compatibility.filter((c) => c.platform.toLowerCase().includes(target));
      if (compat.length > 0) {
        const statuses = Array.from(new Set(compat.map((c) => c.status))).join('、');
        reasons.push(`包含 ${criteria.platform} 平台兼容记录（${statuses}）`);
        if (compat.some((c) => c.status === '待核实' || c.status === '冲突')) {
          unknowns.push(`${criteria.platform} 适配状态仍待核实`);
        }
      } else {
        unknowns.push(`缺少 ${criteria.platform} 平台专项兼容记录`);
      }
    }

    if (criteria.protocol && criteria.protocol !== 'all') {
      const target = criteria.protocol.toLowerCase();
      if (brand.protocols.some((p) => p.toLowerCase() === target)) {
        reasons.push(`资料列出支持协议：${criteria.protocol}`);
      } else if (brand.protocols.length === 0) {
        unknowns.push('协议信息未提供');
      } else {
        excluded = true;
      }
    }

    const lowest = getLowestMonthlyPlan(brand.plans);
    if (typeof criteria.maxMonthlyCny === 'number' && criteria.maxMonthlyCny > 0) {
      if (!lowest) {
        unknowns.push('缺少公开套餐价格数据，无法判断是否在预算内');
      } else if (lowest.monthlyCny <= criteria.maxMonthlyCny) {
        reasons.push(`最低折月约 ¥${lowest.monthlyCny.toFixed(2)}（${lowest.plan.cycleLabel}实付 ¥${lowest.plan.firstPaymentTotalCny.toFixed(2)}），符合预算上限 ¥${criteria.maxMonthlyCny}`);
      } else {
        excluded = true;
      }
    }

    if (typeof criteria.minTrafficGb === 'number' && criteria.minTrafficGb > 0) {
      if (brand.plans.length === 0) {
        unknowns.push('缺少公开流量规格，无法核对月流量');
      } else {
        const hasEnough = brand.plans.some(
          (p) => trafficToDecimalGbApprox(p.trafficAmount, p.trafficUnit).approxGb >= criteria.minTrafficGb!
        );
        if (hasEnough) {
          reasons.push(`存在标称流量 ≥ ${criteria.minTrafficGb} GB（含 GiB 换算说明）的套餐`);
        } else {
          excluded = true;
        }
      }
    }

    if (brand.verificationStatus === '待核实') {
      unknowns.push('品牌整体资料仍标注为「待核实」');
    }
    if (!brand.disclosure.hasAffiliate && brand.disclosure.relationship === '待确认') {
      unknowns.push('商业关联关系待确认');
    }

    if (!excluded) {
      results.push({ brand, lowestMonthlyPlan: lowest, reasons, unknowns });
    }
  }

  return results.sort((a, b) => {
    if (a.brand.isEditorialPick !== b.brand.isEditorialPick) {
      return a.brand.isEditorialPick ? -1 : 1;
    }
    return a.brand.editorialOrder - b.brand.editorialOrder;
  });
}

/**
 * 检查字符串是否疑似包含私有订阅令牌或敏感鉴权参数。
 */
export function detectSensitiveToken(text: string): string | null {
  const patterns: Array<{ label: string; regex: RegExp }> = [
    { label: 'token 参数', regex: /[?&](?:token|access_token|auth_token|api_key)=([a-zA-Z0-9._-]{8,})/i },
    { label: 'sub 订阅令牌参数', regex: /[?&]sub=([a-zA-Z0-9._-]{8,})/i },
    { label: 'auth 参数', regex: /[?&]auth=([a-zA-Z0-9._-]{8,})/i },
    { label: 'Bearer 凭证', regex: /Bearer\s+[a-zA-Z0-9._-]{16,}/i },
  ];
  for (const p of patterns) {
    if (p.regex.test(text)) return p.label;
  }
  return null;
}

export function formatCycleOptions(p: Plan): string {
  if (!p.cycleOptions || p.cycleOptions.length === 0) return `¥${p.cyclePriceCny}（${p.cycleLabel}）`;
  return p.cycleOptions.map((o) => `${o.cycleLabel} ¥${o.priceCny}`).join(' · ');
}

export function getAmortizedHint(p: Plan): string {
  if (p.category === 'oneTime') return '不限时按量';
  if (!p.cycleOptions || p.cycleOptions.length === 0) {
    return `约 ¥${(p.cyclePriceCny / Math.max(1, p.cycleMonths)).toFixed(2)}/月`;
  }
  const annual = p.cycleOptions.find((o) => o.cycleMonths === 12);
  if (annual) return `年付折合每月约 ¥${(annual.priceCny / 12).toFixed(2)}`;
  const first = p.cycleOptions[0];
  return `折合每月约 ¥${(first.priceCny / Math.max(1, first.cycleMonths)).toFixed(2)}`;
}
