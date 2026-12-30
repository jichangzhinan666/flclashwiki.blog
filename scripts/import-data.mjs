import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const RAW_SOURCE_MD = path.join(ROOT, 'raw-data', 'source', '机场资料库_前20家_2026-12-23.md');
const RAW_BRANDS_DIR = path.join(ROOT, 'raw-data', 'brands');
const RAW_TESTS_DIR = path.join(ROOT, 'raw-data', 'tests');
const OUT_DIR = path.join(ROOT, 'src', 'data', 'normalized');

fs.mkdirSync(OUT_DIR, { recursive: true });

const SLUG_MAP = {
  灵动云: 'lingdongyun',
  暮光加速: 'twilight',
  微风网络: 'breezenet',
  飞猫云: 'flycat',
  大佬云: 'dalaoyun',
  飞V: 'flyv',
  浪网: 'wavenet',
  隐形人: 'invisible',
  梯子云: 'laddercloud',
  无忧连接: 'wuyoulink',
  Firefly: 'firefly',
  全球云: 'quanqiucloud',
  唯兔云: 'onlyrabbit',
  灵猫网络: 'civetnet',
  跨界云: 'kuajie',
  闪跃: 'flashleap',
  Sogo云: 'sogocloud',
  星岛梦: 'stardream',
  光速云: 'lightspeed',
  神行加速: 'shenxing',
};

const CYCLE_MONTHS = {
  月付: 1,
  季付: 3,
  半年付: 6,
  年付: 12,
  两年付: 24,
  二年付: 24,
  三年付: 36,
};

function clean(str) {
  return String(str || '').trim();
}

function extractField(block, labels) {
  for (const label of labels) {
    const m = block.match(new RegExp(`^- ${label}：(.+)$`, 'm'));
    if (m) return clean(m[1]);
  }
  return '';
}

function extractSection(block, headingPattern) {
  const lines = block.split('\n');
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (headingPattern.test(lines[i].trim())) {
      start = i + 1;
      // skip underline ----
      if (start < lines.length && /^-{5,}$/.test(lines[start].trim())) start++;
      break;
    }
  }
  if (start === -1) return '';
  let end = lines.length;
  for (let i = start; i < lines.length; i++) {
    if (i + 1 < lines.length && /^-{5,}$/.test(lines[i + 1].trim()) && lines[i].trim().length > 0) {
      end = i;
      break;
    }
    if (i + 1 < lines.length && /^={5,}$/.test(lines[i + 1].trim()) && lines[i].trim().length > 0) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join('\n').trim();
}

function parseProtocols(raw) {
  if (!raw) return [];
  const known = ['VLESS', 'Shadowsocks', 'Trojan', 'Hysteria2', 'VMess', 'TUIC', 'AnyTLS'];
  const found = [];
  for (const k of known) {
    if (new RegExp(k, 'i').test(raw)) found.push(k);
  }
  if (found.length) return found;
  return raw.split(/[、,，/]/).map(clean).filter(Boolean);
}

function parseLineTypes(raw) {
  if (!raw) return [];
  const types = [];
  if (/IEPL/i.test(raw)) types.push('IEPL 专线');
  if (/IPLC/i.test(raw)) types.push('IPLC 专线');
  if (/BGP/i.test(raw)) types.push('BGP 优化');
  if (/直连/.test(raw) && types.length === 0) types.push('含直连');
  if (types.length === 0) types.push(raw.slice(0, 24));
  return Array.from(new Set(types));
}

function parseTraffic(text) {
  const m = text.match(/(\d+(?:\.\d+)?)\s*(TB|TiB|GB|GiB)(?:\s*\/\s*月)?/i);
  if (!m) return { amount: 0, unit: 'GB' };
  const rawUnit = m[2].toUpperCase();
  const unit = rawUnit === 'TB' ? 'TB' : rawUnit === 'TIB' ? 'TiB' : rawUnit === 'GIB' ? 'GiB' : 'GB';
  return { amount: Number(m[1]), unit };
}

