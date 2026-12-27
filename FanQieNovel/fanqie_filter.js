/**
 * fanqie_filter.js — 番茄小说去广告单脚本｜2026-12-28｜作者 Suzuki
 * 详细记录见 NOTES.md；必需内容（书籍/章节/音频标识）一律保留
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

const INCENTIVE_RE = /^https?:\/\/ad\.zijieapi\.com\/api\/(?:ad\/v1\/(?:inspire|inspire_preload|inspire_send)|incentive\/)/;
const PROMO_PATH_RE = /^https?:\/\/(?:ad\.zijieapi\.com\/api\/ad\/(?:v1\/(?:banner|patch|aggregate|recall_ads|byte_union|live_cmm)|splash\/|v2\/ack\/splash|union\/sdk\/get_ads)|ib\.snssdk\.com\/api\/ad\/)/;

(function () {
  const body = (typeof $response !== "undefined" && $response) ? $response.body : null;
  if (body) {
    let obj;
    try { obj = JSON.parse(body); } catch (err) { $done({}); return; }
    if (safeFilter(obj) === 0) { $done({}); return; }
    $done({ body: JSON.stringify(obj) });
    return;
  }
  const url = (typeof $request !== "undefined" && $request) ? ($request.url || "") : "";
  if (!PROMO_PATH_RE.test(url) || INCENTIVE_RE.test(url)) { $done({}); return; }
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };
  if (typeof $task !== "undefined") {
    $done({ status: "HTTP/1.1 200 OK", headers: headers, body: EMPTY_BODY });
    return;
  }
  $done({ response: { status: 200, headers: headers, body: EMPTY_BODY } });
})();
