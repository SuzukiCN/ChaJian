/**
 * empty_ad.js — 番茄广告接口空列表响应（ChaJian 自有实现）
 *
 * 借鉴 sweliar/loon-fanqie-adblock 的空列表思路与 aixi134/fanqie-loon-adblock
 * 的接口路径清单（见仓库 README 致谢）：对广告接口路径在 http-request 阶段
 * 直接返回结构化空列表 JSON（HTTP 200），让阅读器 SDK 走正常的
 * "list empty" 分支，避免整域硬 REJECT 触发 defaultAd 空白占位卡或重试。
 *
 * 激励接口（inspire/incentive）一律放行，保看视频领听书时长；
 * 非广告路径一律不碰。空 JSON 结构为多字段兜底，尚未在作者设备实测，
 * SDK 是否接受以真机复测为准；非完全去广告。
 * 作者：Suzuki
 */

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
// 广告接口路径：返回空列表
const AD_PATH_RE = /^https?:\/\/(?:ad\.zijieapi\.com\/api\/ad\/(?:v1\/(?:banner|patch|aggregate|recall_ads|byte_union|live_cmm)|splash\/|v2\/ack\/splash|union\/sdk\/get_ads)|ib\.snssdk\.com\/api\/ad\/)/;

(function () {
  const url = (typeof $request !== "undefined" && $request) ? ($request.url || "") : "";
  if (!AD_PATH_RE.test(url) || INCENTIVE_RE.test(url)) { $done({}); return; }
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  };
  // QuantumultX：script-request-header 返回带 status 的字典即为直接响应
  // （官方 1.5.0 起支持，status 须为 "HTTP/1.1 200 OK" 形式）
  if (typeof $task !== "undefined") {
    $done({ status: "HTTP/1.1 200 OK", headers: headers, body: EMPTY_BODY });
    return;
  }
  // Loon / Stash / Shadowrocket：$done({response:{status,headers,body}})
  $done({ response: { status: 200, headers: headers, body: EMPTY_BODY } });
})();