function parseCycleOptions(text) {
  const opts = [];
  const re = /(月付|季付|半年付|年付|两年付|二年付|三年付)\s*¥\s*(\d+(?:\.\d+)?)/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const label = m[1] === '二年付' ? '两年付' : m[1];
    opts.push({
      cycleLabel: label,
      cycleMonths: CYCLE_MONTHS[label] || 1,
      priceCny: Number(m[2]),
    });
  }
  // Handle single "¥25/月" or "¥99/年" style
  if (opts.length === 0) {
    const singleM = text.match(/¥\s*(\d+(?:\.\d+)?)\s*\/\s*(月|季|半年|年)/);
    if (singleM) {
      const map = { 月: ['月付', 1], 季: ['季付', 3], 半年: ['半年付', 6], 年: ['年付', 12] };
      const pair = map[singleM[2]] || ['月付', 1];
      opts.push({ cycleLabel: pair[0], cycleMonths: pair[1], priceCny: Number(singleM[1]) });
    }
  }
  return opts;
}

function parsePlansFromSection(secText, slug, multiplier, deviceLimit) {
  const plans = [];
  const longCycleNotes = [];
  const lines = secText.split('\n');
  let mode = '';
  const planByName = new Map();

  for (const rawLine of lines) {
    const t = rawLine.trim();
    if (/^- 周期套餐：/.test(t)) { mode = 'periodic'; continue; }
    if (/^- 长周期/.test(t)) { mode = 'longCycle'; continue; }
    if (/^- 年付/.test(t)) { mode = 'annualMini'; continue; }
    if (/^- (?:不限时|永久|单次|按量)/.test(t)) { mode = 'oneTime'; continue; }
    if (/^- (?:独享|定制|专线定制|企业定制)/.test(t)) { mode = 'custom'; continue; }
    if (/^- [^：]+：/.test(t) && !rawLine.startsWith('  - ')) { mode = ''; continue; }

    if (!rawLine.startsWith('  - ')) continue;
    const itemText = rawLine.replace(/^  - /, '').trim();

    if (mode === 'longCycle') {
      // Check if it attaches cycle prices to an existing periodic plan (like 飞V)
      const attachMatch = itemText.match(/^([^：]+)：(.+)$/);
      if (attachMatch && planByName.has(clean(attachMatch[1]))) {
        const extraOpts = parseCycleOptions(attachMatch[2]);
        const target = planByName.get(clean(attachMatch[1]));
        if (target && extraOpts.length > 0) {
          target.cycleOptions = [...(target.cycleOptions || []), ...extraOpts];
          continue;
        }
      }
      longCycleNotes.push(itemText);
      continue;
    }

    if (!mode) continue;

    const kv = itemText.match(/^([^：]+)：(.+)$/);
    if (!kv) continue;
    const name = clean(kv[1]);
    const rest = clean(kv[2]);
    const traffic = parseTraffic(rest);
    const opts = parseCycleOptions(rest);

    let cycleLabel = '月付';
    let cycleMonths = 1;
    let cyclePriceCny = 0;
    let validityNote = '以服务商结算页说明为准';

    if (mode === 'oneTime') {
      const priceM = rest.match(/¥\s*(\d+(?:\.\d+)?)/);
      cycleLabel = '一次性';
      cycleMonths = 1;
      cyclePriceCny = priceM ? Number(priceM[1]) : 0;
      validityNote = '不限时，用完为止（详见流量规则）';
    } else if (mode === 'annualMini') {
      const priceM = rest.match(/¥\s*(\d+(?:\.\d+)?)/);
      cycleLabel = '年付';
      cycleMonths = 12;
      cyclePriceCny = priceM ? Number(priceM[1]) : 0;
      validityNote = rest.includes('30 天') ? '每 30 天刷新流量' : '年付按周期刷新流量';
    } else if (opts.length > 0) {
      const monthly = opts.find((o) => o.cycleMonths === 1) || opts[0];
      cycleLabel = monthly.cycleLabel;
      cycleMonths = monthly.cycleMonths;
      cyclePriceCny = monthly.priceCny;
      validityNote = mode === 'custom' ? '独享定制周期套餐（交付与细节以客服确认为准）' : '周期套餐按月/周期刷新，未用完不结转';
    } else {
      const priceM = rest.match(/¥\s*(\d+(?:\.\d+)?)/);
      cyclePriceCny = priceM ? Number(priceM[1]) : 0;
      cycleLabel = rest.includes('/年') ? '年付' : '月付';
      cycleMonths = cycleLabel === '年付' ? 12 : 1;
    }

    if (cyclePriceCny <= 0) continue;

    const plan = {
      id: `${slug}-${mode}-${plans.length + 1}`,
      brandSlug: slug,
      name,
      category: mode,
      cycleLabel,
      cycleMonths,
      cyclePriceCny,
      firstPaymentTotalCny: cyclePriceCny,
      cycleOptions: opts.length > 0 ? opts : [{ cycleLabel, cycleMonths, priceCny: cyclePriceCny }],
      trafficAmount: traffic.amount,
      trafficUnit: traffic.unit,
      validityNote,
      deviceLimit: deviceLimit || '以套餐说明为准',
      rateMultiplier: multiplier || '以节点标注为准',
      rawLine: rest,
      verificationStatus: '已核实',
    };
    plans.push(plan);
    if (mode === 'periodic') planByName.set(name, plan);
  }

  return { plans, longCycleNotes };
}

