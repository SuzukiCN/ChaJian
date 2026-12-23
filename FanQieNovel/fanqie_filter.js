/**
 * fanqie_filter.js — 番茄过滤单脚本（ChaJian 合并版）
 *
 * 2026-12-22 原 旧过滤脚本（信息流过滤）与 旧空列表脚本（推广接口
 * 空列表）合并为单文件，按阶段分支：
 *   http-response：过滤可达信息流接口带推广标记的条目，带书籍/剧集/章节/
 *     音频标识的内容一律保留，过滤会删空列表（>=3 项）时原样放行；
 *     单对象推广字段置空/推广开关 2026-12-22 实测导致章节异常，不启用。
 *   http-request：推广接口路径直接返回结构化空列表 JSON（HTTP 200），
 *     激励 inspire/incentive 一律放行保领听书时长，非推广路径不碰。
 *
 * 借鉴 taiji951906413/loon-resource（过滤，含实测副作用修复）、
 * sweliar/loon-fanqie-adblock（空列表思路）、aixi134/fanqie-loon-adblock
 * （接口路径），见仓库 README 致谢。番茄主接口存在证书校验/QUIC 不走脚本，
 * 脚本只能处理可达接口；听书全屏主要靠插件规则过滤，非完全过滤。
 * 空 JSON 结构为多字段兜底，尚未真机触发实测，SDK 是否接受待复测。
 * 作者：Suzuki
 */

const PROMO_FLAG_KEYS = [
  "is_ad", "isAd", "is_advert", "isAdvert", "is_advertisement", "isAdvertisement",
  "ad_info", "adInfo", "ad_data", "adData", "ad_extra", "adExtra",
  "ad_id", "adId", "ad_type", "adType", "adv_info", "advInfo",
  "commercial_info", "commercialInfo", "is_commercial", "isCommercial",
  "ad_label", "adLabel", "ad_tag", "adTag", "ad_source", "adSource",
  "is_promotion", "isPromotion", "promotion_info", "promotionInfo"
];
const TYPE_KEYS = [
  "cell_type", "cellType", "item_type", "itemType",
  "card_type", "cardType", "content_type", "contentType",
  "render_type", "renderType", "type"
];
const PROMO_TYPE_VALUES = [
  "ad", "adv", "advert", "advertisement", "ad_card", "adcard", "ad_cell",
  "commercial", "promotion", "promoted", "sponsor", "sponsored"
];
const CONTENT_KEYS = [
  "book_id", "bookId", "series_id", "seriesId", "drama_id", "dramaId",
  "chapter_id", "chapterId", "item_id", "itemId", "audio_id", "audioId",
  "book_name", "bookName", "series_name", "seriesName"
];

function truthy(v) {
  if (v === undefined || v === null || v === false || v === 0 || v === "") return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.keys(v).length > 0;
  return true;
}

function looksLikeAd(o) {
  if (!o || typeof o !== "object" || Array.isArray(o)) return false;
  for (let i = 0; i < CONTENT_KEYS.length; i++) {
    if (truthy(o[CONTENT_KEYS[i]])) return false;
  }
  for (let i = 0; i < PROMO_FLAG_KEYS.length; i++) {
    if (truthy(o[PROMO_FLAG_KEYS[i]])) return true;
  }
  for (let i = 0; i < TYPE_KEYS.length; i++) {
    const v = o[TYPE_KEYS[i]];
    if (typeof v === "string" && PROMO_TYPE_VALUES.indexOf(v.toLowerCase()) >= 0) return true;
  }
  return !!(o.ad && typeof o.ad === "object" && Object.keys(o.ad).length > 0);
}

function safeFilter(root) {
  let removed = 0;
  function pass(node) {
    if (Array.isArray(node)) {
      const keep = node.filter(function (item) { return !looksLikeAd(item); });
      // 删空护栏：原本至少 3 项且会全删时原样保留，避免误伤内容列表
      if (!(keep.length === 0 && node.length >= 3) && keep.length !== node.length) {
        removed += node.length - keep.length;
        node.length = 0;
        for (let i = 0; i < keep.length; i++) node.push(keep[i]);
      }
      for (let i = 0; i < node.length; i++) pass(node[i]);
      return;
    }
    if (node && typeof node === "object") {
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) pass(node[keys[i]]);
    }
  }
  pass(root);
  return removed;
}

const EMPTY_BODY = JSON.stringify({
  code: 0,
  err_no: 0,
  message: "success",
  msg: "success",
  data: {
    ad_data: [],
    ad_items: [],
    list: [],
    creatives: [],
    ads: []
  },
  ads: [],
  data_list: []
});

// 激励/领时长接口：放行
const INCENTIVE_RE = /^https?:\/\/ad\.zijieapi\.com\/api\/(?:ad\/v1\/(?:inspire|inspire_preload|inspire_send)|incentive\/)/;
// 推广接口路径：返回空列表
const PROMO_PATH_RE = /^https?:\/\/(?:ad\.zijieapi\.com\/api\/ad\/(?:v1\/(?:banner|patch|aggregate|recall_ads|byte_union|live_cmm)|splash\/|v2\/ack\/splash|union\/sdk\/get_ads)|ib\.snssdk\.com\/api\/ad\/)/;

(function () {
  // http-response 阶段：信息流过滤（$response 存在且带 body）
  const body = (typeof $response !== "undefined" && $response) ? $response.body : null;
  if (body) {
    let obj;
    try { obj = JSON.parse(body); } catch (err) { $done({}); return; }
    if (safeFilter(obj) === 0) { $done({}); return; }
    $done({ body: JSON.stringify(obj) });
    return;
  }
  // http-request 阶段：推广接口空列表，激励放行
  const url = (typeof $request !== "undefined" && $request) ? ($request.url || "") : "";
  if (!PROMO_PATH_RE.test(url) || INCENTIVE_RE.test(url)) { $done({}); return; }
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };
  // QuantumultX：script-request-header 返回带 status 的字典即为直接响应
  if (typeof $task !== "undefined") {
    $done({ status: "HTTP/1.1 200 OK", headers: headers, body: EMPTY_BODY });
    return;
  }
  // Loon / Stash / Shadowrocket：$done({response:{status,headers,body}})
  $done({ response: { status: 200, headers: headers, body: EMPTY_BODY } });
})();
