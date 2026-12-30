import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateMonthlyPrice,
  trafficToDecimalGbApprox,
  formatSpeedComparison,
  getLowestMonthlyPlan,
  matchBrands,
  detectSensitiveToken,
} from '../src/lib/pricing.ts';
import { parseBrandMarkdown } from './import-data.mjs';

test('calculateMonthlyPrice keeps monthly amortization distinct from cycle total', () => {
  const res = calculateMonthlyPrice({
    cycleLabel: '年付',
    cycleMonths: 12,
    cyclePriceCny: 240,
    firstPaymentTotalCny: 216,
  });
  assert.equal(res.monthlyCny, 20);
  assert.equal(res.firstPaymentTotalCny, 216);
  assert.equal(res.displayMonthly, '¥20.00/月');
  assert.equal(res.displayTotal, '¥216.00（年付实付）');
});

test('trafficToDecimalGbApprox preserves GB vs GiB distinction', () => {
  const gb = trafficToDecimalGbApprox(100, 'GB');
  const gib = trafficToDecimalGbApprox(100, 'GiB');
  assert.equal(gb.isBinary, false);
  assert.equal(gb.approxGb, 100);
  assert.equal(gib.isBinary, true);
  assert.ok(gib.approxGb > 107 && gib.approxGb < 108);
});

test('formatSpeedComparison converts Mbps and MB/s accurately', () => {
  assert.equal(formatSpeedComparison(80, 'Mbps'), '80 Mbps（理论约 10.00 MB/s）');
  assert.equal(formatSpeedComparison(12.5, 'MB/s'), '12.5 MB/s（理论约 100.0 Mbps）');
});

test('matchBrands explains matches and unknowns without fabricating claims (in-memory fixture)', () => {
  const syntheticBrands = [
    {
      id: 'fixture-a',
      slug: 'fixture-a',
      name: 'Fixture A',
      website: 'https://example.com',
      isEditorialPick: false,
      editorialOrder: 10,
      tagline: 'Synthetic test fixture only',
      protocols: ['Trojan'],
      lineTypes: ['中转'],
      clients: ['FlClash'],
      subscriptionType: '通用订阅',
      regions: ['香港'],
      paymentMethods: ['支付宝'],
      supportChannels: ['工单'],
      refundPolicy: '待核实',
      verificationStatus: '已核实',
      verifiedAt: '2026-12-29',
      sources: [],
      disclosure: { relationship: '无商业关联', hasAffiliate: false, isSelfOperated: false, note: 'Test' },
      plans: [
        {
          id: 'p1',
          brandSlug: 'fixture-a',
          name: '入门',
          cycleLabel: '月付',
          cycleMonths: 1,
          cyclePriceCny: 18,
          firstPaymentTotalCny: 18,
          trafficAmount: 120,
          trafficUnit: 'GB',
          validityNote: '当月有效',
          verificationStatus: '已核实',
        },
      ],
      compatibility: [
        {
          brandSlug: 'fixture-a',
          client: 'FlClash',
          platform: 'Windows / Android',
          configType: 'YAML',
          status: '已核实',
          source: 'Test',
          checkedAt: '2026-12-29',
        },
      ],
      pros: [],
      cons: [],
      faqs: [],
      changelog: [],
      bodyMarkdown: '',
    },
  ];
  assert.equal(getLowestMonthlyPlan([]), null);
  const matched = matchBrands(syntheticBrands, {
    platform: 'Windows',
    maxMonthlyCny: 20,
    minTrafficGb: 100,
    protocol: 'Trojan',
    onlyVerified: true,
  });
  assert.equal(matched.length, 1);
  assert.ok(matched[0].reasons.length >= 3);
});

test('detectSensitiveToken catches leaked subscription tokens', () => {
  assert.ok(detectSensitiveToken('https://sub.example.com/api/v1?token=abcdef1234567890'));
  assert.ok(detectSensitiveToken('https://sub.example.com/link?sub=xyz987654321'));
  assert.equal(detectSensitiveToken('https://varnexa.lingdongaff.com/#/?code=LUCcoYub'), null);
});

test('parseBrandMarkdown parses nested plans and disclosure frontmatter cleanly', () => {
  const sampleMd = `---
id: sample-test
slug: sample-test
name: 仅测试用
website: https://example.com
isEditorialPick: true
editorialOrder: 1
protocols:
  - Trojan
disclosure:
  relationship: 无商业关联
  hasAffiliate: false
  isSelfOperated: false
  note: 测试说明
plans:
  - id: p1
    name: 基础包
    cycleLabel: 季付
    cycleMonths: 3
    cyclePriceCny: 60
    firstPaymentTotalCny: 54
    trafficAmount: 100
    trafficUnit: GiB
    verificationStatus: 已核实
---
正文说明。
`;
  const parsed = parseBrandMarkdown(sampleMd, 'sample-test.md');
  assert.equal(parsed.slug, 'sample-test');
  assert.equal(parsed.plans[0].trafficUnit, 'GiB');
});

test('imported 20-brand dataset matches verified source counts and exact naming', () => {
  const brandsPath = path.join(process.cwd(), 'src', 'data', 'normalized', 'brands.json');
  const brands = JSON.parse(fs.readFileSync(brandsPath, 'utf8'));
  assert.equal(brands.length, 20);
  const ld = brands.find((b) => b.slug === 'lingdongyun');
  assert.ok(ld);
  assert.equal(ld.promoCode, 'ld888');
  assert.ok(ld.affiliateUrl.includes('LUCcoYub'));
  const sx = brands.find((b) => b.slug === 'shenxing');
  assert.ok(sx);
  assert.equal(sx.name, '神行加速');
  assert.equal(sx.promoCode, 'sx0077');
  assert.ok(sx.protocols.includes('VLESS'));
  const fv = brands.find((b) => b.slug === 'flyv');
  assert.ok(fv);
  assert.ok(fv.plans.some((p) => p.trafficUnit === 'TB' && p.trafficAmount === 1.8));
});