function parseFaqs(faqSection) {
  const faqs = [];
  const parts = faqSection.split(/^### /m).slice(1);
  for (const part of parts) {
    const lines = part.split('\n');
    const q = clean(lines[0]);
    const a = clean(lines.slice(1).join(' ').replace(/\s+/g, ' '));
    if (q && a) faqs.push({ q, a });
  }
  return faqs;
}

function classifyRefund(text) {
  if (!text) return '未公开';
  if (/不支持退款/.test(text) && !/特殊商品/.test(text)) return '不支持退款';
  if (/支持不满意退款|可以申请退款|提供退款/.test(text)) return '支持退款';
  if (/没有公开|未公开|未见正式/.test(text)) return '未公开';
  return '需联系客服';
}

function parseBulletList(sectionText, prefixFilter) {
  const items = [];
  for (const line of sectionText.split('\n')) {
    const t = line.trim();
    if (t.startsWith('- ')) {
      const val = clean(t.slice(2));
      if (!prefixFilter || prefixFilter(val)) items.push(val);
    }
  }
  return items;
}

function parseNumberedList(sectionText) {
  const items = [];
  for (const line of sectionText.split('\n')) {
    const m = line.trim().match(/^\d+\.\s+(.+)$/);
    if (m) items.push(clean(m[1]));
  }
  return items;
}

function parseRegionsList(raw) {
  if (!raw) return [];
  const stripped = raw.replace(/，?共.*$/, '').replace(/等$/, '');
  return stripped
    .split(/[、,，]/)
    .map((s) => s.replace(/（.*?）/g, '').trim())
    .filter((s) => s && s.length <= 10);
}

function parseSourceDatabase(rawText) {
  const text = rawText.replace(/\r\n/g, '\n');
  const blocks = text.split(/\n(?=[^\n]+\n={10,}\n)/).slice(1);
  const brands = [];

  blocks.forEach((block, index) => {
    const rank = index + 1;
    const rawName = extractField(block, ['中文名']);
    if (!rawName) return;
    const name = rawName === '神行云' ? '神行加速' : rawName;
    const slug = SLUG_MAP[name];
    if (!slug) {
      throw new Error(`未配置 slug 映射的品牌：${name}（排名 #${rank}）`);
    }

    const englishName = extractField(block, ['英文品牌', '英文名']);
    const founded = extractField(block, ['成立时间']);
    const affiliateUrl = extractField(block, ['推广链接']);
    const positioning = extractField(block, ['品牌定位']);
    const maxAdvantage = extractField(block, ['最大优势']);

    // Dates from 资料核实 line
    const verifyLine = (block.match(/^资料核实：(.+)$/m) || [])[1] || '';
    const verifiedAt = (verifyLine.match(/(\d{4}-\d{2}-\d{2})\s*核对/) || [])[1] || '2026-12-09';
    const updatedAt = (verifyLine.match(/更新日期：(\d{4}-\d{2}-\d{2})/) || [])[1] || '2026-12-23';

    // Verdict block
    const verdict = extractField(block, ['一句话结论']);
    const fitFor = extractField(block, ['适合谁']);
    const notFitFor = extractField(block, ['不太适合谁']);
    const firstBuyAdvice = extractField(block, ['第一次买怎么选']);

    // Section 2: Lines & Nodes
    const lineSec = extractSection(block, /^二、/);
    const regionSummary = extractField(lineSec, ['节点地区']);
    const regionBreakdown = extractField(lineSec, ['各地区节点数']);
    const lineTypeRaw = extractField(lineSec, ['线路类型', '线路特点', '线路']) || '';
    const lineFeaturesRaw = extractField(lineSec, ['线路特点']);
    const protocolRaw = extractField(lineSec, ['协议']) || lineFeaturesRaw || lineTypeRaw;
    const multiplier = extractField(lineSec, ['倍率']);
    const nodeCountMatch = (regionSummary + ' ' + lineSec).match(/(\d+\+?\s*个节点)/);

    const protocols = parseProtocols(protocolRaw);
    const lineTypes = parseLineTypes(lineTypeRaw || lineFeaturesRaw ? `${lineTypeRaw} ${lineFeaturesRaw}` : lineSec);
    const lineSummaryFallback = lineSec.includes('各地区线路类型')
      ? '香港/台湾 IEPL 专线，日本/新加坡 IPLC / IEPL 专线，美国 BGP 直连优化'
      : lineSec.includes('按套餐档位')
        ? '初阶基础中转 → 中阶 BGP 优化中转 → 高阶 IEPL 专线 → 顶阶企业级专线集群'
        : '专线优化线路（详见原资料）';
    const regions = parseRegionsList(regionSummary);

    // Section 3: Plans
    const planSec = extractSection(block, /^三、/);
    const deviceLimit = extractField(block, ['设备数']);
    const { plans, longCycleNotes } = parsePlansFromSection(planSec, slug, multiplier, deviceLimit);

    // Section 4: Traffic rules
    const trafficSec = extractSection(block, /^四、/);
    const trafficRules = parseBulletList(trafficSec);

    // Section 5: Devices & Clients
    const devSec = extractSection(block, /^五、/);
    const supportedOs = extractField(devSec, ['支持系统']);
    const clashRaw = extractField(devSec, ['可导入 Clash']);
    const subscriptionAcquisition = extractField(devSec, ['订阅链接获取']);
    const downloadChannel = extractField(devSec, ['下载渠道']);
    const clashSupported = clashRaw ? /支持/.test(clashRaw) : true;

    // Section 6: Streaming & AI
    const streamSec = extractSection(block, /^六、/);
    const streamingRaw = extractField(streamSec, ['流媒体']);
    const aiRaw = extractField(streamSec, ['AI 工具', 'AI']);
    const streamingNote = extractField(streamSec, ['说明']) || '速度、稳定性及流媒体、AI 工具的可用性不作持续保证，以实测为准';
    const streaming = streamingRaw ? streamingRaw.split(/[、,，]/).map(clean).filter(Boolean) : [];
    const aiTools = aiRaw ? aiRaw.split(/[、,，]/).map(clean).filter(Boolean) : [];

    // Section 7: Promo
    const promoSec = extractSection(block, /^七、/);
    const promoCode = extractField(promoSec, ['优惠码']);
    const promoDiscount = extractField(promoSec, ['折扣']);
    const promoApplicable = extractField(promoSec, ['适用套餐']);
    const promoExcluded = extractField(promoSec, ['不适用']);
    const promoMethod = extractField(promoSec, ['使用方法']);

    // Section 8: Support & Refund
    const supportSec = extractSection(block, /^八、/);
    const supportChannelsRaw = extractField(supportSec, ['客服渠道']);
    const supportHours = extractField(supportSec, ['客服时间']);
    const refundPolicy = extractField(supportSec, ['退款']) || '退款条款请以平台结算页或客服答复为准';
    const trialPolicy = extractField(supportSec, ['试用']) || '是否支持试用请咨询客服';
    const paymentRaw = extractField(supportSec, ['付款方式']);
    const antiScamNote = extractField(supportSec, ['防骗提醒']);

    // Section 9: Purchase flow
    const flowSec = extractSection(block, /^九、/);
    const purchaseSteps = parseNumberedList(flowSec);

    // FAQs
    const faqSec = extractSection(block, /常见问题$/);
    const faqs = parseFaqs(faqSec);

    // Keep exact 1-2 cons strictly from 不太适合谁
    const cons = notFitFor
      ? notFitFor.split(/[；;]/).map(clean).filter(Boolean).slice(0, 2)
      : [];
    const pros = [];
    if (verdict) pros.push(verdict);
    if (maxAdvantage && maxAdvantage.length <= 80) pros.push(maxAdvantage);
    else if (positioning) pros.push(positioning);

    const lowestPeriodic = plans
      .filter((p) => p.category === 'periodic')
      .sort((a, b) => a.cyclePriceCny / a.cycleMonths - b.cyclePriceCny / b.cycleMonths)[0];
    const tagline =
      positioning ||
      (lowestPeriodic
        ? `${lineTypes[0] || '专线'}，月付 ¥${lowestPeriodic.cyclePriceCny} 起（${lowestPeriodic.trafficAmount} ${lowestPeriodic.trafficUnit}/月）`
        : verdict);

    const clients = ['官方客户端'];
    if (clashSupported) clients.push('FlClash / Clash / Mihomo');

    brands.push({
      id: slug,
      rank,
      slug,
      name,
      englishName,
      founded,
      website: affiliateUrl,
      affiliateUrl,
      isEditorialPick: rank <= 6,
      editorialOrder: rank,
      tagline,
      positioning,
      maxAdvantage,
      verdict,
      fitFor,
      notFitFor,
      firstBuyAdvice,
      protocols,
      lineTypes,
      lineSummary: lineTypeRaw || lineFeaturesRaw || lineSummaryFallback,
      nodeCount: nodeCountMatch ? nodeCountMatch[1] : undefined,
      regionSummary,
      regionBreakdown,
      multiplier: multiplier || '以节点说明为准',
      clients,
      deviceLimit,
      supportedOs,
      subscriptionType: clashSupported ? '可导入 Clash / FlClash（需联系客服获取或开通）' : '仅官方客户端',
      subscriptionAcquisition,
      clashSupported,
      downloadChannel,
      regions,
      trafficRules,
      longCycleNotes,
      streaming,
      aiTools,
      streamingNote,
      promoCode,
      promoDiscount,
      promoApplicable,
      promoExcluded,
      promoMethod,
      paymentMethods: paymentRaw ? paymentRaw.split(/[、,，；;]/).map(clean).filter(Boolean) : [],
      supportChannels: supportChannelsRaw ? supportChannelsRaw.split(/[、,，]/).map(clean).filter(Boolean) : [],
      supportHours,
      refundPolicy,
      refundCategory: classifyRefund(refundPolicy),
      trialPolicy,
      antiScamNote,
      purchaseSteps,
      verificationStatus: '已核实',
      verifiedAt,
      updatedAt,
      verificationBasis: verifyLine || `站长核实资料库（${verifiedAt} 核对，${updatedAt} 更新）`,
      sources: [
        {
          label: `${name} 站长核实品牌资料库`,
          url: affiliateUrl,
          checkedAt: verifiedAt,
          note: `更新日期 ${updatedAt}；含推广返佣链接`,
        },
      ],
      disclosure: {
        relationship: '推广返佣',
        hasAffiliate: true,
        isSelfOperated: false,
        note: `本页直达按钮为推广返佣链接（已添加 rel="sponsored noopener noreferrer"）。编辑收录顺序为 #${String(rank).padStart(2, '0')}，不代表客观测速排名；所有价格与优惠以服务商结算页为准。`,
      },
      plans,
      compatibility: [
        {
          brandSlug: slug,
          client: 'FlClash / Clash / Mihomo',
          platform: supportedOs || 'Windows / macOS / Android / iOS',
          configType: '兼容订阅（按客服指引获取或开通）',
          status: clashSupported ? '已核实' : '待核实',
          source: `站长核实资料库（${verifiedAt}）`,
          checkedAt: verifiedAt,
          limitations: subscriptionAcquisition || '购买后联系客服确认第三方客户端订阅获取方式。',
        },
      ],
      pros,
      cons,
      faqs,
      changelog: [
        { date: updatedAt, summary: '更新读者版品牌资料与核实记录（不含测速截图）' },
        { date: verifiedAt, summary: '完成价格、套餐与品牌核心字段核对' },
      ],
      bodyMarkdown: '',
    });
  });

  return brands;
}

/**
 * 兼容单品牌 Markdown Frontmatter 解析（保留现有单测与未来单文件扩充能力）
 */
function parseSimpleYaml(yamlText) {
  const lines = yamlText.replace(/\r\n/g, '\n').split('\n');
  const root = {};
  const stack = [{ indent: -1, container: root, key: null }];

  function parseScalar(raw) {
    const val = raw.trim();
    if (val === '' || val === 'null' || val === '~') return null;
    if (val === 'true') return true;
    if (val === 'false') return false;
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) return val.slice(1, -1);
    if (val === '[]') return [];
    if (val === '{}') return {};
    if (/^-?\d+(\.\d+)?$/.test(val)) return Number(val);
    return val;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const indent = line.match(/^ */)[0].length;
    const trimmed = line.trim();
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1];

    if (trimmed.startsWith('- ')) {
      const rest = trimmed.slice(2).trim();
      let arr = parent.container;
      if (!Array.isArray(arr) && parent.key && Array.isArray(parent.container[parent.key])) arr = parent.container[parent.key];
      else if (!Array.isArray(arr)) continue;

      const kvMatch = rest.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
      if (kvMatch) {
        const obj = {};
        obj[kvMatch[1]] = kvMatch[2] === '' ? null : parseScalar(kvMatch[2]);
        arr.push(obj);
        stack.push({ indent, container: obj, key: kvMatch[1] });
      } else {
        arr.push(parseScalar(rest));
      }
    } else {
      const kvMatch = trimmed.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
      if (!kvMatch) continue;
      const k = kvMatch[1];
      const v = kvMatch[2];
      let target = parent.container;
      if (Array.isArray(target)) continue;
      if (v === '') {
        let nextLine = '';
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].trim() && !lines[j].trim().startsWith('#')) { nextLine = lines[j]; break; }
        }
        if (nextLine && nextLine.trim().startsWith('- ')) {
          const arr = [];
          target[k] = arr;
          stack.push({ indent, container: arr, key: k });
        } else {
          const obj = {};
          target[k] = obj;
          stack.push({ indent, container: obj, key: k });
        }
      } else {
        target[k] = parseScalar(v);
      }
    }
  }
  return root;
}

