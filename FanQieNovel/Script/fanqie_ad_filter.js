/**
 * fanqie_ad_filter.js — 番茄信息流广告过滤器（ChaJian 修复版）
 *
 * 借鉴 taiji951906413/loon-resource 并按实测副作用修复：
 *   1) 只匹配番茄接口，不碰即时通讯、图片、音频与视频流量
 *   2) 带书籍/剧集/章节/音频标识的内容一律保留
 *   3) 过滤会删空列表时原样放行
 *   4) 单对象广告字段置空/广告开关 2026-12-22 实测导致章节异常，不启用
 *
 * 2026-12-22 清理收尾：删除 log/all/off、ADKEY、通知与结构日志等诊断功能，
 * 只保留纯 filter。番茄主接口存在证书校验/QUIC 绕过，脚本只能过滤可达的
 * 信息流接口；听书全屏主要靠插件规则拦截广告 SDK、素材与接口，非完全去广告。
 * 作者：Suzuki（借鉴 taiji951906413，见仓库 README 致谢）
 */

const AD_FLAG_KEYS = [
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
const AD_TYPE_VALUES = [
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
  for (let i = 0; i < AD_FLAG_KEYS.length; i++) {
    if (truthy(o[AD_FLAG_KEYS[i]])) return true;
  }
  for (let i = 0; i < TYPE_KEYS.length; i++) {
    const v = o[TYPE_KEYS[i]];
    if (typeof v === "string" && AD_TYPE_VALUES.indexOf(v.toLowerCase()) >= 0) return true;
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

(function () {
  const body = (typeof $response !== "undefined" && $response) ? $response.body : null;
  if (!body) { $done({}); return; }
  let obj;
  try { obj = JSON.parse(body); } catch (e) { $done({}); return; }
  if (safeFilter(obj) === 0) { $done({}); return; }
  $done({ body: JSON.stringify(obj) });
})();
