import { useState, useEffect, useMemo, useCallback } from "react";
import {
  useLoaderData,
  useFetcher,
} from "react-router";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  InlineGrid,
  Text,
  TextField,
  Select,
  Checkbox,
  Button,
  ButtonGroup,
  Banner,
  Box,
  Divider,
  Badge,
  Tabs,
  Tag,
  ProgressBar,
  Thumbnail,
  EmptyState,
  Spinner,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";

const METAFIELD_NAMESPACE = "catalog_risk_scan";
const METAFIELD_KEY = "settings";

const BUILTIN_RULES = [
  // Trademark & Brand Infringement
  { id: "tm_replica", term: "replica", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_knockoff", term: "knockoff", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_knock_off", term: "knock-off", category: "trademark", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "tm_counterfeit", term: "counterfeit", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_bootleg", term: "bootleg", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_fake", term: "fake", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_1to1", term: "1:1 quality", category: "trademark", severity: "HIGH", replacement: "crafted quality", matchMode: "substring" },
  { id: "tm_mirror", term: "mirror quality", category: "trademark", severity: "HIGH", replacement: "fine quality", matchMode: "substring" },
  { id: "tm_aaa", term: "AAA quality", category: "trademark", severity: "HIGH", replacement: "high quality", matchMode: "substring" },
  { id: "tm_inspired", term: "inspired by", category: "trademark", severity: "MEDIUM", replacement: "classic style", matchMode: "substring" },
  { id: "tm_dupe", term: "dupe", category: "trademark", severity: "MEDIUM", replacement: "alternative", matchMode: "word" },
  { id: "tm_nike", term: "Nike", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_adidas", term: "Adidas", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_lv", term: "Louis Vuitton", category: "trademark", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "tm_gucci", term: "Gucci", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_chanel", term: "Chanel", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_rolex", term: "Rolex", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_hermes", term: "Hermes", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_dior", term: "Dior", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_prada", term: "Prada", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_balenciaga", term: "Balenciaga", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_supreme", term: "Supreme", category: "trademark", severity: "MEDIUM", replacement: "", matchMode: "word" },
  { id: "tm_yeezy", term: "Yeezy", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_cartier", term: "Cartier", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_tiffany", term: "Tiffany & Co", category: "trademark", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "tm_apple", term: "Apple", category: "trademark", severity: "MEDIUM", replacement: "", matchMode: "word" },
  { id: "tm_iphone", term: "iPhone", category: "trademark", severity: "MEDIUM", replacement: "smartphone", matchMode: "word" },
  { id: "tm_airpods", term: "AirPods", category: "trademark", severity: "HIGH", replacement: "wireless earbuds", matchMode: "word" },
  { id: "tm_disney", term: "Disney", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_marvel", term: "Marvel", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_nintendo", term: "Nintendo", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_pokemon", term: "Pokemon", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_dyson", term: "Dyson", category: "trademark", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "tm_rayban", term: "Ray-Ban", category: "trademark", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "tm_swarovski", term: "Swarovski", category: "trademark", severity: "HIGH", replacement: "crystal", matchMode: "word" },
  { id: "tm_cjk_gaofang", term: "高仿", category: "trademark", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "tm_cjk_fuke", term: "复刻", category: "trademark", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "tm_cjk_ahuo", term: "A货", category: "trademark", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "tm_cjk_yuandan", term: "原单", category: "trademark", severity: "MEDIUM", replacement: "", matchMode: "substring" },

  // Medical, Health & Restricted Substances
  { id: "med_fda", term: "FDA approved", category: "medical", severity: "HIGH", replacement: "quality-tested", matchMode: "substring" },
  { id: "med_fda_hyphen", term: "FDA-approved", category: "medical", severity: "HIGH", replacement: "quality-tested", matchMode: "substring" },
  { id: "med_clinically", term: "clinically proven", category: "medical", severity: "HIGH", replacement: "lab-tested", matchMode: "substring" },
  { id: "med_cures", term: "cures", category: "medical", severity: "HIGH", replacement: "supports", matchMode: "word" },
  { id: "med_cure", term: "cure", category: "medical", severity: "HIGH", replacement: "support", matchMode: "word" },
  { id: "med_treats", term: "treats", category: "medical", severity: "HIGH", replacement: "helps soothe", matchMode: "word" },
  { id: "med_diagnose", term: "diagnose", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_prevent", term: "prevent disease", category: "medical", severity: "HIGH", replacement: "support daily wellness", matchMode: "substring" },
  { id: "med_cancer", term: "anti-cancer", category: "medical", severity: "HIGH", replacement: "antioxidant-rich", matchMode: "substring" },
  { id: "med_diabetes", term: "diabetes", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_covid", term: "covid", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_coronavirus", term: "coronavirus", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_prescription", term: "prescription", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_antibiotic", term: "antibiotic", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_steroid", term: "steroid", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_cbd", term: "CBD", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_thc", term: "THC", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_cannabis", term: "cannabis", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_marijuana", term: "marijuana", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_kratom", term: "kratom", category: "medical", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "med_fat", term: "burn fat fast", category: "medical", severity: "MEDIUM", replacement: "fitness support", matchMode: "substring" },
  { id: "med_weight", term: "instant weight loss", category: "medical", severity: "MEDIUM", replacement: "wellness support", matchMode: "substring" },
  { id: "med_miracle", term: "miracle", category: "medical", severity: "MEDIUM", replacement: "effective", matchMode: "word" },
  { id: "med_side_effects", term: "zero side effects", category: "medical", severity: "MEDIUM", replacement: "gentle formula", matchMode: "substring" },
  { id: "med_cjk_genzhi", term: "根治", category: "medical", severity: "HIGH", replacement: "舒缓改善", matchMode: "substring" },
  { id: "med_cjk_kangai", term: "抗癌", category: "medical", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "med_cjk_texiaoyao", term: "特效药", category: "medical", severity: "HIGH", replacement: "", matchMode: "substring" },

  // Prohibited Goods & Payment Risk
  { id: "pro_firearm", term: "firearm", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "pro_ammunition", term: "ammunition", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "pro_switchblade", term: "switchblade", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "pro_knuckles", term: "brass knuckles", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "pro_stungun", term: "stun gun", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "pro_taser", term: "taser", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "pro_pepper", term: "pepper spray", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "pro_ecig", term: "e-cigarette", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "pro_vape", term: "vape", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "pro_nicotine", term: "nicotine", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "pro_tobacco", term: "tobacco", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "pro_spycam", term: "spy camera", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "pro_hiddencam", term: "hidden camera", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "pro_lockpick", term: "lockpick", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "word" },
  { id: "pro_gambling", term: "gambling", category: "prohibited", severity: "MEDIUM", replacement: "", matchMode: "word" },
  { id: "pro_weapon", term: "weapon", category: "prohibited", severity: "MEDIUM", replacement: "", matchMode: "word" },
  { id: "pro_cjk_dianziyan", term: "电子烟", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "pro_cjk_zhenkong", term: "针孔摄像头", category: "prohibited", severity: "HIGH", replacement: "", matchMode: "substring" },

  // Ad Policy & Misleading Claims
  { id: "clm_100", term: "100% guaranteed", category: "claims", severity: "MEDIUM", replacement: "satisfaction-focused", matchMode: "substring" },
  { id: "clm_riskfree", term: "risk free", category: "claims", severity: "LOW", replacement: "easy-return", matchMode: "substring" },
  { id: "clm_riskfree_hy", term: "risk-free", category: "claims", severity: "LOW", replacement: "easy-return", matchMode: "substring" },
  { id: "clm_bestworld", term: "best in the world", category: "claims", severity: "MEDIUM", replacement: "customer favorite", matchMode: "substring" },
  { id: "clm_numberone", term: "number one", category: "claims", severity: "LOW", replacement: "top-rated", matchMode: "substring" },
  { id: "clm_num1best", term: "#1 best", category: "claims", severity: "LOW", replacement: "top-rated", matchMode: "substring" },
  { id: "clm_cheapest", term: "cheapest", category: "claims", severity: "LOW", replacement: "value-priced", matchMode: "word" },
  { id: "clm_lowest", term: "lowest price guaranteed", category: "claims", severity: "MEDIUM", replacement: "competitive pricing", matchMode: "substring" },
  { id: "clm_rich", term: "get rich quick", category: "claims", severity: "HIGH", replacement: "", matchMode: "substring" },
  { id: "clm_scientific", term: "scientifically proven", category: "claims", severity: "MEDIUM", replacement: "thoughtfully formulated", matchMode: "substring" },
  { id: "clm_doctors", term: "doctors recommend", category: "claims", severity: "MEDIUM", replacement: "expert-inspired", matchMode: "substring" },
  { id: "clm_results", term: "guaranteed results", category: "claims", severity: "MEDIUM", replacement: "designed for daily use", matchMode: "substring" },
  { id: "clm_cjk_zuipianyi", term: "最便宜", category: "claims", severity: "MEDIUM", replacement: "高性价比", matchMode: "substring" },
  { id: "clm_cjk_quanwang", term: "全网最低", category: "claims", severity: "MEDIUM", replacement: "精选优价", matchMode: "substring" },
  { id: "clm_cjk_dingji", term: "顶级", category: "claims", severity: "LOW", replacement: "甄选", matchMode: "substring" },
  { id: "clm_cjk_guojiaji", term: "国家级", category: "claims", severity: "MEDIUM", replacement: "专业级", matchMode: "substring" },
];

const DEFAULT_CONFIG = {
  storefrontShieldEnabled: true,
  storefrontCleanMode: "replace",
  showComplianceNotice: false,
  complianceNoticeText:
    "Notice: Product statements have not been evaluated by regulatory authorities and are not intended to diagnose, treat, cure, or prevent any disease.",
  noticeScope: "flagged_only",
  showNoticeSitewide: false,
  noticeBgColor: "#fef3c7",
  noticeTextColor: "#78350f",
  showThemeEditorInspector: true,
  scanFields: {
    title: true,
    descriptionHtml: true,
    tags: true,
    vendor: true,
    handle: true,
    seoTitle: true,
    seoDescription: true,
  },
  disabledRuleIds: [],
  ruleOverrides: {},
  allowlist: [],
  customRules: [],
  quarantinedHandles: [],
};

const LABELS = {
  en: {
    appTitle: "CatalogRiskScan",
    appSubtitle: "Product Compliance, Prohibited Terms & Trademark Infringement Scanner & Cleaner",
    saveSync: "Save & Sync Shield",
    saving: "Saving...",
    deepScan: "Deep Scan Catalog (Up to 250)",
    deepScanning: "Scanning...",
    themeEmbed: "Enable Shield in Theme Editor",
    langToggle: "中文",
    tabScanner: "Scanner & Cleaner",
    tabRules: "Rules & Allowlist",
    tabShield: "Storefront Shield",
    tabReport: "Compliance Report",
    kpiHealth: "Catalog Health Score",
    kpiFlagged: "Flagged Products",
    kpiHits: "Total Risk Hits",
    kpiShield: "Storefront Runtime Shield",
    cleanLabel: "clean",
    highRisk: "High Risk",
    mediumRisk: "Medium Risk",
    lowRisk: "Low Risk",
    cleanStatus: "Clean",
    searchLocalPlaceholder: "Filter scanned products by title, handle, vendor, or matched term...",
    searchStorePlaceholder: "Shopify catalog query (e.g. shirt OR status:active)",
    queryStoreBtn: "Query Shopify",
    riskFilterLabel: "Risk level",
    categoryFilterLabel: "Category",
    statusFilterLabel: "Product status",
    selectAllFlagged: "Select all flagged",
    clearSelection: "Clear selection",
    batchCleanBtn: "Auto-clean selected",
    quarantineBtn: "Quarantine as Draft",
    exportCsvBtn: "Export Audit CSV",
    inspectCleanBtn: "Inspect & Clean",
    quickCleanBtn: "Quick Clean",
    editInAdmin: "Shopify Admin",
    loadNext50: "Scan Next 50",
    scanNext250: "Scan Next 250",
    noProductsTitle: "No matching products in current scan",
    noProductsDesc: "Adjust your filters or run a catalog scan to inspect products.",
    inspectorTitle: "Product Risk Inspector & Diff Cleaner",
    closeInspector: "Close Inspector",
    applyToShopify: "Apply Changes to Shopify",
    autoCleanAllFields: "Auto-Clean All Fields",
    resetToOriginal: "Reset to Original",
    addAllowlist: "+ Allowlist",
    catTrademark: "Trademark / Brand",
    catMedical: "Medical / Health",
    catProhibited: "Prohibited / Payment",
    catClaims: "Ad Policy / Claims",
    catCustom: "Custom Rule",
    fieldTitle: "Title",
    fieldDesc: "Description",
    fieldTags: "Tags",
    fieldVendor: "Vendor",
    fieldHandle: "Handle",
    fieldSeoTitle: "SEO Title",
    fieldSeoDesc: "SEO Description",
  },
  zh: {
    appTitle: "CatalogRiskScan",
    appSubtitle: "商品合规与违禁词 / 侵权词全店巡检与一键清洗器",
    saveSync: "保存并同步前台防卫",
    saving: "保存中...",
    deepScan: "全店深度巡检 (最多250件)",
    deepScanning: "深度扫描中...",
    themeEmbed: "在主题编辑器启用嵌入块",
    langToggle: "English",
    tabScanner: "巡检与清洗台",
    tabRules: "词库与白名单",
    tabShield: "前台实时防卫",
    tabReport: "合规体检报告",
    kpiHealth: "目录健康度评分",
    kpiFlagged: "风险商品数",
    kpiHits: "命中风险词总计",
    kpiShield: "前台实时防卫状态",
    cleanLabel: "安全商品",
    highRisk: "高风险",
    mediumRisk: "中风险",
    lowRisk: "低风险",
    cleanStatus: "合规",
    searchLocalPlaceholder: "按商品标题、Handle、品牌或命中的敏感词过滤...",
    searchStorePlaceholder: "Shopify 店铺搜索条件 (如 status:active 或关键词)",
    queryStoreBtn: "拉取店铺商品",
    riskFilterLabel: "风险等级",
    categoryFilterLabel: "风险类型",
    statusFilterLabel: "商品状态",
    selectAllFlagged: "全选风险商品",
    clearSelection: "取消选择",
    batchCleanBtn: "批量自动清洗",
    quarantineBtn: "批量下架为草稿",
    exportCsvBtn: "导出巡检报告 CSV",
    inspectCleanBtn: "对比详情与清洗",
    quickCleanBtn: "一键清洗",
    editInAdmin: "后台编辑",
    loadNext50: "继续扫描下 50 件",
    scanNext250: "继续深度扫描下 250 件",
    noProductsTitle: "当前筛选条件下无匹配商品",
    noProductsDesc: "请调整筛选条件，或点击全店深度巡检获取更多商品。",
    inspectorTitle: "单品风险诊断与清洗对比",
    closeInspector: "关闭详情面板",
    applyToShopify: "确认清洗并写入 Shopify",
    autoCleanAllFields: "重新自动清洗全部字段",
    resetToOriginal: "还原为原始值",
    addAllowlist: "+ 加入白名单",
    catTrademark: "品牌侵权/仿牌词",
    catMedical: "医疗/夸大疗效词",
    catProhibited: "支付/平台禁售词",
    catClaims: "广告法/绝对化用语",
    catCustom: "自定义规则",
    fieldTitle: "商品标题",
    fieldDesc: "商品描述",
    fieldTags: "商品标签",
    fieldVendor: "供应商/品牌",
    fieldHandle: "URL Handle",
    fieldSeoTitle: "SEO 标题",
    fieldSeoDesc: "SEO 描述",
  },
};

function mergeConfig(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_CONFIG };
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    scanFields: {
      ...DEFAULT_CONFIG.scanFields,
      ...(raw.scanFields || {}),
    },
    disabledRuleIds: Array.isArray(raw.disabledRuleIds) ? raw.disabledRuleIds : [],
    ruleOverrides: raw.ruleOverrides && typeof raw.ruleOverrides === "object" ? raw.ruleOverrides : {},
    allowlist: Array.isArray(raw.allowlist) ? raw.allowlist : [],
    customRules: Array.isArray(raw.customRules) ? raw.customRules : [],
    quarantinedHandles: Array.isArray(raw.quarantinedHandles) ? raw.quarantinedHandles : [],
  };
}

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildActiveRules(config) {
  const disabledSet = new Set(config.disabledRuleIds || []);
  const overrides = config.ruleOverrides || {};
  const merged = [];

  for (const r of BUILTIN_RULES) {
    if (disabledSet.has(r.id)) continue;
    const ov = overrides[r.id];
    merged.push({
      ...r,
      replacement: ov && typeof ov.replacement === "string" ? ov.replacement : r.replacement,
      source: "builtin",
    });
  }

  for (const c of config.customRules || []) {
    if (!c || c.enabled === false || !String(c.term || "").trim()) continue;
    merged.push({
      id: c.id || `custom_${c.term}`,
      term: String(c.term).trim(),
      category: c.category || "custom",
      severity: c.severity || "MEDIUM",
      replacement: typeof c.replacement === "string" ? c.replacement : "",
      matchMode: c.matchMode || "word",
      source: "custom",
    });
  }

  return merged;
}

function compileRules(rules, allowHandleHyphen = false) {
  const compiled = [];
  for (const r of rules) {
    const term = String(r.term || "").trim();
    if (!term) continue;
    const escaped = allowHandleHyphen
      ? escapeRegex(term).replace(/\s+/g, "[-\\s]+")
      : escapeRegex(term);
    const asciiBound = /^[a-zA-Z0-9]/.test(term) && /[a-zA-Z0-9]$/.test(term);
    const mode = r.matchMode || (asciiBound ? "word" : "substring");
    const regex =
      mode === "word" && asciiBound
        ? new RegExp(`(^|[^a-zA-Z0-9])(${escaped})(?=[^a-zA-Z0-9]|$)`, "gi")
        : new RegExp(`()(${escaped})`, "gi");
    compiled.push({ ...r, regex });
  }
  return compiled;
}

function getAllowSpans(text, allowlist, allowHyphen = false) {
  if (!text || !allowlist || allowlist.length === 0) return [];
  const lower = text.toLowerCase();
  const spans = [];
  for (const raw of allowlist) {
    const phrase = String(raw || "").trim().toLowerCase();
    if (!phrase) continue;
    const candidates = allowHyphen && /\s+/.test(phrase)
      ? [phrase, phrase.replace(/\s+/g, "-")]
      : [phrase];
    for (const candidate of candidates) {
      let idx = lower.indexOf(candidate);
      while (idx !== -1) {
        spans.push([idx, idx + candidate.length]);
        idx = lower.indexOf(candidate, idx + candidate.length);
      }
    }
  }
  return spans;
}

function overlapsAllowSpan(start, end, spans) {
  for (const [s, e] of spans) {
    if (start < e && end > s) return true;
  }
  return false;
}

function applyReplacementCase(matched, replacement) {
  if (!replacement) return "";
  const first = matched.charAt(0);
  if (first && first === first.toUpperCase() && first !== first.toLowerCase()) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function scanAndCleanPlainText(text, compiledRules, allowlist, trimEdges = true, allowHyphen = false) {
  if (!text || typeof text !== "string") {
    return { cleaned: text || "", hits: [] };
  }
  const spans = getAllowSpans(text, allowlist, allowHyphen);
  const hits = [];
  const replacements = [];

  for (const rule of compiledRules) {
    rule.regex.lastIndex = 0;
    let match;
    while ((match = rule.regex.exec(text)) !== null) {
      const prefix = match[1] || "";
      const matched = match[2] || "";
      if (!matched) {
        if (match.index === rule.regex.lastIndex) rule.regex.lastIndex += 1;
        continue;
      }
      const start = match.index + prefix.length;
      const end = start + matched.length;
      if (overlapsAllowSpan(start, end, spans)) continue;

      const ctxStart = Math.max(0, start - 22);
      const ctxEnd = Math.min(text.length, end + 22);
      const snippet = `${ctxStart > 0 ? "..." : ""}${text.slice(ctxStart, ctxEnd).replace(/\s+/g, " ")}${ctxEnd < text.length ? "..." : ""}`;

      hits.push({
        ruleId: rule.id,
        term: rule.term,
        matched,
        category: rule.category,
        severity: rule.severity,
        replacement: rule.replacement,
        snippet,
      });

      replacements.push({
        start,
        end,
        rep: applyReplacementCase(matched, rule.replacement),
      });
    }
  }

  if (replacements.length === 0) {
    return { cleaned: text, hits: [] };
  }

  replacements.sort((a, b) => a.start - b.start);
  let out = "";
  let cursor = 0;
  for (const rep of replacements) {
    if (rep.start < cursor) continue;
    out += text.slice(cursor, rep.start) + rep.rep;
    cursor = rep.end;
  }
  out += text.slice(cursor);
  out = out.replace(/ {2,}/g, " ").replace(/ +([,.;:!?])/g, "$1");
  if (trimEdges) {
    out = out.trim();
  }

  return { cleaned: out, hits };
}

function scanAndCleanHtml(html, compiledRules, allowlist) {
  if (!html || typeof html !== "string") {
    return { cleaned: html || "", hits: [] };
  }
  const tokens = html.split(/(<[^>]*>)/g);
  const allHits = [];
  let changed = false;

  for (let i = 0; i < tokens.length; i += 2) {
    const chunk = tokens[i];
    if (!chunk) continue;
    const normalizedForScan = chunk.replace(/&nbsp;/gi, " ");
    const res = scanAndCleanPlainText(normalizedForScan, compiledRules, allowlist, false);
    if (res.hits.length > 0) {
      allHits.push(...res.hits);
      tokens[i] = res.cleaned;
      changed = true;
    }
  }

  return {
    cleaned: changed ? tokens.join("") : html,
    hits: allHits,
  };
}

function stripHtmlTags(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function slugifyHandleClean(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

function scanProduct(product, config, compiledPlain, compiledHandle) {
  const fields = config.scanFields || DEFAULT_CONFIG.scanFields;
  const allowlist = config.allowlist || [];
  const hits = [];

  const titleRes = fields.title
    ? scanAndCleanPlainText(product.title || "", compiledPlain, allowlist, true)
    : { cleaned: product.title || "", hits: [] };
  titleRes.hits.forEach((h) => hits.push({ ...h, field: "title" }));

  const descRes = fields.descriptionHtml
    ? scanAndCleanHtml(product.descriptionHtml || "", compiledPlain, allowlist)
    : { cleaned: product.descriptionHtml || "", hits: [] };
  descRes.hits.forEach((h) => hits.push({ ...h, field: "descriptionHtml" }));

  const origTags = Array.isArray(product.tags) ? product.tags : [];
  const cleanedTags = [];
  if (fields.tags) {
    for (const tag of origTags) {
      const tagRes = scanAndCleanPlainText(tag, compiledPlain, allowlist, true);
      if (tagRes.hits.length > 0) {
        tagRes.hits.forEach((h) => hits.push({ ...h, field: "tags" }));
        const nextTag = tagRes.cleaned.trim();
        if (nextTag && !cleanedTags.includes(nextTag)) {
          cleanedTags.push(nextTag);
        }
      } else if (!cleanedTags.includes(tag)) {
        cleanedTags.push(tag);
      }
    }
  } else {
    cleanedTags.push(...origTags);
  }

  const vendorRes = fields.vendor
    ? scanAndCleanPlainText(product.vendor || "", compiledPlain, allowlist, true)
    : { cleaned: product.vendor || "", hits: [] };
  vendorRes.hits.forEach((h) => hits.push({ ...h, field: "vendor" }));

  const handleRes = fields.handle
    ? scanAndCleanPlainText(product.handle || "", compiledHandle, allowlist, true, true)
    : { cleaned: product.handle || "", hits: [] };
  handleRes.hits.forEach((h) => hits.push({ ...h, field: "handle" }));
  const cleanedHandle =
    handleRes.hits.length > 0 ? slugifyHandleClean(handleRes.cleaned) || product.handle : product.handle;

  const seoTitleVal = product.seo?.title || "";
  const seoTitleRes = fields.seoTitle
    ? scanAndCleanPlainText(seoTitleVal, compiledPlain, allowlist, true)
    : { cleaned: seoTitleVal, hits: [] };
  seoTitleRes.hits.forEach((h) => hits.push({ ...h, field: "seoTitle" }));

  const seoDescVal = product.seo?.description || "";
  const seoDescRes = fields.seoDescription
    ? scanAndCleanPlainText(seoDescVal, compiledPlain, allowlist, true)
    : { cleaned: seoDescVal, hits: [] };
  seoDescRes.hits.forEach((h) => hits.push({ ...h, field: "seoDescription" }));

  let score = 0;
  let hasHigh = false;
  let hasMedium = false;
  for (const h of hits) {
    if (h.severity === "HIGH") {
      score += 35;
      hasHigh = true;
    } else if (h.severity === "MEDIUM") {
      score += 18;
      hasMedium = true;
    } else {
      score += 8;
    }
  }
  const riskScore = Math.min(100, score);
  let riskLevel = "CLEAN";
  if (hits.length > 0) {
    if (hasHigh || riskScore >= 50) riskLevel = "HIGH";
    else if (hasMedium || riskScore >= 18) riskLevel = "MEDIUM";
    else riskLevel = "LOW";
  }

  const tagsChanged =
    origTags.length !== cleanedTags.length ||
    origTags.some((t, i) => t !== cleanedTags[i]);

  const safeBatchChanges =
    titleRes.cleaned !== (product.title || "") ||
    descRes.cleaned !== (product.descriptionHtml || "") ||
    tagsChanged ||
    vendorRes.cleaned !== (product.vendor || "") ||
    seoTitleRes.cleaned !== seoTitleVal ||
    seoDescRes.cleaned !== seoDescVal;

  return {
    product,
    hits,
    riskScore,
    riskLevel,
    safeBatchChanges,
    previewClean: {
      title: titleRes.cleaned,
      descriptionHtml: descRes.cleaned,
      tags: cleanedTags,
      vendor: vendorRes.cleaned,
      handle: cleanedHandle,
      seoTitle: seoTitleRes.cleaned,
      seoDescription: seoDescRes.cleaned,
    },
  };
}

function buildCompactStorefrontRules(config) {
  return buildActiveRules(config)
    .slice(0, 250)
    .map((r) => ({
      t: r.term,
      r: r.replacement || "",
      c: r.category,
      s: r.severity,
      m: r.matchMode || "word",
    }));
}

function extractNumericId(gid) {
  const parts = String(gid || "").split("/");
  return parts[parts.length - 1] || "";
}

const PRODUCTS_FIELDS_FRAGMENT = `
  id
  title
  handle
  status
  vendor
  productType
  tags
  descriptionHtml
  updatedAt
  onlineStoreUrl
  featuredMedia {
    preview {
      image {
        url
        altText
      }
    }
  }
  seo {
    title
    description
  }
`;

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const url = new URL(request.url);
  const searchQuery = url.searchParams.get("q") || "";
  const after = url.searchParams.get("after") || null;

  let config = { ...DEFAULT_CONFIG };
  let products = [];
  let pageInfo = { hasNextPage: false, endCursor: null };
  let shopName = session.shop;
  let loadError = null;

  try {
    const response = await admin.graphql(
      `#graphql
      query GetCatalogRiskScanData($first: Int!, $after: String, $query: String) {
        currentAppInstallation {
          id
          metafield(namespace: "${METAFIELD_NAMESPACE}", key: "${METAFIELD_KEY}") {
            value
          }
        }
        shop {
          name
          myshopifyDomain
        }
        products(first: $first, after: $after, sortKey: UPDATED_AT, reverse: true, query: $query) {
          pageInfo {
            hasNextPage
            endCursor
          }
          nodes {
            ${PRODUCTS_FIELDS_FRAGMENT}
          }
        }
      }`,
      {
        variables: {
          first: 50,
          after,
          query: searchQuery.trim() ? searchQuery.trim() : null,
        },
      }
    );

    const json = await response.json();
    if (Array.isArray(json?.errors) && json.errors.length > 0) {
      loadError = json.errors[0].message || "GraphQL error while loading catalog.";
    }
    const rawMeta = json?.data?.currentAppInstallation?.metafield?.value;
    if (rawMeta) {
      try {
        config = mergeConfig(JSON.parse(rawMeta));
      } catch {
        config = { ...DEFAULT_CONFIG };
      }
    }
    shopName = json?.data?.shop?.name || session.shop;
    products = json?.data?.products?.nodes || [];
    pageInfo = json?.data?.products?.pageInfo || { hasNextPage: false, endCursor: null };
  } catch (err) {
    console.error("Failed to load CatalogRiskScan data:", err);
    loadError = err?.message || "Failed to load catalog data from Shopify.";
  }

  return {
    shop: session.shop,
    shopName,
    config,
    products,
    pageInfo,
    initialQuery: searchQuery,
    loadError,
  };
};

async function persistAppConfig(admin, configObj) {
  const installRes = await admin.graphql(`
    #graphql
    query GetAppInstallationId {
      currentAppInstallation {
        id
      }
    }
  `);
  const installData = await installRes.json();
  if (Array.isArray(installData?.errors) && installData.errors.length > 0) {
    throw new Error(installData.errors[0].message);
  }
  const ownerId = installData?.data?.currentAppInstallation?.id;
  if (!ownerId) {
    throw new Error("Unable to resolve currentAppInstallation ID.");
  }

  const normalized = mergeConfig(configObj);
  const payloadToSave = {
    ...normalized,
    activeStorefrontRules: buildCompactStorefrontRules(normalized),
  };

  const mutationRes = await admin.graphql(
    `#graphql
    mutation SaveCatalogRiskScanSettings($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) {
        metafields {
          id
          namespace
          key
        }
        userErrors {
          field
          message
        }
      }
    }`,
    {
      variables: {
        metafields: [
          {
            ownerId,
            namespace: METAFIELD_NAMESPACE,
            key: METAFIELD_KEY,
            type: "json",
            value: JSON.stringify(payloadToSave),
          },
        ],
      },
    }
  );

  const mutationData = await mutationRes.json();
  if (Array.isArray(mutationData?.errors) && mutationData.errors.length > 0) {
    throw new Error(mutationData.errors[0].message);
  }
  const errors = mutationData?.data?.metafieldsSet?.userErrors || [];
  if (errors.length > 0) {
    throw new Error(errors[0].message);
  }
  return normalized;
}

const UPDATE_PRODUCT_MUTATION = `#graphql
mutation UpdateCleanedProduct($product: ProductUpdateInput!) {
  productUpdate(product: $product) {
    product {
      id
      title
      handle
      status
      vendor
      productType
      tags
      descriptionHtml
      updatedAt
      onlineStoreUrl
      seo {
        title
        description
      }
    }
    userErrors {
      field
      message
    }
  }
}`;

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  try {
    const formData = await request.formData();
    const intent = String(formData.get("intent") || "");

    if (intent === "save_settings") {
      const parsed = JSON.parse(String(formData.get("settings") || "{}"));
      const savedConfig = await persistAppConfig(admin, parsed);
      return { ok: true, intent, config: savedConfig };
    }

    if (intent === "deep_scan") {
      const searchQuery = String(formData.get("searchQuery") || "").trim();
      const startCursor = String(formData.get("after") || "").trim() || null;
      const append = formData.get("append") === "true";

      let cursor = startCursor;
      let hasNextPage = true;
      let pages = 0;
      const collected = [];

      while (hasNextPage && pages < 5) {
        const res = await admin.graphql(
          `#graphql
          query GetProductsScanPage($first: Int!, $after: String, $query: String) {
            products(first: $first, after: $after, sortKey: UPDATED_AT, reverse: true, query: $query) {
              pageInfo {
                hasNextPage
                endCursor
              }
              nodes {
                ${PRODUCTS_FIELDS_FRAGMENT}
              }
            }
          }`,
          {
            variables: {
              first: 50,
              after: cursor,
              query: searchQuery || null,
            },
          }
        );

        const data = await res.json();
        if (Array.isArray(data?.errors) && data.errors.length > 0) {
          return {
            ok: false,
            intent,
            error: data.errors[0].message || "Failed to query products from Shopify.",
          };
        }
        const conn = data?.data?.products;
        const nodes = conn?.nodes || [];
        collected.push(...nodes);
        hasNextPage = Boolean(conn?.pageInfo?.hasNextPage);
        cursor = conn?.pageInfo?.endCursor || null;
        pages += 1;
        if (!cursor) break;
      }

      return {
        ok: true,
        intent,
        products: collected,
        pageInfo: { hasNextPage, endCursor: cursor },
        append,
      };
    }

    if (intent === "clean_product") {
      const p = JSON.parse(String(formData.get("payload") || "{}"));
      if (!p.id) {
        return { ok: false, intent, error: "Missing product ID." };
      }

      const productInput = { id: p.id };
      if (typeof p.title === "string") productInput.title = p.title;
      if (typeof p.descriptionHtml === "string") productInput.descriptionHtml = p.descriptionHtml;
      if (Array.isArray(p.tags)) productInput.tags = p.tags;
      if (typeof p.vendor === "string") productInput.vendor = p.vendor;
      if (typeof p.status === "string" && p.status) productInput.status = p.status;
      if (typeof p.seoTitle === "string" || typeof p.seoDescription === "string") {
        productInput.seo = {
          title: typeof p.seoTitle === "string" ? p.seoTitle : "",
          description: typeof p.seoDescription === "string" ? p.seoDescription : "",
        };
      }
      if (typeof p.handle === "string" && p.handle && p.handle !== p.originalHandle) {
        productInput.handle = p.handle;
        productInput.redirectNewHandle = true;
      }

      const res = await admin.graphql(UPDATE_PRODUCT_MUTATION, {
        variables: { product: productInput },
      });
      const json = await res.json();
      if (Array.isArray(json?.errors) && json.errors.length > 0) {
        return { ok: false, intent, error: json.errors[0].message };
      }
      const userErrors = json?.data?.productUpdate?.userErrors || [];
      if (userErrors.length > 0) {
        return { ok: false, intent, error: userErrors[0].message };
      }

      return {
        ok: true,
        intent,
        product: json?.data?.productUpdate?.product || null,
      };
    }

    if (intent === "batch_clean") {
      const items = JSON.parse(String(formData.get("items") || "[]"));
      const updatedProducts = [];
      const failedItems = [];

      for (const item of items) {
        if (!item?.id) continue;
        const productInput = {
          id: item.id,
          title: item.title,
          descriptionHtml: item.descriptionHtml,
          tags: item.tags,
          vendor: item.vendor,
          seo: {
            title: item.seoTitle || "",
            description: item.seoDescription || "",
          },
        };

        try {
          const res = await admin.graphql(UPDATE_PRODUCT_MUTATION, {
            variables: { product: productInput },
          });
          const json = await res.json();
          if (Array.isArray(json?.errors) && json.errors.length > 0) {
            failedItems.push({ id: item.id, title: item.title, message: json.errors[0].message });
          } else {
            const userErrors = json?.data?.productUpdate?.userErrors || [];
            if (userErrors.length > 0) {
              failedItems.push({ id: item.id, title: item.title, message: userErrors[0].message });
            } else if (json?.data?.productUpdate?.product) {
              updatedProducts.push(json.data.productUpdate.product);
            }
          }
        } catch (err) {
          failedItems.push({ id: item.id, title: item.title, message: err?.message || "Update error" });
        }
      }

      return {
        ok: failedItems.length === 0,
        intent,
        updatedProducts,
        failedItems,
        error:
          failedItems.length > 0
            ? `${failedItems.length} product(s) failed to update: ${failedItems[0].message}`
            : null,
      };
    }

    if (intent === "quarantine_products") {
      const items = JSON.parse(String(formData.get("items") || "[]"));
      const rawSettings = formData.get("settings");
      const updatedProducts = [];
      const failedItems = [];

      for (const item of items) {
        if (!item?.id) continue;
        try {
          const res = await admin.graphql(UPDATE_PRODUCT_MUTATION, {
            variables: {
              product: {
                id: item.id,
                status: "DRAFT",
              },
            },
          });
          const json = await res.json();
          if (Array.isArray(json?.errors) && json.errors.length > 0) {
            failedItems.push({ id: item.id, title: item.title, message: json.errors[0].message });
          } else {
            const userErrors = json?.data?.productUpdate?.userErrors || [];
            if (userErrors.length > 0) {
              failedItems.push({ id: item.id, title: item.title, message: userErrors[0].message });
            } else if (json?.data?.productUpdate?.product) {
              updatedProducts.push(json.data.productUpdate.product);
            }
          }
        } catch (err) {
          failedItems.push({ id: item.id, title: item.title, message: err?.message || "Quarantine error" });
        }
      }

      let savedConfig = null;
      if (rawSettings) {
        savedConfig = await persistAppConfig(admin, JSON.parse(String(rawSettings)));
      }

      return {
        ok: failedItems.length === 0,
        intent,
        updatedProducts,
        failedItems,
        config: savedConfig,
        error:
          failedItems.length > 0
            ? `${failedItems.length} product(s) could not be set to Draft.`
            : null,
      };
    }

    return { ok: false, intent, error: "Unsupported action intent." };
  } catch (error) {
    console.error("CatalogRiskScan action error:", error);
    return {
      ok: false,
      error: error?.message || "Unexpected server error while processing request.",
    };
  }
};

export const shouldRevalidate = ({ formMethod, formData, defaultShouldRevalidate }) => {
  if (formMethod && formMethod.toUpperCase() === "POST") {
    const intent = formData?.get("intent");
    if (
      intent === "deep_scan" ||
      intent === "clean_product" ||
      intent === "batch_clean" ||
      intent === "quarantine_products" ||
      intent === "save_settings"
    ) {
      return false;
    }
  }
  return defaultShouldRevalidate;
};

export default function CatalogRiskScanAdmin() {
  const loaderData = useLoaderData();
  const fetcher = useFetcher();

  const [lang, setLang] = useState("en");
  const t = LABELS[lang];

  const [config, setConfig] = useState(() => mergeConfig(loaderData.config));
  const [catalogProducts, setCatalogProducts] = useState(loaderData.products || []);
  const [pageInfo, setPageInfo] = useState(loaderData.pageInfo || { hasNextPage: false, endCursor: null });

  const [selectedTab, setSelectedTab] = useState(0);
  const [localFilter, setLocalFilter] = useState("");
  const [storeQuery, setStoreQuery] = useState(loaderData.initialQuery || "");
  const [riskFilter, setRiskFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [configDirty, setConfigDirty] = useState(false);

  // Inspector / Single-product editor state
  const [inspectProductId, setInspectProductId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  // Custom rule & allowlist inputs
  const [newRuleTerm, setNewRuleTerm] = useState("");
  const [newRuleCategory, setNewRuleCategory] = useState("custom");
  const [newRuleSeverity, setNewRuleSeverity] = useState("HIGH");
  const [newRuleMatchMode, setNewRuleMatchMode] = useState("word");
  const [newRuleReplacement, setNewRuleReplacement] = useState("");
  const [newAllowWord, setNewAllowWord] = useState("");
  const [ruleSearch, setRuleSearch] = useState("");
  const [ruleCategoryTab, setRuleCategoryTab] = useState("all");
  const [quarantineHandleInput, setQuarantineHandleInput] = useState("");

  // Banner state
  const [bannerMsg, setBannerMsg] = useState(null);

  useEffect(() => {
    setCatalogProducts(loaderData.products || []);
    setPageInfo(loaderData.pageInfo || { hasNextPage: false, endCursor: null });
    setConfig(mergeConfig(loaderData.config));
  }, [loaderData]);

  const showToast = useCallback((msg) => {
    try {
      if (typeof window !== "undefined" && window.shopify?.toast?.show) {
        window.shopify.toast.show(msg);
      }
    } catch {
      // ignore if App Bridge toast is unavailable outside iframe
    }
  }, []);

  useEffect(() => {
    if (!fetcher.data) return;
    const d = fetcher.data;

    if (d.intent === "save_settings") {
      if (d.ok) {
        if (d.config) setConfig(mergeConfig(d.config));
        setConfigDirty(false);
        const msg =
          lang === "zh"
            ? "合规规则与前台实时防卫配置已保存并同步。"
            : "Compliance rules and Storefront Shield settings saved & synced.";
        setBannerMsg({ tone: "success", title: msg });
        showToast(msg);
      } else {
        setBannerMsg({ tone: "critical", title: d.error || "Failed to save settings." });
      }
      return;
    }

    if (d.intent === "deep_scan") {
      if (d.ok) {
        const incoming = d.products || [];
        setCatalogProducts((prev) => {
          if (!d.append) return incoming;
          const map = new Map(prev.map((p) => [p.id, p]));
          for (const item of incoming) map.set(item.id, item);
          return Array.from(map.values());
        });
        setPageInfo(d.pageInfo || { hasNextPage: false, endCursor: null });
        const msg =
          lang === "zh"
            ? `已完成扫描，本次拉取 ${incoming.length} 件商品。`
            : `Scan completed: loaded ${incoming.length} product(s) from catalog.`;
        setBannerMsg({ tone: "success", title: msg });
        showToast(msg);
      } else {
        setBannerMsg({ tone: "critical", title: d.error || "Deep scan failed." });
      }
      return;
    }

    if (d.intent === "clean_product") {
      if (d.ok && d.product) {
        setCatalogProducts((prev) =>
          prev.map((p) =>
            p.id === d.product.id
              ? { ...p, ...d.product, featuredMedia: p.featuredMedia }
              : p
          )
        );
        setInspectProductId(null);
        setEditDraft(null);
        const msg =
          lang === "zh"
            ? `已成功清洗并更新商品「${d.product.title}」。`
            : `Cleaned and updated "${d.product.title}" in Shopify.`;
        setBannerMsg({ tone: "success", title: msg });
        showToast(msg);
      } else {
        setBannerMsg({ tone: "critical", title: d.error || "Could not update product." });
      }
      return;
    }

    if (d.intent === "batch_clean") {
      const updated = d.updatedProducts || [];
      if (updated.length > 0) {
        const map = new Map(updated.map((u) => [u.id, u]));
        setCatalogProducts((prev) =>
          prev.map((p) =>
            map.has(p.id)
              ? { ...p, ...map.get(p.id), featuredMedia: p.featuredMedia }
              : p
          )
        );
        setSelectedIds([]);
      }
      if (d.ok) {
        const msg =
          lang === "zh"
            ? `批量清洗完成，已更新 ${updated.length} 件商品。`
            : `Batch clean completed: ${updated.length} product(s) updated.`;
        setBannerMsg({ tone: "success", title: msg });
        showToast(msg);
      } else {
        setBannerMsg({
          tone: updated.length > 0 ? "warning" : "critical",
          title: d.error || "Some products failed to update.",
        });
      }
      return;
    }

    if (d.intent === "quarantine_products") {
      const updated = d.updatedProducts || [];
      if (updated.length > 0) {
        const map = new Map(updated.map((u) => [u.id, u]));
        setCatalogProducts((prev) =>
          prev.map((p) =>
            map.has(p.id)
              ? { ...p, ...map.get(p.id), featuredMedia: p.featuredMedia }
              : p
          )
        );
        setSelectedIds([]);
      }
      if (d.config) {
        setConfig(mergeConfig(d.config));
        setConfigDirty(false);
      }
      if (d.ok) {
        const msg =
          lang === "zh"
            ? `已将 ${updated.length} 件风险商品设为草稿隔离。`
            : `Quarantined ${updated.length} product(s) as Draft.`;
        setBannerMsg({ tone: "success", title: msg });
        showToast(msg);
      } else {
        setBannerMsg({ tone: "critical", title: d.error || "Quarantine failed." });
      }
    }
  }, [fetcher.data, lang, showToast]);

  const activeRules = useMemo(() => buildActiveRules(config), [config]);
  const compiledPlain = useMemo(() => compileRules(activeRules, false), [activeRules]);
  const compiledHandle = useMemo(() => compileRules(activeRules, true), [activeRules]);

  const scanResults = useMemo(() => {
    return catalogProducts.map((p) =>
      scanProduct(p, config, compiledPlain, compiledHandle)
    );
  }, [catalogProducts, config, compiledPlain, compiledHandle]);

  const summary = useMemo(() => {
    let flaggedCount = 0;
    let highCount = 0;
    let mediumCount = 0;
    let lowCount = 0;
    let totalHits = 0;
    const categoryCounts = {
      trademark: 0,
      medical: 0,
      prohibited: 0,
      claims: 0,
      custom: 0,
    };
    const termFreq = new Map();

    for (const r of scanResults) {
      if (r.hits.length > 0) {
        flaggedCount += 1;
        totalHits += r.hits.length;
      }
      if (r.riskLevel === "HIGH") highCount += 1;
      else if (r.riskLevel === "MEDIUM") mediumCount += 1;
      else if (r.riskLevel === "LOW") lowCount += 1;

      for (const h of r.hits) {
        const cat = categoryCounts[h.category] !== undefined ? h.category : "custom";
        categoryCounts[cat] += 1;
        const key = h.term.toLowerCase();
        const existing = termFreq.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          termFreq.set(key, {
            term: h.term,
            category: h.category,
            severity: h.severity,
            replacement: h.replacement,
            count: 1,
          });
        }
      }
    }

    const totalProducts = scanResults.length;
    const cleanCount = totalProducts - flaggedCount;
    const healthScore =
      totalProducts === 0 ? 100 : Math.round((cleanCount / totalProducts) * 100);
    const topTerms = Array.from(termFreq.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);

    return {
      totalProducts,
      cleanCount,
      flaggedCount,
      highCount,
      mediumCount,
      lowCount,
      totalHits,
      healthScore,
      categoryCounts,
      topTerms,
    };
  }, [scanResults]);

  const filteredResults = useMemo(() => {
    const q = localFilter.trim().toLowerCase();
    return scanResults.filter((r) => {
      if (riskFilter === "flagged" && r.hits.length === 0) return false;
      if (riskFilter === "HIGH" && r.riskLevel !== "HIGH") return false;
      if (riskFilter === "MEDIUM" && r.riskLevel !== "MEDIUM") return false;
      if (riskFilter === "LOW" && r.riskLevel !== "LOW") return false;
      if (riskFilter === "CLEAN" && r.riskLevel !== "CLEAN") return false;

      if (statusFilter !== "all" && r.product.status !== statusFilter) return false;

      if (categoryFilter !== "all") {
        const hasCat = r.hits.some((h) => h.category === categoryFilter);
        if (!hasCat) return false;
      }

      if (q) {
        const inTitle = (r.product.title || "").toLowerCase().includes(q);
        const inHandle = (r.product.handle || "").toLowerCase().includes(q);
        const inVendor = (r.product.vendor || "").toLowerCase().includes(q);
        const inHits = r.hits.some((h) => h.term.toLowerCase().includes(q));
        if (!inTitle && !inHandle && !inVendor && !inHits) return false;
      }

      return true;
    });
  }, [scanResults, localFilter, riskFilter, categoryFilter, statusFilter]);

  const inspectingItem = useMemo(() => {
    if (!inspectProductId) return null;
    return scanResults.find((r) => r.product.id === inspectProductId) || null;
  }, [inspectProductId, scanResults]);

  const isBusy = fetcher.state !== "idle";
  const currentIntent = fetcher.formData?.get("intent");

  const updateConfigField = (updater) => {
    setConfig((prev) => {
      const next = typeof updater === "function" ? updater(prev) : { ...prev, ...updater };
      return next;
    });
    setConfigDirty(true);
  };

  const handleSaveSettings = () => {
    setBannerMsg(null);
    fetcher.submit(
      { intent: "save_settings", settings: JSON.stringify(config) },
      { method: "post" }
    );
  };

  const handleDeepScan = (append = false) => {
    setBannerMsg(null);
    if (!append) {
      setSelectedIds([]);
      setInspectProductId(null);
      setEditDraft(null);
    }
    fetcher.submit(
      {
        intent: "deep_scan",
        searchQuery: storeQuery,
        after: append && pageInfo.endCursor ? pageInfo.endCursor : "",
        append: append ? "true" : "false",
      },
      { method: "post" }
    );
  };

  const openInspector = (item) => {
    setInspectProductId(item.product.id);
    setEditDraft({
      id: item.product.id,
      originalHandle: item.product.handle,
      title: item.previewClean.title,
      descriptionHtml: item.previewClean.descriptionHtml,
      tagsText: item.previewClean.tags.join(", "),
      vendor: item.previewClean.vendor,
      handle: item.previewClean.handle,
      seoTitle: item.previewClean.seoTitle,
      seoDescription: item.previewClean.seoDescription,
      status: item.product.status || "ACTIVE",
    });
  };

  const handleApplyCleanProduct = () => {
    if (!editDraft) return;
    setBannerMsg(null);
    const tagsArr = editDraft.tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    fetcher.submit(
      {
        intent: "clean_product",
        payload: JSON.stringify({
          id: editDraft.id,
          originalHandle: editDraft.originalHandle,
          title: editDraft.title,
          descriptionHtml: editDraft.descriptionHtml,
          tags: tagsArr,
          vendor: editDraft.vendor,
          handle: editDraft.handle,
          seoTitle: editDraft.seoTitle,
          seoDescription: editDraft.seoDescription,
          status: editDraft.status,
        }),
      },
      { method: "post" }
    );
  };

  const handleQuickCleanSingle = (item) => {
    setBannerMsg(null);
    fetcher.submit(
      {
        intent: "clean_product",
        payload: JSON.stringify({
          id: item.product.id,
          originalHandle: item.product.handle,
          title: item.previewClean.title,
          descriptionHtml: item.previewClean.descriptionHtml,
          tags: item.previewClean.tags,
          vendor: item.previewClean.vendor,
          handle: item.product.handle,
          seoTitle: item.previewClean.seoTitle,
          seoDescription: item.previewClean.seoDescription,
          status: item.product.status,
        }),
      },
      { method: "post" }
    );
  };

  const handleBatchCleanSelected = () => {
    const selectedItems = scanResults.filter(
      (r) => selectedIds.includes(r.product.id) && r.safeBatchChanges
    );
    if (selectedItems.length === 0) {
      setBannerMsg({
        tone: "info",
        title:
          lang === "zh"
            ? "所选商品没有可自动清洗的文本字段变更（例如仅 Handle 命中风险词需在单品面板确认）。"
            : "Selected products have no auto-cleanable text field changes (handle-only hits require single-product review).",
      });
      return;
    }

    setBannerMsg(null);
    const payload = selectedItems.map((item) => ({
      id: item.product.id,
      title: item.previewClean.title,
      descriptionHtml: item.previewClean.descriptionHtml,
      tags: item.previewClean.tags,
      vendor: item.previewClean.vendor,
      seoTitle: item.previewClean.seoTitle,
      seoDescription: item.previewClean.seoDescription,
    }));

    fetcher.submit(
      { intent: "batch_clean", items: JSON.stringify(payload) },
      { method: "post" }
    );
  };

  const handleQuarantineSelected = () => {
    const selectedItems = scanResults.filter((r) => selectedIds.includes(r.product.id));
    if (selectedItems.length === 0) return;

    const newHandles = Array.from(
      new Set([
        ...(config.quarantinedHandles || []),
        ...selectedItems.map((r) => r.product.handle).filter(Boolean),
      ])
    );
    const nextConfig = { ...config, quarantinedHandles: newHandles };
    setConfig(nextConfig);

    setBannerMsg(null);
    fetcher.submit(
      {
        intent: "quarantine_products",
        items: JSON.stringify(
          selectedItems.map((r) => ({
            id: r.product.id,
            title: r.product.title,
            handle: r.product.handle,
          }))
        ),
        settings: JSON.stringify(nextConfig),
      },
      { method: "post" }
    );
  };

  const handleAddAllowlistPhrase = (phrase) => {
    const clean = String(phrase || "").trim();
    if (!clean) return;
    const exists = (config.allowlist || []).some(
      (w) => w.toLowerCase() === clean.toLowerCase()
    );
    if (exists) return;
    updateConfigField((prev) => ({
      ...prev,
      allowlist: [...(prev.allowlist || []), clean],
    }));
    showToast(
      lang === "zh"
        ? `已将 "${clean}" 加入白名单（记得点击保存同步）。`
        : `Added "${clean}" to allowlist (save to sync).`
    );
  };

  const handleRemoveAllowlistPhrase = (phrase) => {
    updateConfigField((prev) => ({
      ...prev,
      allowlist: (prev.allowlist || []).filter((w) => w !== phrase),
    }));
  };

  const handleAddCustomRule = () => {
    const term = newRuleTerm.trim();
    if (!term) return;
    const rule = {
      id: `custom_${Date.now()}`,
      term,
      category: newRuleCategory,
      severity: newRuleSeverity,
      matchMode: newRuleMatchMode,
      replacement: newRuleReplacement,
      enabled: true,
    };
    updateConfigField((prev) => ({
      ...prev,
      customRules: [rule, ...(prev.customRules || [])],
    }));
    setNewRuleTerm("");
    setNewRuleReplacement("");
  };

  const handleExportCsv = () => {
    const esc = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = [
      [
        "Product ID",
        "Title",
        "Handle",
        "Status",
        "Risk Level",
        "Risk Score",
        "Field",
        "Matched Term",
        "Category",
        "Severity",
        "Suggested Replacement",
        "Context Snippet",
      ].join(","),
    ];

    for (const item of scanResults) {
      if (item.hits.length === 0) continue;
      for (const h of item.hits) {
        rows.push(
          [
            esc(item.product.id),
            esc(item.product.title),
            esc(item.product.handle),
            esc(item.product.status),
            esc(item.riskLevel),
            esc(item.riskScore),
            esc(h.field),
            esc(h.term),
            esc(h.category),
            esc(h.severity),
            esc(h.replacement || "(delete)"),
            esc(h.snippet),
          ].join(",")
        );
      }
    }

    const blob = new Blob(["\uFEFF" + rows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `catalogriskscan-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const categoryLabel = (cat) => {
    if (cat === "trademark") return t.catTrademark;
    if (cat === "medical") return t.catMedical;
    if (cat === "prohibited") return t.catProhibited;
    if (cat === "claims") return t.catClaims;
    return t.catCustom;
  };

  const fieldLabel = (field) => {
    const map = {
      title: t.fieldTitle,
      descriptionHtml: t.fieldDesc,
      tags: t.fieldTags,
      vendor: t.fieldVendor,
      handle: t.fieldHandle,
      seoTitle: t.fieldSeoTitle,
      seoDescription: t.fieldSeoDesc,
    };
    return map[field] || field;
  };

  const riskBadgeTone = (level) => {
    if (level === "HIGH") return "critical";
    if (level === "MEDIUM") return "warning";
    if (level === "LOW") return "attention";
    return "success";
  };

  const riskBadgeText = (level) => {
    if (level === "HIGH") return t.highRisk;
    if (level === "MEDIUM") return t.mediumRisk;
    if (level === "LOW") return t.lowRisk;
    return t.cleanStatus;
  };

  const allCombinedRules = useMemo(() => {
    const disabled = new Set(config.disabledRuleIds || []);
    const overrides = config.ruleOverrides || {};
    const list = [
      ...(config.customRules || []).map((c) => ({
        ...c,
        source: "custom",
        enabled: c.enabled !== false,
      })),
      ...BUILTIN_RULES.map((b) => ({
        ...b,
        source: "builtin",
        enabled: !disabled.has(b.id),
        replacement:
          overrides[b.id] && typeof overrides[b.id].replacement === "string"
            ? overrides[b.id].replacement
            : b.replacement,
      })),
    ];

    const q = ruleSearch.trim().toLowerCase();
    return list.filter((r) => {
      if (ruleCategoryTab !== "all" && r.category !== ruleCategoryTab) return false;
      if (q && !r.term.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [config, ruleSearch, ruleCategoryTab]);

  const toggleRuleEnabled = (rule) => {
    if (rule.source === "custom") {
      updateConfigField((prev) => ({
        ...prev,
        customRules: (prev.customRules || []).map((c) =>
          c.id === rule.id ? { ...c, enabled: !(c.enabled !== false) } : c
        ),
      }));
    } else {
      updateConfigField((prev) => {
        const set = new Set(prev.disabledRuleIds || []);
        if (set.has(rule.id)) set.delete(rule.id);
        else set.add(rule.id);
        return { ...prev, disabledRuleIds: Array.from(set) };
      });
    }
  };

  const updateRuleReplacement = (rule, nextRep) => {
    if (rule.source === "custom") {
      updateConfigField((prev) => ({
        ...prev,
        customRules: (prev.customRules || []).map((c) =>
          c.id === rule.id ? { ...c, replacement: nextRep } : c
        ),
      }));
    } else {
      updateConfigField((prev) => ({
        ...prev,
        ruleOverrides: {
          ...(prev.ruleOverrides || {}),
          [rule.id]: { replacement: nextRep },
        },
      }));
    }
  };

  const deleteCustomRule = (ruleId) => {
    updateConfigField((prev) => ({
      ...prev,
      customRules: (prev.customRules || []).filter((c) => c.id !== ruleId),
    }));
  };

  const themeEditorUrl = `https://${loaderData.shop}/admin/themes/current/editor?context=apps`;

  const tabs = [
    {
      id: "scanner",
      content: t.tabScanner,
      badge: summary.flaggedCount > 0 ? String(summary.flaggedCount) : undefined,
      panelID: "panel-scanner",
    },
    {
      id: "rules",
      content: t.tabRules,
      badge: String(activeRules.length),
      panelID: "panel-rules",
    },
    {
      id: "shield",
      content: t.tabShield,
      panelID: "panel-shield",
    },
    {
      id: "report",
      content: t.tabReport,
      panelID: "panel-report",
    },
  ];

  const toggleSelectProduct = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAllFlaggedInView = () => {
    const flaggedIds = filteredResults
      .filter((r) => r.hits.length > 0)
      .map((r) => r.product.id);
    setSelectedIds(flaggedIds);
  };

  return (
    <Page
      title={t.appTitle}
      subtitle={`${t.appSubtitle} · ${loaderData.shopName}`}
      primaryAction={{
        content: isBusy && currentIntent === "save_settings" ? t.saving : t.saveSync,
        onAction: handleSaveSettings,
        loading: isBusy && currentIntent === "save_settings",
      }}
      secondaryActions={[
        {
          content: isBusy && currentIntent === "deep_scan" ? t.deepScanning : t.deepScan,
          onAction: () => handleDeepScan(false),
          loading: isBusy && currentIntent === "deep_scan",
        },
        {
          content: t.themeEmbed,
          url: themeEditorUrl,
          external: true,
        },
        {
          content: t.langToggle,
          onAction: () => setLang((prev) => (prev === "en" ? "zh" : "en")),
        },
      ]}
    >
      <BlockStack gap="500">
        {loaderData.loadError && (
          <Banner title="Error loading catalog" tone="critical">
            <p>{loaderData.loadError}</p>
          </Banner>
        )}

        {configDirty && (
          <Banner
            title={
              lang === "zh"
                ? "规则或前台防卫配置有未保存的更改"
                : "You have unsaved rule or Storefront Shield changes"
            }
            tone="warning"
            action={{
              content: t.saveSync,
              onAction: handleSaveSettings,
              loading: isBusy && currentIntent === "save_settings",
            }}
          >
            <p>
              {lang === "zh"
                ? "保存后将同步更新到店铺主题嵌入块（CatalogRiskScan Shield）。"
                : "Save to persist rules and sync them to your storefront CatalogRiskScan Shield theme embed."}
            </p>
          </Banner>
        )}

        {bannerMsg && (
          <Banner
            title={bannerMsg.title}
            tone={bannerMsg.tone}
            onDismiss={() => setBannerMsg(null)}
          />
        )}

        {/* Top Summary KPI Strip */}
        <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400">
          <Card>
            <BlockStack gap="200">
              <Text as="p" variant="bodySm" tone="subdued">
                {t.kpiHealth}
              </Text>
              <InlineStack align="space-between" blockAlign="baseline">
                <Text as="p" variant="headingXl">
                  {summary.healthScore}%
                </Text>
                <Text as="span" variant="bodySm" tone="subdued">
                  {summary.cleanCount}/{summary.totalProducts} {t.cleanLabel}
                </Text>
              </InlineStack>
              <ProgressBar
                progress={summary.healthScore}
                size="small"
                tone={
                  summary.healthScore >= 85
                    ? "success"
                    : summary.healthScore >= 60
                      ? "highlight"
                      : "critical"
                }
              />
            </BlockStack>
          </Card>

          <Card>
            <BlockStack gap="200">
              <Text as="p" variant="bodySm" tone="subdued">
                {t.kpiFlagged}
              </Text>
              <Text as="p" variant="headingXl">
                {summary.flaggedCount}
              </Text>
              <InlineStack gap="100" wrap>
                <Badge tone="critical">{`${summary.highCount} ${t.highRisk}`}</Badge>
                <Badge tone="warning">{`${summary.mediumCount} ${t.mediumRisk}`}</Badge>
                <Badge tone="attention">{`${summary.lowCount} ${t.lowRisk}`}</Badge>
              </InlineStack>
            </BlockStack>
          </Card>

          <Card>
            <BlockStack gap="200">
              <Text as="p" variant="bodySm" tone="subdued">
                {t.kpiHits}
              </Text>
              <Text as="p" variant="headingXl">
                {summary.totalHits}
              </Text>
              <Text as="p" variant="bodySm" tone="subdued">
                {lang === "zh"
                  ? `已启用 ${activeRules.length} 条检测规则`
                  : `${activeRules.length} active rules · ${config.allowlist.length} allowlisted`}
              </Text>
            </BlockStack>
          </Card>

          <Card>
            <BlockStack gap="200">
              <Text as="p" variant="bodySm" tone="subdued">
                {t.kpiShield}
              </Text>
              <InlineStack align="space-between" blockAlign="center">
                <Badge tone={config.storefrontShieldEnabled ? "success" : "info"}>
                  {config.storefrontShieldEnabled
                    ? config.storefrontCleanMode === "monitor"
                      ? "Monitor Only"
                      : config.storefrontCleanMode === "redact"
                        ? "Auto-Redact"
                        : "Auto-Replace"
                    : "Disabled"}
                </Badge>
                <Button size="slim" onClick={() => setSelectedTab(2)}>
                  {lang === "zh" ? "配置" : "Configure"}
                </Button>
              </InlineStack>
              <Text as="p" variant="bodySm" tone="subdued">
                {config.quarantinedHandles.length > 0
                  ? lang === "zh"
                    ? `${config.quarantinedHandles.length} 个商品已标记隔离`
                    : `${config.quarantinedHandles.length} quarantined handle(s)`
                  : lang === "zh"
                    ? "前台实时兜底过滤与审计"
                    : "Live DOM & Theme Editor protection"}
              </Text>
            </BlockStack>
          </Card>
        </InlineGrid>

        {/* Main Workspace Card with Tabs */}
        <Card padding="0">
          <Tabs tabs={tabs} selected={selectedTab} onSelect={setSelectedTab}>
            <Box padding="400">
              {/* TAB 0: SCANNER & CLEANER */}
              {selectedTab === 0 && (
                <BlockStack gap="400">
                  {/* Single Product Diff Inspector & Cleaner Panel */}
                  {inspectingItem && editDraft && (
                    <Box
                      padding="400"
                      background="bg-surface-secondary"
                      borderWidth="025"
                      borderColor="border"
                      borderRadius="200"
                    >
                      <BlockStack gap="400">
                        <InlineStack align="space-between" blockAlign="center" wrap>
                          <BlockStack gap="100">
                            <InlineStack gap="200" blockAlign="center">
                              <Text as="h2" variant="headingMd">
                                {t.inspectorTitle}
                              </Text>
                              <Badge tone={riskBadgeTone(inspectingItem.riskLevel)}>
                                {`${riskBadgeText(inspectingItem.riskLevel)} (${inspectingItem.riskScore}/100)`}
                              </Badge>
                            </InlineStack>
                            <Text as="p" variant="bodySm" tone="subdued">
                              {inspectingItem.product.title} · /{inspectingItem.product.handle}
                            </Text>
                          </BlockStack>

                          <ButtonGroup>
                            <Button
                              size="slim"
                              onClick={() => openInspector(inspectingItem)}
                            >
                              {t.autoCleanAllFields}
                            </Button>
                            <Button
                              size="slim"
                              onClick={() =>
                                setEditDraft({
                                  id: inspectingItem.product.id,
                                  originalHandle: inspectingItem.product.handle,
                                  title: inspectingItem.product.title || "",
                                  descriptionHtml: inspectingItem.product.descriptionHtml || "",
                                  tagsText: (inspectingItem.product.tags || []).join(", "),
                                  vendor: inspectingItem.product.vendor || "",
                                  handle: inspectingItem.product.handle || "",
                                  seoTitle: inspectingItem.product.seo?.title || "",
                                  seoDescription: inspectingItem.product.seo?.description || "",
                                  status: inspectingItem.product.status || "ACTIVE",
                                })
                              }
                            >
                              {t.resetToOriginal}
                            </Button>
                            <Button
                              size="slim"
                              onClick={() => {
                                setInspectProductId(null);
                                setEditDraft(null);
                              }}
                            >
                              {t.closeInspector}
                            </Button>
                          </ButtonGroup>
                        </InlineStack>

                        {/* Hit Breakdown List */}
                        {inspectingItem.hits.length > 0 ? (
                          <BlockStack gap="200">
                            <Text as="h3" variant="headingSm">
                              {lang === "zh"
                                ? `检测到 ${inspectingItem.hits.length} 处风险命中`
                                : `Detected Hits (${inspectingItem.hits.length})`}
                            </Text>
                            <BlockStack gap="200">
                              {inspectingItem.hits.map((h, idx) => (
                                <Box
                                  key={`${h.field}_${h.term}_${idx}`}
                                  padding="200"
                                  background="bg-surface"
                                  borderWidth="025"
                                  borderColor="border"
                                  borderRadius="150"
                                >
                                  <InlineStack align="space-between" blockAlign="center" gap="200" wrap>
                                    <InlineStack gap="200" blockAlign="center" wrap>
                                      <Badge tone={h.severity === "HIGH" ? "critical" : h.severity === "MEDIUM" ? "warning" : "attention"}>
                                        {h.severity}
                                      </Badge>
                                      <Badge tone="info">{fieldLabel(h.field)}</Badge>
                                      <Text as="span" variant="bodyMd" fontWeight="semibold">
                                        {`"${h.matched}"`}
                                      </Text>
                                      <Text as="span" variant="bodySm" tone="subdued">
                                        {categoryLabel(h.category)} ·{" "}
                                        {h.replacement
                                          ? `→ "${h.replacement}"`
                                          : lang === "zh"
                                            ? "→ 建议移除"
                                            : "→ remove"}
                                      </Text>
                                    </InlineStack>
                                    <Button
                                      size="slim"
                                      onClick={() => handleAddAllowlistPhrase(h.matched)}
                                    >
                                      {t.addAllowlist}
                                    </Button>
                                  </InlineStack>
                                  <Box paddingBlockStart="100">
                                    <Text as="p" variant="bodySm" tone="subdued">
                                      {h.snippet}
                                    </Text>
                                  </Box>
                                </Box>
                              ))}
                            </BlockStack>
                          </BlockStack>
                        ) : (
                          <Banner tone="success" title={lang === "zh" ? "当前规则下未检测到风险词" : "No compliance risks detected under current rules"} />
                        )}

                        <Divider />

                        {/* Editable Side-by-Side Diff Form */}
                        <Layout>
                          <Layout.Section>
                            <BlockStack gap="300">
                              <TextField
                                label={`${t.fieldTitle} (Cleaned)`}
                                value={editDraft.title}
                                onChange={(val) =>
                                  setEditDraft((prev) => ({ ...prev, title: val }))
                                }
                                helpText={`Original: ${inspectingItem.product.title || "—"}`}
                                autoComplete="off"
                              />

                              <TextField
                                label={`${t.fieldDesc} HTML (HTML-safe cleaned)`}
                                value={editDraft.descriptionHtml}
                                onChange={(val) =>
                                  setEditDraft((prev) => ({ ...prev, descriptionHtml: val }))
                                }
                                multiline={5}
                                helpText={`Plain text preview: ${stripHtmlTags(editDraft.descriptionHtml).slice(0, 180)}${stripHtmlTags(editDraft.descriptionHtml).length > 180 ? "..." : ""}`}
                                autoComplete="off"
                              />

                              <InlineGrid columns={{ xs: 1, md: 2 }} gap="300">
                                <TextField
                                  label={t.fieldTags}
                                  value={editDraft.tagsText}
                                  onChange={(val) =>
                                    setEditDraft((prev) => ({ ...prev, tagsText: val }))
                                  }
                                  helpText={`Original: ${(inspectingItem.product.tags || []).join(", ") || "—"}`}
                                  autoComplete="off"
                                />
                                <TextField
                                  label={t.fieldVendor}
                                  value={editDraft.vendor}
                                  onChange={(val) =>
                                    setEditDraft((prev) => ({ ...prev, vendor: val }))
                                  }
                                  helpText={`Original: ${inspectingItem.product.vendor || "—"}`}
                                  autoComplete="off"
                                />
                              </InlineGrid>

                              <InlineGrid columns={{ xs: 1, md: 2 }} gap="300">
                                <TextField
                                  label={t.fieldHandle}
                                  value={editDraft.handle}
                                  onChange={(val) =>
                                    setEditDraft((prev) => ({ ...prev, handle: val }))
                                  }
                                  helpText={
                                    editDraft.handle !== editDraft.originalHandle
                                      ? lang === "zh"
                                        ? "Handle 已变更，保存时将自动创建旧链接 301 重定向。"
                                        : "Handle changed: Shopify will automatically create a redirect from the old URL."
                                      : `Original: ${editDraft.originalHandle}`
                                  }
                                  autoComplete="off"
                                />
                                <Select
                                  label={t.statusFilterLabel}
                                  options={[
                                    { label: "ACTIVE", value: "ACTIVE" },
                                    { label: "DRAFT (Quarantine)", value: "DRAFT" },
                                    { label: "ARCHIVED", value: "ARCHIVED" },
                                  ]}
                                  value={editDraft.status}
                                  onChange={(val) =>
                                    setEditDraft((prev) => ({ ...prev, status: val }))
                                  }
                                />
                              </InlineGrid>

                              <InlineGrid columns={{ xs: 1, md: 2 }} gap="300">
                                <TextField
                                  label={t.fieldSeoTitle}
                                  value={editDraft.seoTitle}
                                  onChange={(val) =>
                                    setEditDraft((prev) => ({ ...prev, seoTitle: val }))
                                  }
                                  helpText={`Original: ${inspectingItem.product.seo?.title || "—"}`}
                                  autoComplete="off"
                                />
                                <TextField
                                  label={t.fieldSeoDesc}
                                  value={editDraft.seoDescription}
                                  onChange={(val) =>
                                    setEditDraft((prev) => ({ ...prev, seoDescription: val }))
                                  }
                                  helpText={`Original: ${inspectingItem.product.seo?.description || "—"}`}
                                  autoComplete="off"
                                />
                              </InlineGrid>

                              <InlineStack align="end" gap="200">
                                <Button
                                  onClick={() => {
                                    setInspectProductId(null);
                                    setEditDraft(null);
                                  }}
                                >
                                  {t.closeInspector}
                                </Button>
                                <Button
                                  variant="primary"
                                  onClick={handleApplyCleanProduct}
                                  loading={isBusy && currentIntent === "clean_product"}
                                >
                                  {t.applyToShopify}
                                </Button>
                              </InlineStack>
                            </BlockStack>
                          </Layout.Section>
                        </Layout>
                      </BlockStack>
                    </Box>
                  )}

                  {/* Search & Filter Controls */}
                  <BlockStack gap="300">
                    <InlineGrid columns={{ xs: 1, md: "1fr auto" }} gap="300" alignItems="end">
                      <TextField
                        label={lang === "zh" ? "从 Shopify 店铺按条件拉取巡检" : "Query Shopify Catalog"}
                        labelHidden
                        value={storeQuery}
                        onChange={setStoreQuery}
                        placeholder={t.searchStorePlaceholder}
                        autoComplete="off"
                        clearButton
                        onClearButtonClick={() => setStoreQuery("")}
                      />
                      <Button
                        onClick={() => handleDeepScan(false)}
                        loading={isBusy && currentIntent === "deep_scan"}
                      >
                        {t.queryStoreBtn}
                      </Button>
                    </InlineGrid>

                    <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="300">
                      <TextField
                        label={lang === "zh" ? "本地快速筛选" : "Filter scanned results"}
                        value={localFilter}
                        onChange={setLocalFilter}
                        placeholder={t.searchLocalPlaceholder}
                        autoComplete="off"
                        clearButton
                        onClearButtonClick={() => setLocalFilter("")}
                      />
                      <Select
                        label={t.riskFilterLabel}
                        options={[
                          { label: lang === "zh" ? "全部商品" : "All Products", value: "all" },
                          { label: lang === "zh" ? "仅看有风险商品" : "Flagged Only", value: "flagged" },
                          { label: t.highRisk, value: "HIGH" },
                          { label: t.mediumRisk, value: "MEDIUM" },
                          { label: t.lowRisk, value: "LOW" },
                          { label: t.cleanStatus, value: "CLEAN" },
                        ]}
                        value={riskFilter}
                        onChange={setRiskFilter}
                      />
                      <Select
                        label={t.categoryFilterLabel}
                        options={[
                          { label: lang === "zh" ? "全部风险分类" : "All Categories", value: "all" },
                          { label: t.catTrademark, value: "trademark" },
                          { label: t.catMedical, value: "medical" },
                          { label: t.catProhibited, value: "prohibited" },
                          { label: t.catClaims, value: "claims" },
                          { label: t.catCustom, value: "custom" },
                        ]}
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                      />
                      <Select
                        label={t.statusFilterLabel}
                        options={[
                          { label: lang === "zh" ? "全部状态" : "All Statuses", value: "all" },
                          { label: "ACTIVE", value: "ACTIVE" },
                          { label: "DRAFT", value: "DRAFT" },
                          { label: "ARCHIVED", value: "ARCHIVED" },
                        ]}
                        value={statusFilter}
                        onChange={setStatusFilter}
                      />
                    </InlineGrid>

                    {/* Batch Action Bar */}
                    <InlineStack align="space-between" blockAlign="center" gap="200" wrap>
                      <InlineStack gap="200" blockAlign="center" wrap>
                        <Button size="slim" onClick={selectAllFlaggedInView}>
                          {t.selectAllFlagged}
                        </Button>
                        {selectedIds.length > 0 && (
                          <>
                            <Button size="slim" onClick={() => setSelectedIds([])}>
                              {`${t.clearSelection} (${selectedIds.length})`}
                            </Button>
                            <Button
                              size="slim"
                              variant="primary"
                              onClick={handleBatchCleanSelected}
                              loading={isBusy && currentIntent === "batch_clean"}
                            >
                              {`${t.batchCleanBtn} (${selectedIds.length})`}
                            </Button>
                            <Button
                              size="slim"
                              tone="critical"
                              onClick={handleQuarantineSelected}
                              loading={isBusy && currentIntent === "quarantine_products"}
                            >
                              {`${t.quarantineBtn} (${selectedIds.length})`}
                            </Button>
                          </>
                        )}
                      </InlineStack>

                      <InlineStack gap="200" blockAlign="center">
                        <Text as="span" variant="bodySm" tone="subdued">
                          {lang === "zh"
                            ? `显示 ${filteredResults.length} / 已扫描 ${scanResults.length} 件`
                            : `Showing ${filteredResults.length} of ${scanResults.length} scanned`}
                        </Text>
                        <Button
                          size="slim"
                          onClick={handleExportCsv}
                          disabled={summary.flaggedCount === 0}
                        >
                          {t.exportCsvBtn}
                        </Button>
                      </InlineStack>
                    </InlineStack>
                  </BlockStack>

                  <Divider />

                  {/* Product Findings List */}
                  {isBusy && currentIntent === "deep_scan" && (
                    <InlineStack gap="200" blockAlign="center" align="center">
                      <Spinner size="small" />
                      <Text as="span" variant="bodyMd">
                        {t.deepScanning}
                      </Text>
                    </InlineStack>
                  )}

                  {filteredResults.length === 0 ? (
                    <EmptyState
                      heading={t.noProductsTitle}
                      action={{
                        content: t.deepScan,
                        onAction: () => handleDeepScan(false),
                      }}
                      image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                    >
                      <p>{t.noProductsDesc}</p>
                    </EmptyState>
                  ) : (
                    <BlockStack gap="300">
                      {filteredResults.map((item) => {
                        const p = item.product;
                        const imgUrl = p.featuredMedia?.preview?.image?.url || "";
                        const numericId = extractNumericId(p.id);
                        const adminProductUrl = `https://${loaderData.shop}/admin/products/${numericId}`;
                        const isChecked = selectedIds.includes(p.id);

                        return (
                          <Box
                            key={p.id}
                            padding="300"
                            background={
                              item.riskLevel === "HIGH"
                                ? "bg-surface-critical"
                                : "bg-surface"
                            }
                            borderWidth="025"
                            borderColor="border"
                            borderRadius="200"
                          >
                            <InlineStack align="space-between" blockAlign="start" gap="300" wrap>
                              <InlineStack gap="300" blockAlign="start" wrap={false}>
                                <Box paddingBlockStart="100">
                                  <Checkbox
                                    label="Select product"
                                    labelHidden
                                    checked={isChecked}
                                    onChange={() => toggleSelectProduct(p.id)}
                                  />
                                </Box>

                                {imgUrl ? (
                                  <Thumbnail source={imgUrl} alt={p.title} size="small" />
                                ) : (
                                  <div
                                    style={{
                                      width: "40px",
                                      height: "40px",
                                      borderRadius: "8px",
                                      background: "#f3f4f6",
                                      border: "1px solid #e5e7eb",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      flexShrink: 0,
                                    }}
                                  >
                                    <svg
                                      width="18"
                                      height="18"
                                      viewBox="0 0 20 20"
                                      fill="none"
                                      aria-hidden="true"
                                    >
                                      <rect
                                        x="3"
                                        y="3"
                                        width="14"
                                        height="14"
                                        rx="2"
                                        stroke="#9ca3af"
                                        strokeWidth="1.5"
                                      />
                                      <path
                                        d="M6 13l3-3 2 2 3-4 2 5H6z"
                                        fill="#9ca3af"
                                      />
                                    </svg>
                                  </div>
                                )}

                                <BlockStack gap="150">
                                  <InlineStack gap="200" blockAlign="center" wrap>
                                    <Text as="h3" variant="headingSm">
                                      {p.title}
                                    </Text>
                                    <Badge tone={riskBadgeTone(item.riskLevel)}>
                                      {item.hits.length > 0
                                        ? `${riskBadgeText(item.riskLevel)} · ${item.hits.length} hit(s)`
                                        : riskBadgeText(item.riskLevel)}
                                    </Badge>
                                    <Badge tone={p.status === "ACTIVE" ? "success" : "info"}>
                                      {p.status}
                                    </Badge>
                                    {config.quarantinedHandles.includes(p.handle) && (
                                      <Badge tone="warning">Quarantined</Badge>
                                    )}
                                  </InlineStack>

                                  <Text as="p" variant="bodySm" tone="subdued">
                                    /{p.handle} {p.vendor ? `· ${p.vendor}` : ""}{" "}
                                    {p.productType ? `· ${p.productType}` : ""}
                                  </Text>

                                  {item.hits.length > 0 && (
                                    <InlineStack gap="150" wrap>
                                      {item.hits.slice(0, 6).map((h, idx) => (
                                        <Badge
                                          key={`${p.id}_${h.field}_${h.term}_${idx}`}
                                          tone={
                                            h.severity === "HIGH"
                                              ? "critical"
                                              : h.severity === "MEDIUM"
                                                ? "warning"
                                                : "attention"
                                          }
                                        >
                                          {`${fieldLabel(h.field)}: "${h.matched}"`}
                                        </Badge>
                                      ))}
                                      {item.hits.length > 6 && (
                                        <Badge tone="info">
                                          {`+${item.hits.length - 6} more`}
                                        </Badge>
                                      )}
                                    </InlineStack>
                                  )}
                                </BlockStack>
                              </InlineStack>

                              <ButtonGroup>
                                {item.safeBatchChanges && (
                                  <Button
                                    size="slim"
                                    variant="primary"
                                    onClick={() => handleQuickCleanSingle(item)}
                                    loading={isBusy && currentIntent === "clean_product"}
                                  >
                                    {t.quickCleanBtn}
                                  </Button>
                                )}
                                <Button
                                  size="slim"
                                  onClick={() => openInspector(item)}
                                >
                                  {t.inspectCleanBtn}
                                </Button>
                                <Button
                                  size="slim"
                                  url={adminProductUrl}
                                  external
                                >
                                  {t.editInAdmin}
                                </Button>
                              </ButtonGroup>
                            </InlineStack>
                          </Box>
                        );
                      })}
                    </BlockStack>
                  )}

                  {pageInfo.hasNextPage && (
                    <InlineStack align="center">
                      <Button
                        onClick={() => handleDeepScan(true)}
                        loading={isBusy && currentIntent === "deep_scan"}
                      >
                        {t.scanNext250}
                      </Button>
                    </InlineStack>
                  )}
                </BlockStack>
              )}

              {/* TAB 1: RULES & ALLOWLIST */}
              {selectedTab === 1 && (
                <BlockStack gap="500">
                  {/* Scan Fields */}
                  <Box>
                    <BlockStack gap="200">
                      <Text as="h2" variant="headingMd">
                        {lang === "zh" ? "扫描字段范围" : "Scanned Product Fields"}
                      </Text>
                      <Text as="p" variant="bodySm" tone="subdued">
                        {lang === "zh"
                          ? "商品描述将智能跳过 HTML 标签属性（如图片 URL、链接与样式类），仅清洗纯文本内容。"
                          : "HTML descriptions are parsed safely so tags, image URLs, and CSS classes are never modified—only visible text nodes are scanned and cleaned."}
                      </Text>
                      <InlineStack gap="400" wrap>
                        {[
                          ["title", t.fieldTitle],
                          ["descriptionHtml", t.fieldDesc],
                          ["tags", t.fieldTags],
                          ["vendor", t.fieldVendor],
                          ["handle", t.fieldHandle],
                          ["seoTitle", t.fieldSeoTitle],
                          ["seoDescription", t.fieldSeoDesc],
                        ].map(([key, label]) => (
                          <Checkbox
                            key={key}
                            label={label}
                            checked={Boolean(config.scanFields?.[key])}
                            onChange={(val) =>
                              updateConfigField((prev) => ({
                                ...prev,
                                scanFields: {
                                  ...(prev.scanFields || {}),
                                  [key]: val,
                                },
                              }))
                            }
                          />
                        ))}
                      </InlineStack>
                    </BlockStack>
                  </Box>

                  <Divider />

                  {/* Allowlist Manager */}
                  <BlockStack gap="300">
                    <Text as="h2" variant="headingMd">
                      {lang === "zh" ? "白名单 / 豁免词库 (Allowlist)" : "Allowlist / Authorized Exceptions"}
                    </Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      {lang === "zh"
                        ? '若某个合法短语包含敏感词（例如 "Apple Cider Vinegar" 中的 "Apple"），将其加入白名单即可自动豁免误报。'
                        : 'Prevent false positives for legitimate phrases or authorized brand lines (e.g. "apple cider" will prevent flagging "apple").'}
                    </Text>
                    <InlineGrid columns={{ xs: 1, md: "1fr auto" }} gap="300" alignItems="end">
                      <TextField
                        label={lang === "zh" ? "新增白名单短语" : "Add allowlist phrase"}
                        value={newAllowWord}
                        onChange={setNewAllowWord}
                        placeholder="e.g. apple cider, authorized dealer"
                        autoComplete="off"
                      />
                      <Button
                        onClick={() => {
                          handleAddAllowlistPhrase(newAllowWord);
                          setNewAllowWord("");
                        }}
                      >
                        {lang === "zh" ? "添加白名单" : "Add to Allowlist"}
                      </Button>
                    </InlineGrid>
                    {config.allowlist.length > 0 && (
                      <InlineStack gap="200" wrap>
                        {config.allowlist.map((w) => (
                          <Tag
                            key={w}
                            onRemove={() => handleRemoveAllowlistPhrase(w)}
                          >
                            {w}
                          </Tag>
                        ))}
                      </InlineStack>
                    )}
                  </BlockStack>

                  <Divider />

                  {/* Add Custom Rule */}
                  <BlockStack gap="300">
                    <Text as="h2" variant="headingMd">
                      {lang === "zh" ? "新增自定义违禁词 / 替换规则" : "Add Custom Compliance Rule"}
                    </Text>
                    <InlineGrid columns={{ xs: 1, sm: 2, md: 5 }} gap="300" alignItems="end">
                      <TextField
                        label={lang === "zh" ? "违禁词 / 侵权词" : "Blocked Term / Phrase"}
                        value={newRuleTerm}
                        onChange={setNewRuleTerm}
                        placeholder="e.g. gucci-style, cure-all"
                        autoComplete="off"
                      />
                      <Select
                        label={t.categoryFilterLabel}
                        options={[
                          { label: t.catCustom, value: "custom" },
                          { label: t.catTrademark, value: "trademark" },
                          { label: t.catMedical, value: "medical" },
                          { label: t.catProhibited, value: "prohibited" },
                          { label: t.catClaims, value: "claims" },
                        ]}
                        value={newRuleCategory}
                        onChange={setNewRuleCategory}
                      />
                      <Select
                        label={lang === "zh" ? "风险等级" : "Severity"}
                        options={[
                          { label: "HIGH", value: "HIGH" },
                          { label: "MEDIUM", value: "MEDIUM" },
                          { label: "LOW", value: "LOW" },
                        ]}
                        value={newRuleSeverity}
                        onChange={setNewRuleSeverity}
                      />
                      <Select
                        label={lang === "zh" ? "匹配模式" : "Match Mode"}
                        options={[
                          { label: lang === "zh" ? "整词边界" : "Whole Word", value: "word" },
                          { label: lang === "zh" ? "子串/中文" : "Substring / CJK", value: "substring" },
                        ]}
                        value={newRuleMatchMode}
                        onChange={setNewRuleMatchMode}
                      />
                      <TextField
                        label={lang === "zh" ? "自动清洗替换为 (留空即删除)" : "Replacement (blank = delete)"}
                        value={newRuleReplacement}
                        onChange={setNewRuleReplacement}
                        placeholder="e.g. premium"
                        autoComplete="off"
                      />
                    </InlineGrid>
                    <InlineStack align="start">
                      <Button variant="primary" onClick={handleAddCustomRule}>
                        {lang === "zh" ? "添加规则" : "Add Rule"}
                      </Button>
                    </InlineStack>
                  </BlockStack>

                  <Divider />

                  {/* Rule Dictionary Browser */}
                  <BlockStack gap="300">
                    <InlineStack align="space-between" blockAlign="center" wrap>
                      <Text as="h2" variant="headingMd">
                        {lang === "zh"
                          ? `规则词库管理 (${allCombinedRules.length})`
                          : `Rule Dictionary (${allCombinedRules.length})`}
                      </Text>
                      <Button
                        size="slim"
                        onClick={() =>
                          updateConfigField((prev) => ({
                            ...prev,
                            disabledRuleIds: [],
                            ruleOverrides: {},
                          }))
                        }
                      >
                        {lang === "zh" ? "重置内置规则默认状态" : "Reset Built-in Defaults"}
                      </Button>
                    </InlineStack>

                    <InlineGrid columns={{ xs: 1, md: "1fr 240px" }} gap="300">
                      <TextField
                        label="Search rules"
                        labelHidden
                        value={ruleSearch}
                        onChange={setRuleSearch}
                        placeholder={lang === "zh" ? "搜索关键词..." : "Filter rules by keyword..."}
                        autoComplete="off"
                        clearButton
                        onClearButtonClick={() => setRuleSearch("")}
                      />
                      <Select
                        label="Category"
                        labelHidden
                        options={[
                          { label: lang === "zh" ? "全部分类" : "All Categories", value: "all" },
                          { label: t.catTrademark, value: "trademark" },
                          { label: t.catMedical, value: "medical" },
                          { label: t.catProhibited, value: "prohibited" },
                          { label: t.catClaims, value: "claims" },
                          { label: t.catCustom, value: "custom" },
                        ]}
                        value={ruleCategoryTab}
                        onChange={setRuleCategoryTab}
                      />
                    </InlineGrid>

                    <BlockStack gap="200">
                      {allCombinedRules.map((rule) => (
                        <Box
                          key={rule.id}
                          padding="200"
                          background={rule.enabled ? "bg-surface" : "bg-surface-secondary"}
                          borderWidth="025"
                          borderColor="border"
                          borderRadius="150"
                        >
                          <InlineStack align="space-between" blockAlign="center" gap="300" wrap>
                            <InlineStack gap="200" blockAlign="center" wrap>
                              <Checkbox
                                label={rule.term}
                                checked={rule.enabled}
                                onChange={() => toggleRuleEnabled(rule)}
                              />
                              <Badge
                                tone={
                                  rule.severity === "HIGH"
                                    ? "critical"
                                    : rule.severity === "MEDIUM"
                                      ? "warning"
                                      : "attention"
                                }
                              >
                                {rule.severity}
                              </Badge>
                              <Badge tone="info">{categoryLabel(rule.category)}</Badge>
                              {rule.source === "custom" && <Badge tone="new">Custom</Badge>}
                            </InlineStack>

                            <InlineStack gap="200" blockAlign="center">
                              <div style={{ width: "180px" }}>
                                <TextField
                                  label="Replacement"
                                  labelHidden
                                  value={rule.replacement}
                                  onChange={(val) => updateRuleReplacement(rule, val)}
                                  placeholder={lang === "zh" ? "(留空则直接移除)" : "(delete)"}
                                  autoComplete="off"
                                />
                              </div>
                              {rule.source === "custom" && (
                                <Button
                                  size="slim"
                                  tone="critical"
                                  onClick={() => deleteCustomRule(rule.id)}
                                >
                                  {lang === "zh" ? "删除" : "Delete"}
                                </Button>
                              )}
                            </InlineStack>
                          </InlineStack>
                        </Box>
                      ))}
                    </BlockStack>
                  </BlockStack>
                </BlockStack>
              )}

              {/* TAB 2: STOREFRONT SHIELD */}
              {selectedTab === 2 && (
                <Layout>
                  <Layout.Section>
                    <BlockStack gap="400">
                      <Banner tone="info" title={lang === "zh" ? "前台实时防卫如何协同工作" : "How CatalogRiskScan Shield Works on Your Storefront"}>
                        <p>
                          {lang === "zh"
                            ? "当你在 Shopify 主题编辑器启用「CatalogRiskScan Shield」应用嵌入块后，前台将在渲染时兜底替换/打码遗漏的违禁词，并在主题编辑器预览中提供实时风险提示悬浮窗。"
                            : 'When the "CatalogRiskScan Shield" App Embed is active in your Theme Editor, it sanitizes residual prohibited terms across storefront DOM nodes in real time, renders optional regulatory disclaimers, and provides a private live inspector inside Theme Editor.'}
                        </p>
                      </Banner>

                      <Checkbox
                        label={
                          lang === "zh"
                            ? "开启前台实时违禁词兜底清洗防卫"
                            : "Enable Storefront Runtime Compliance Shield"
                        }
                        checked={Boolean(config.storefrontShieldEnabled)}
                        onChange={(val) =>
                          updateConfigField({ storefrontShieldEnabled: val })
                        }
                      />

                      <Select
                        label={lang === "zh" ? "前台处理策略" : "Storefront Protection Mode"}
                        options={[
                          {
                            label:
                              lang === "zh"
                                ? "自动替换为安全词（无替换词则移除）"
                                : "Auto-Replace with safe terms (remove if blank)",
                            value: "replace",
                          },
                          {
                            label:
                              lang === "zh"
                                ? "打码脱敏为 [redacted]"
                                : "Redact / Mask risky words as [redacted]",
                            value: "redact",
                          },
                          {
                            label:
                              lang === "zh"
                                ? "仅监控（不修改顾客端文本，仅在主题编辑器显示检测结果）"
                                : "Monitor Only (no DOM edits; Theme Editor inspector only)",
                            value: "monitor",
                          },
                        ]}
                        value={config.storefrontCleanMode}
                        onChange={(val) =>
                          updateConfigField({ storefrontCleanMode: val })
                        }
                      />

                      <Checkbox
                        label={
                          lang === "zh"
                            ? "在 Shopify 主题编辑器预览中显示悬浮合规巡检窗（仅商家可见）"
                            : "Show Live Risk Inspector pill inside Shopify Theme Editor (merchant-only)"
                        }
                        checked={config.showThemeEditorInspector !== false}
                        onChange={(val) =>
                          updateConfigField({ showThemeEditorInspector: val })
                        }
                      />

                      <Divider />

                      <Checkbox
                        label={
                          lang === "zh"
                            ? "在商品页展示监管合规免责声明横幅"
                            : "Display Regulatory / Compliance Disclaimer Banner"
                        }
                        checked={Boolean(config.showComplianceNotice)}
                        onChange={(val) =>
                          updateConfigField({ showComplianceNotice: val })
                        }
                      />

                      {config.showComplianceNotice && (
                        <BlockStack gap="300">
                          <Select
                            label={lang === "zh" ? "横幅显示范围" : "Disclaimer Display Scope"}
                            options={[
                              {
                                label:
                                  lang === "zh"
                                    ? "仅高风险/已隔离或包含敏感词的商品页"
                                    : "Flagged / Quarantined product pages only",
                                value: "flagged_only",
                              },
                              {
                                label:
                                  lang === "zh"
                                    ? "全店所有商品页"
                                    : "All product pages",
                                value: "all_products",
                              },
                            ]}
                            value={config.noticeScope}
                            onChange={(val) =>
                              updateConfigField({ noticeScope: val })
                            }
                          />

                          <TextField
                            label={lang === "zh" ? "免责声明文案" : "Disclaimer Text"}
                            value={config.complianceNoticeText}
                            onChange={(val) =>
                              updateConfigField({ complianceNoticeText: val })
                            }
                            multiline={3}
                            autoComplete="off"
                          />

                          <InlineStack gap="200" wrap>
                            <Button
                              size="slim"
                              onClick={() =>
                                updateConfigField({
                                  complianceNoticeText:
                                    "Notice: These statements have not been evaluated by the FDA. This product is not intended to diagnose, treat, cure, or prevent any disease.",
                                })
                              }
                            >
                              FDA / Supplement Preset
                            </Button>
                            <Button
                              size="slim"
                              onClick={() =>
                                updateConfigField({
                                  complianceNoticeText:
                                    "Compatibility Notice: Independent third-party accessory. All brand names and trademarks belong to their respective owners.",
                                })
                              }
                            >
                              Compatibility Disclaimer Preset
                            </Button>
                          </InlineStack>

                          <InlineStack gap="400" wrap>
                            <InlineStack gap="200" blockAlign="center">
                              <Text as="span" variant="bodySm">
                                {lang === "zh" ? "背景色" : "Background"}
                              </Text>
                              <input
                                type="color"
                                value={config.noticeBgColor}
                                onChange={(e) =>
                                  updateConfigField({ noticeBgColor: e.target.value })
                                }
                              />
                            </InlineStack>
                            <InlineStack gap="200" blockAlign="center">
                              <Text as="span" variant="bodySm">
                                {lang === "zh" ? "文字颜色" : "Text color"}
                              </Text>
                              <input
                                type="color"
                                value={config.noticeTextColor}
                                onChange={(e) =>
                                  updateConfigField({ noticeTextColor: e.target.value })
                                }
                              />
                            </InlineStack>
                          </InlineStack>
                        </BlockStack>
                      )}

                      <Divider />

                      <BlockStack gap="200">
                        <Text as="h3" variant="headingSm">
                          {lang === "zh"
                            ? "隔离/高风险商品 Handle 列表"
                            : "Quarantined / Flagged Product Handles"}
                        </Text>
                        <InlineGrid columns={{ xs: 1, md: "1fr auto" }} gap="200" alignItems="end">
                          <TextField
                            label="Add handle"
                            labelHidden
                            value={quarantineHandleInput}
                            onChange={setQuarantineHandleInput}
                            placeholder="e.g. herbal-wellness-drops"
                            autoComplete="off"
                          />
                          <Button
                            onClick={() => {
                              const h = quarantineHandleInput.trim();
                              if (!h) return;
                              if (!config.quarantinedHandles.includes(h)) {
                                updateConfigField((prev) => ({
                                  ...prev,
                                  quarantinedHandles: [...prev.quarantinedHandles, h],
                                }));
                              }
                              setQuarantineHandleInput("");
                            }}
                          >
                            {lang === "zh" ? "添加 Handle" : "Add Handle"}
                          </Button>
                        </InlineGrid>
                        {config.quarantinedHandles.length > 0 && (
                          <InlineStack gap="200" wrap>
                            {config.quarantinedHandles.map((h) => (
                              <Tag
                                key={h}
                                onRemove={() =>
                                  updateConfigField((prev) => ({
                                    ...prev,
                                    quarantinedHandles: prev.quarantinedHandles.filter(
                                      (x) => x !== h
                                    ),
                                  }))
                                }
                              >
                                {h}
                              </Tag>
                            ))}
                          </InlineStack>
                        )}
                      </BlockStack>
                    </BlockStack>
                  </Layout.Section>

                  <Layout.Section variant="oneThird">
                    <Card>
                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          {lang === "zh" ? "前台效果实时预览" : "Storefront Shield Preview"}
                        </Text>

                        <Box
                          borderWidth="025"
                          borderColor="border"
                          borderRadius="200"
                          overflowX="hidden"
                          overflowY="hidden"
                        >
                          {config.showComplianceNotice && (
                            <div
                              style={{
                                backgroundColor: config.noticeBgColor,
                                color: config.noticeTextColor,
                                padding: "8px 12px",
                                fontSize: "12px",
                                lineHeight: 1.4,
                                borderBottom: "1px solid rgba(0,0,0,0.08)",
                              }}
                            >
                              &#9888; {config.complianceNoticeText}
                            </div>
                          )}
                          <div style={{ padding: "14px", background: "#ffffff" }}>
                            <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}>
                              {config.storefrontShieldEnabled &&
                              config.storefrontCleanMode !== "monitor"
                                ? config.storefrontCleanMode === "redact"
                                  ? "[redacted] Wellness Formula"
                                  : "Quality-tested Wellness Formula"
                                : "FDA approved Cure-All Wellness Formula"}
                            </div>
                            <div style={{ fontSize: "12px", color: "#4b5563" }}>
                              {config.storefrontShieldEnabled &&
                              config.storefrontCleanMode !== "monitor"
                                ? config.storefrontCleanMode === "redact"
                                  ? "Supports daily balance — [redacted] formula."
                                  : "Supports daily balance — satisfaction-focused formula."
                                : "Cures fatigue fast — 100% guaranteed results."}
                            </div>
                          </div>
                        </Box>

                        {config.showThemeEditorInspector !== false && (
                          <div
                            style={{
                              background: "#111827",
                              color: "#ffffff",
                              borderRadius: "999px",
                              padding: "8px 14px",
                              fontSize: "12px",
                              fontWeight: 600,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <span
                              style={{
                                width: "8px",
                                height: "8px",
                                borderRadius: "50%",
                                background: "#f59e0b",
                              }}
                            />
                            CatalogRiskScan: 2 risk term(s) on page
                          </div>
                        )}

                        <Button
                          variant="primary"
                          onClick={handleSaveSettings}
                          loading={isBusy && currentIntent === "save_settings"}
                        >
                          {t.saveSync}
                        </Button>
                        <Button url={themeEditorUrl} external>
                          {t.themeEmbed}
                        </Button>
                      </BlockStack>
                    </Card>
                  </Layout.Section>
                </Layout>
              )}

              {/* TAB 3: COMPLIANCE REPORT */}
              {selectedTab === 3 && (
                <BlockStack gap="500">
                  <InlineGrid columns={{ xs: 1, md: 2 }} gap="400">
                    <Card>
                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          {lang === "zh" ? "风险分类分布" : "Risk Breakdown by Category"}
                        </Text>
                        {[
                          ["trademark", t.catTrademark, "critical"],
                          ["medical", t.catMedical, "critical"],
                          ["prohibited", t.catProhibited, "warning"],
                          ["claims", t.catClaims, "highlight"],
                          ["custom", t.catCustom, "primary"],
                        ].map(([cat, label, tone]) => {
                          const count = summary.categoryCounts[cat] || 0;
                          const pct =
                            summary.totalHits > 0
                              ? Math.round((count / summary.totalHits) * 100)
                              : 0;
                          return (
                            <BlockStack key={cat} gap="100">
                              <InlineStack align="space-between">
                                <Text as="span" variant="bodySm">
                                  {label}
                                </Text>
                                <Text as="span" variant="bodySm" fontWeight="semibold">
                                  {`${count} (${pct}%)`}
                                </Text>
                              </InlineStack>
                              <ProgressBar progress={pct} size="small" tone={tone} />
                            </BlockStack>
                          );
                        })}
                      </BlockStack>
                    </Card>

                    <Card>
                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          {lang === "zh" ? "高频命中风险词 Top 15" : "Top Recurring Risk Terms"}
                        </Text>
                        {summary.topTerms.length === 0 ? (
                          <Banner
                            tone="success"
                            title={
                              lang === "zh"
                                ? "已扫描商品全部合规，暂无命中词"
                                : "All scanned products are clean!"
                            }
                          />
                        ) : (
                          <BlockStack gap="200">
                            {summary.topTerms.map((item) => (
                              <InlineStack
                                key={item.term}
                                align="space-between"
                                blockAlign="center"
                              >
                                <InlineStack gap="200" blockAlign="center">
                                  <Badge
                                    tone={
                                      item.severity === "HIGH"
                                        ? "critical"
                                        : item.severity === "MEDIUM"
                                          ? "warning"
                                          : "attention"
                                    }
                                  >
                                    {`${item.count}x`}
                                  </Badge>
                                  <Text as="span" variant="bodyMd" fontWeight="semibold">
                                    {item.term}
                                  </Text>
                                  <Text as="span" variant="bodySm" tone="subdued">
                                    {categoryLabel(item.category)}
                                  </Text>
                                </InlineStack>
                                <Button
                                  size="slim"
                                  onClick={() => handleAddAllowlistPhrase(item.term)}
                                >
                                  {t.addAllowlist}
                                </Button>
                              </InlineStack>
                            ))}
                          </BlockStack>
                        )}
                      </BlockStack>
                    </Card>
                  </InlineGrid>

                  <Card>
                    <BlockStack gap="200">
                      <Text as="h2" variant="headingMd">
                        {lang === "zh"
                          ? "支付风控与广告渠道上架检查清单"
                          : "Payment Gateway & Ad Policy Readiness Checklist"}
                      </Text>
                      <Text as="p" variant="bodySm">
                        {lang === "zh"
                          ? "1. 清洗全部 HIGH 级别品牌侵权词与医疗宣称词（避免 Shopify Payments / Stripe / PayPal 冻结资金或 GMC 封户）。"
                          : "1. Clean or quarantine all HIGH severity trademark & medical claim hits before submitting feeds to Google Merchant Center, Meta Ads, or Shopify Payments."}
                      </Text>
                      <Text as="p" variant="bodySm">
                        {lang === "zh"
                          ? "2. 若为授权经销商或存在组合词误报（如 Apple Cider），请将其加入白名单并点击「保存并同步前台防卫」。"
                          : "2. Add legitimate brand exceptions or compound phrases to your Allowlist to keep future scans accurate."}
                      </Text>
                      <Text as="p" variant="bodySm">
                        {lang === "zh"
                          ? "3. 在主题编辑器 App embeds 中开启 CatalogRiskScan Shield，为店铺前台提供实时文字防卫与监管免责声明。"
                          : "3. Enable the CatalogRiskScan Shield App Embed in Theme Editor for live storefront protection and Theme Editor compliance inspection."}
                      </Text>
                    </BlockStack>
                  </Card>
                </BlockStack>
              )}
            </Box>
          </Tabs>
        </Card>
      </BlockStack>
    </Page>
  );
}
