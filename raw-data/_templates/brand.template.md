---
id: example-brand
slug: example-brand
name: 示例品牌名（复制本文件到 raw-data/brands/ 后填写）
logo: /images/brands/example-brand.webp
website: https://example.com
affiliateUrl: ""
isEditorialPick: false
editorialOrder: 100
tagline: 一句话客观描述该服务的定位与已知特点
protocols:
  - Trojan
  - Shadowsocks
lineTypes:
  - 中转
clients:
  - FlClash
  - Mihomo
subscriptionType: 通用订阅
regions:
  - 香港
  - 日本
  - 新加坡
paymentMethods:
  - 支付宝
supportChannels:
  - 工单
refundPolicy: 待核实
verificationStatus: 待核实
verifiedAt: 2026-12-29
sources:
  - label: 服务商官网套餐页
    url: https://example.com/pricing
    checkedAt: 2026-12-29
disclosure:
  relationship: 无商业关联
  hasAffiliate: false
  isSelfOperated: false
  note: 填写实际推广/返佣/自营或赞助关系，不可隐瞒。
plans:
  - id: basic-monthly
    name: 基础月付
    cycleLabel: 月付
    cycleMonths: 1
    cyclePriceCny: 20
    firstPaymentTotalCny: 20
    trafficAmount: 100
    trafficUnit: GB
    validityNote: 当月有效，按账单日重置
    deviceLimit: 3
    rateMultiplier: "1x 默认倍率（以官网说明为准）"
    promoNote: ""
    verificationStatus: 待核实
compatibility:
  - client: FlClash
    platform: Windows / Android / macOS / Linux
    configType: Clash/Mihomo YAML 订阅
    status: 待核实
    source: 服务商说明或实际导入测试记录
    checkedAt: 2026-12-29
    limitations: 未核实的平台或协议请明确说明限制。
pros:
  - 填写有证据支持的优点
cons:
  - 填写客观限制或不足
faqs:
  - q: 该服务支持 FlClash 订阅导入吗？
    a: 请根据真实核验结果填写，说明是否需要转换或使用原生 YAML 订阅。
changelog:
  - date: 2026-12-29
    summary: 建档并等待核验
---

在此处填写该品牌的补充说明、核验过程及使用注意事项。

注意：切勿在正文中粘贴任何含真实令牌（token/sub/auth）的私有订阅地址。
