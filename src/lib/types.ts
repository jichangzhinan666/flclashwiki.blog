export type VerificationStatus =
  | '已核实'
  | '服务商声明'
  | '用户提供记录'
  | '本站亲测'
  | '待核实'
  | '冲突';

export type TrafficUnit = 'GB' | 'GiB' | 'TB' | 'TiB';
export type SpeedUnit = 'Mbps' | 'MB/s' | 'ms' | '%';

export type PlanCategory = 'periodic' | 'annualMini' | 'oneTime' | 'custom';

export interface SourceRef {
  label: string;
  url: string;
  checkedAt?: string;
  note?: string;
}

export interface DisclosureRecord {
  relationship: '无商业关联' | '推广返佣' | '赞助合作' | '自营关联' | '待确认';
  hasAffiliate: boolean;
  isSelfOperated: boolean;
  note: string;
}

export interface CyclePriceOption {
  cycleLabel: string;
  cycleMonths: number;
  priceCny: number;
}

export interface Plan {
  id: string;
  brandSlug: string;
  name: string;
  category?: PlanCategory;
  cycleLabel: string;
  cycleMonths: number;
  cyclePriceCny: number;
  firstPaymentTotalCny: number;
  cycleOptions?: CyclePriceOption[];
  trafficAmount: number;
  trafficUnit: TrafficUnit;
  validityNote: string;
  deviceLimit?: number | string;
  rateMultiplier?: string;
  promoNote?: string;
  rawLine?: string;
  verificationStatus: VerificationStatus;
}

export interface CompatibilityRecord {
  brandSlug: string;
  client: string;
  platform: string;
  configType: string;
  status: VerificationStatus;
  source: string;
  checkedAt: string;
  limitations?: string;
}

export interface TestMetric {
  label: string;
  value: number | null;
  unit: SpeedUnit;
}

export interface TestEvidence {
  id: string;
  brandSlug: string;
  image: string;
  caption: string;
  testedAt: string;
  timezone: string;
  location: string;
  isp: string;
  localBandwidth: string;
  node: string;
  metrics: TestMetric[];
  sourceType: '本站亲测' | '用户提供记录' | '服务商声明' | '第三方公开记录';
  verificationStatus: VerificationStatus;
  redactionConfirmed: boolean;
  sampleConditions: string;
  limitations: string;
}

export interface BrandChangelogItem {
  date: string;
  summary: string;
}

export interface Brand {
  id: string;
  rank?: number;
  slug: string;
  name: string;
  englishName?: string;
  founded?: string;
  logo?: string;
  website: string;
  affiliateUrl?: string;
  isEditorialPick: boolean;
  editorialOrder: number;
  tagline: string;
  positioning?: string;
  maxAdvantage?: string;
  verdict?: string;
  fitFor?: string;
  notFitFor?: string;
  firstBuyAdvice?: string;
  protocols: string[];
  lineTypes: string[];
  lineSummary?: string;
  nodeCount?: string;
  regionSummary?: string;
  regionBreakdown?: string;
  multiplier?: string;
  clients: string[];
  deviceLimit?: string;
  supportedOs?: string;
  subscriptionType: string;
  subscriptionAcquisition?: string;
  clashSupported?: boolean;
  downloadChannel?: string;
  regions: string[];
  trafficRules?: string[];
  longCycleNotes?: string[];
  streaming?: string[];
  aiTools?: string[];
  streamingNote?: string;
  promoCode?: string;
  promoDiscount?: string;
  promoApplicable?: string;
  promoExcluded?: string;
  promoMethod?: string;
  paymentMethods: string[];
  supportChannels: string[];
  supportHours?: string;
  refundPolicy: string;
  refundCategory?: '支持退款' | '不支持退款' | '需联系客服' | '未公开';
  trialPolicy?: string;
  antiScamNote?: string;
  purchaseSteps?: string[];
  verificationStatus: VerificationStatus;
  verifiedAt: string;
  updatedAt?: string;
  verificationBasis?: string;
  sources: SourceRef[];
  disclosure: DisclosureRecord;
  plans: Plan[];
  compatibility: CompatibilityRecord[];
  pros: string[];
  cons: string[];
  faqs: Array<{ q: string; a: string }>;
  changelog: BrandChangelogItem[];
  bodyMarkdown: string;
}

export interface NormalizedDatasetMeta {
  importedAt: string;
  sourceFile?: string;
  sourceVerifiedAt?: string;
  sourceUpdatedAt?: string;
  sourceCount: number;
  planCount?: number;
  testCount: number;
  status: 'awaiting-user-data' | 'ready';
  note: string;
}

export interface PlatformAsset {
  arch: string;
  format: string;
  filename: string;
  sizeBytes: number;
  downloadUrl: string;
  note: string;
}

export interface PlatformRelease {
  id: 'windows' | 'macos' | 'android' | 'linux' | 'ios';
  name: string;
  shortName: string;
  supported: boolean;
  minVersion?: string;
  summary: string;
  installNotes: string[];
  extraChannels?: Array<{ label: string; value: string; url?: string; isCommand?: boolean }>;
  assets: PlatformAsset[];
  guideSlug?: string;
  guideLabel?: string;
}

export interface PlatformsData {
  repoUrl: string;
  legacyRepoUrl: string;
  officialSite: string;
  license: string;
  latestTag: string;
  publishedAt: string;
  publishedAtUtc?: string;
  publishedNote?: string;
  changelogUrl?: string;
  releasesLatestUrl?: string;
  verifiedAt: string;
  releaseUrl: string;
  sha256SumsUrl: string;
  coreNote: string;
  platforms: PlatformRelease[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  en?: string;
  category: string;
  summary: string;
  guideSlug?: string;
}

export interface FaqItem {
  id: string;
  topic: string;
  question: string;
  answer: string;
  relatedUrl?: string;
  relatedLabel?: string;
}

export interface ChangelogEntry {
  date: string;
  version: string;
  type: '上线' | '核验' | '勘误' | '内容';
  title: string;
  details: string[];
}

export interface MatchCriteria {
  platform?: string;
  maxMonthlyCny?: number;
  minTrafficGb?: number;
  protocol?: string;
  onlyVerified?: boolean;
}

export interface MatchResult {
  brand: Brand;
  lowestMonthlyPlan: {
    plan: Plan;
    monthlyCny: number;
  } | null;
  reasons: string[];
  unknowns: string[];
}