export function parseBrandMarkdown(content, filename) {
  const normalized = content.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`品牌文件缺少有效的 YAML Frontmatter：${filename}`);
  const data = parseSimpleYaml(match[1]);
  const bodyMarkdown = (match[2] || '').trim();
  const slug = String(data.slug || path.basename(filename, '.md')).trim();

  const plans = Array.isArray(data.plans)
    ? data.plans.map((p, idx) => ({
        id: String(p.id || `${slug}-plan-${idx + 1}`),
        brandSlug: slug,
        name: String(p.name || '未命名套餐'),
        cycleLabel: String(p.cycleLabel || '月付'),
        cycleMonths: Number(p.cycleMonths || 1),
        cyclePriceCny: Number(p.cyclePriceCny ?? 0),
        firstPaymentTotalCny: Number(p.firstPaymentTotalCny ?? p.cyclePriceCny ?? 0),
        trafficAmount: Number(p.trafficAmount ?? 0),
        trafficUnit: String(p.trafficUnit || 'GB'),
        validityNote: String(p.validityNote || '以服务商说明为准'),
        deviceLimit: p.deviceLimit ?? undefined,
        rateMultiplier: p.rateMultiplier ? String(p.rateMultiplier) : undefined,
        promoNote: p.promoNote ? String(p.promoNote) : undefined,
        verificationStatus: String(p.verificationStatus || '待核实'),
      }))
    : [];

  return {
    id: String(data.id || slug),
    slug,
    name: String(data.name || slug),
    website: String(data.website || ''),
    affiliateUrl: data.affiliateUrl ? String(data.affiliateUrl) : undefined,
    isEditorialPick: Boolean(data.isEditorialPick),
    editorialOrder: Number(data.editorialOrder ?? 100),
    tagline: String(data.tagline || ''),
    protocols: Array.isArray(data.protocols) ? data.protocols.map(String) : [],
    lineTypes: Array.isArray(data.lineTypes) ? data.lineTypes.map(String) : [],
    clients: Array.isArray(data.clients) ? data.clients.map(String) : [],
    subscriptionType: String(data.subscriptionType || '待核实'),
    regions: Array.isArray(data.regions) ? data.regions.map(String) : [],
    paymentMethods: Array.isArray(data.paymentMethods) ? data.paymentMethods.map(String) : [],
    supportChannels: Array.isArray(data.supportChannels) ? data.supportChannels.map(String) : [],
    refundPolicy: String(data.refundPolicy || '待核实'),
    verificationStatus: String(data.verificationStatus || '待核实'),
    verifiedAt: String(data.verifiedAt || ''),
    sources: Array.isArray(data.sources) ? data.sources : [],
    disclosure: {
      relationship: String(data.disclosure?.relationship || '待确认'),
      hasAffiliate: Boolean(data.disclosure?.hasAffiliate),
      isSelfOperated: Boolean(data.disclosure?.isSelfOperated),
      note: String(data.disclosure?.note || '待补充商业关联说明。'),
    },
    plans,
    compatibility: Array.isArray(data.compatibility) ? data.compatibility : [],
    pros: Array.isArray(data.pros) ? data.pros.map(String) : [],
    cons: Array.isArray(data.cons) ? data.cons.map(String) : [],
    faqs: Array.isArray(data.faqs) ? data.faqs : [],
    changelog: Array.isArray(data.changelog) ? data.changelog : [],
    bodyMarkdown,
  };
}

function runImport() {
  const brands = [];
  const plans = [];
  const compatibility = [];
  const tests = [];
  const seenSlugs = new Set();

  if (fs.existsSync(RAW_SOURCE_MD)) {
    const raw = fs.readFileSync(RAW_SOURCE_MD, 'utf8');
    const parsed = parseSourceDatabase(raw);
    for (const b of parsed) {
      if (!seenSlugs.has(b.slug)) {
        seenSlugs.add(b.slug);
        brands.push(b);
        plans.push(...b.plans);
        compatibility.push(...b.compatibility);
      }
    }
  }

  if (fs.existsSync(RAW_BRANDS_DIR)) {
    const files = fs
      .readdirSync(RAW_BRANDS_DIR)
      .filter((f) => f.endsWith('.md') && !f.startsWith('_') && f.toLowerCase() !== 'readme.md')
      .sort();
    for (const file of files) {
      const brand = parseBrandMarkdown(fs.readFileSync(path.join(RAW_BRANDS_DIR, file), 'utf8'), file);
      if (!seenSlugs.has(brand.slug)) {
        seenSlugs.add(brand.slug);
        brands.push(brand);
        plans.push(...brand.plans);
        compatibility.push(...brand.compatibility);
      }
    }
  }

  if (fs.existsSync(RAW_TESTS_DIR)) {
    const testFiles = fs.readdirSync(RAW_TESTS_DIR).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort();
    for (const file of testFiles) {
      tests.push(JSON.parse(fs.readFileSync(path.join(RAW_TESTS_DIR, file), 'utf8')));
    }
  }

  const meta = {
    importedAt: new Date().toISOString().slice(0, 10),
    sourceFile: fs.existsSync(RAW_SOURCE_MD) ? 'raw-data/source/机场资料库_前20家_2026-12-23.md' : undefined,
    sourceVerifiedAt: '2026-12-09',
    sourceUpdatedAt: '2026-12-23',
    sourceCount: brands.length,
    planCount: plans.length,
    testCount: tests.length,
    status: brands.length > 0 ? 'ready' : 'awaiting-user-data',
    note:
      brands.length > 0
        ? `已导入 ${brands.length} 家已核实品牌、${plans.length} 条套餐规格与 ${tests.length} 条测速证据（测速截图待站长单独上传）。`
        : 'raw-data/ 暂无品牌资料；站点保持真实空状态。',
  };

  fs.writeFileSync(path.join(OUT_DIR, 'brands.json'), JSON.stringify(brands, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'plans.json'), JSON.stringify(plans, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'compatibility.json'), JSON.stringify(compatibility, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'tests.json'), JSON.stringify(tests, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'dataset-meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8');

  console.log(`[import-data] ${meta.note}`);
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('import-data.mjs')) {
  runImport();
}
