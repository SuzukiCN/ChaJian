/**
 * fanqie_ad_filter.js — 番茄信息流广告过滤器（Loon，ChaJian 修复版）
 *
 * 借鉴 taiji951906413/loon-resource 的 fanqie_ad_filter.js 并按实测副作用修复：
 *   1) 脚本只匹配番茄接口（插件正则已去掉 imapi 即时通讯接口，客服聊天不受影响）
 *   2) 带书籍/剧集/章节/音频标识的条目一律保留（短剧、书卡不误删）
 *   3) 过滤会删空列表时原样放行（防误伤护栏，沿用原版）
 *   4) 只改 JSON 响应体，不碰图片/音频/视频流量（封面、商品图、听书不受影响）
 *   5) 存储适配 QX 的 $prefs 与 Loon/Shadowrocket/Stash 的 $persistentStore
 *      （单对象置空/广告开关 2026-12-22 实测导致章节异常，已停用）
 *
 * 模式由 $argument 决定，缺省 = "all"（临时诊断 2026-12-22：疑小火箭不接受 argument=all 写法导致脚本行被丢弃，默认全开+心跳验证脚本是否执行；抓完改回 "filter"）
 *   all = 过滤 + 全量结构日志同时开，心跳/新接口/ADKEY 嫌疑字段弹系统通知
 *         （小火箭 console 不进 VPN 日志，靠通知送出路径，同路径去重）；
 *   log = 只打结构日志不改内容；off = 完全放行。filter/log/off 不弹通知
 * 作者：Suzuki（借鉴 taiji951906413，见仓库 README 致谢）
 */

const DEFAULT_MODE = "all"; // 临时诊断（2026-12-22），抓完改回 "filter"
const MAX_LOG_LINES = 30;
const MAX_SIGS = 40;
const STORE_KEY = "fanqie_ad_schema_sigs_chajian_v1";
const NOTIFY_STORE_KEY = "fanqie_adkey_notified_chajian_v1";
const MAX_NOTIFIED = 40;
const ALIVE_STORE_KEY = "fanqie_alive_notified_chajian_v2";
const API_STORE_KEY = "fanqie_api_notified_chajian_v1";
const MAX_API_NOTIFIED = 40;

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

function truthy(v) {
  if (v === undefined || v === null || v === false || v === 0 || v === "") return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.keys(v).length > 0;
  return true;
}


// 内容条目标识：带这些字段的是书籍/短剧/章节/音频内容，即使带推广标记也不删
const CONTENT_KEYS = [
  "book_id", "bookId", "series_id", "seriesId", "drama_id", "dramaId",
  "chapter_id", "chapterId", "item_id", "itemId", "audio_id", "audioId",
  "book_name", "bookName", "series_name", "seriesName"
];

function looksLikeContent(o) {
  for (let i = 0; i < CONTENT_KEYS.length; i++) {
    if (truthy(o[CONTENT_KEYS[i]])) return true;
  }
  return false;
}

function looksLikeAd(o) {
  if (!o || typeof o !== "object" || Array.isArray(o)) return false;
  if (looksLikeContent(o)) return false;
  for (let i = 0; i < AD_FLAG_KEYS.length; i++) {
    if (truthy(o[AD_FLAG_KEYS[i]])) return true;
  }
  for (let i = 0; i < TYPE_KEYS.length; i++) {
    const v = o[TYPE_KEYS[i]];
    if (typeof v === "string" && AD_TYPE_VALUES.indexOf(v.toLowerCase()) >= 0) return true;
  }
  if (o.ad && typeof o.ad === "object" && Object.keys(o.ad).length > 0) return true;
  return false;
}

function hash32(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function resolveMode() {
  let m = null;
  try {
    if (typeof $argument === "object" && $argument !== null) {
      m = $argument.MODE;
    } else if (typeof $argument === "string" && $argument) {
      const bare = $argument.trim().toLowerCase();
      if (bare === "all" || bare === "log" || bare === "filter" || bare === "off") {
        m = bare;
      } else {
        const hit = /(?:^|[,&\s])MODE\s*=\s*"?([a-zA-Z]+)"?/.exec($argument);
        if (hit) m = hit[1];
      }
    }
  } catch (e) { /* $argument 不存在时忽略 */ }
  if (typeof m !== "string") return DEFAULT_MODE;
  m = m.toLowerCase();
  if (m === "all" || m === "filter" || m === "log" || m === "off") return m;
  return DEFAULT_MODE;
}

function storeRead(key) {
  if (typeof $persistentStore !== "undefined" && $persistentStore) return $persistentStore.read(key);
  if (typeof $prefs !== "undefined" && $prefs) return $prefs.valueForKey(key);
  return null;
}
function storeWrite(value, key) {
  if (typeof $persistentStore !== "undefined" && $persistentStore) { $persistentStore.write(value, key); return; }
  if (typeof $prefs !== "undefined" && $prefs) $prefs.setValueForKey(value, key);
}

function loadSigs() {
  try {
    const raw = storeRead(STORE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function saveSigs(arr) {
  try { storeWrite(JSON.stringify(arr.slice(-MAX_SIGS)), STORE_KEY); } catch (e) {}
}

// 广告嫌疑键名（单对象配置用）：ad 须成词，避免 read/download 误报
const AD_KEY_RE = /(^|_)(ad|ads|adv)(_|$)|Ad(?=[A-Z]|$)|advert|banner|splash|promotion|commercial|sponsor|popup|interstitial|reward|slot|creative|material|campaign|position_id|feed|insert|pangle|pangolin/i;

function describeValue(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array len=" + v.length;
  if (typeof v === "object") return "object keys=" + Object.keys(v).slice(0, 18).join(",");
  if (typeof v === "string") return "string len=" + v.length;
  return typeof v;
}

function collectSchema(root, url) {
  const lines = [];
  const sigs = [];
  const adkeys = [];
  let found = 0;

  lines.push("URL " + url);
  if (root && typeof root === "object" && !Array.isArray(root)) {
    lines.push("TOP " + Object.keys(root).slice(0, 20).join(","));
  }

  function visit(node, path, depth) {
    if (found >= MAX_LOG_LINES || depth > 6) return;

    if (Array.isArray(node)) {
      if (node.length > 0) {
        const first = node[0];
        if (first && typeof first === "object" && !Array.isArray(first)) {
          const keys = Object.keys(first);
          let adCount = 0;
          for (let i = 0; i < node.length; i++) if (looksLikeAd(node[i])) adCount++;
          const mark = adCount > 0 ? " AD?" : "";
          lines.push("ARR " + path + " len=" + node.length + " ads=" + adCount + "/" + node.length +
                     mark + " keys=" + keys.slice(0, 18).join(","));
          found++;
          if (adCount > 0) {
            for (let i = 0; i < node.length; i++) {
              if (looksLikeAd(node[i])) {
                const extra = Object.keys(node[i]).filter(function (k) { return keys.indexOf(k) < 0; });
                if (extra.length) lines.push("    +keys(ad)=" + extra.slice(0, 14).join(","));
                break;
              }
            }
          }
          sigs.push(path + "|" + keys.join(","));
        }
      }
      for (let i = 0; i < Math.min(node.length, 3); i++) {
        visit(node[i], path + "[" + i + "]", depth + 1);
        if (found >= MAX_LOG_LINES) return;
      }
      return;
    }

    if (node && typeof node === "object") {
      const ks = Object.keys(node);
      for (let i = 0; i < ks.length; i++) {
        const k = ks[i];
        if (AD_KEY_RE.test(k) && found < MAX_LOG_LINES) {
          lines.push("ADKEY " + path + "." + k + " " + describeValue(node[k]));
          sigs.push(path + "." + k);
          adkeys.push(path + "." + k + " " + describeValue(node[k]));
          found++;
        }
        visit(node[k], path + "." + k, depth + 1);
        if (found >= MAX_LOG_LINES) return;
      }
    }
  }

  visit(root, "$", 0);
  return { text: lines.join("\n"), sig: hash32(sigs.join(";")), adkeys: adkeys };
}

function canNotify() {
  return typeof $notification !== "undefined" && $notification &&
    typeof $notification.post === "function";
}
function loadSeen(key) {
  try {
    const raw = storeRead(key);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}
function saveSeen(key, arr, max) {
  try { storeWrite(JSON.stringify(arr.slice(-max)), key); } catch (e) {}
}

// all 模式心跳：首次执行弹一次，证明脚本真在跑（新键名带版本号，这次必弹）
function notifyAlive(mode, url) {
  try {
    if (!canNotify()) return;
    const seen = loadSeen(ALIVE_STORE_KEY);
    if (seen.indexOf("v2") >= 0) return;
    saveSeen(ALIVE_STORE_KEY, ["v2"], 1);
    let host = url;
    const m = /^[a-z]+:\/\/([^\/?#]+)/i.exec(url || "");
    if (m) host = m[1];
    $notification.post("fanqie alive", "mode=" + mode, host || "(no url)");
  } catch (e) {}
}

// all 模式新接口通知：每个未见过的 URL 路径签名弹一次，带顶层键名，防刷屏去重
function notifyNewApi(obj, url) {
  try {
    if (!canNotify()) return;
    const path = (url || "").split(/[?#]/)[0];
    if (!path) return;
    const sig = hash32(path);
    const seen = loadSeen(API_STORE_KEY);
    if (seen.indexOf(sig) >= 0) return;
    seen.push(sig);
    saveSeen(API_STORE_KEY, seen, MAX_API_NOTIFIED);
    let top = "(array/root)";
    if (obj && typeof obj === "object" && !Array.isArray(obj)) {
      top = Object.keys(obj).slice(0, 30).join(",");
    }
    if (top.length > 300) top = top.slice(0, 300) + "…";
    $notification.post("fanqie API", path, top);
  } catch (e) {}
}

// all 模式专用：Shadowrocket 的 console.log 不进 VPN 日志，改用系统通知把
// ADKEY 路径送出来。同一路径签名只弹一次（storage 去重，上限 40），防刷屏。
function notifyAdkeys(adkeys, url) {
  try {
    if (!adkeys || adkeys.length === 0) return;
    if (typeof $notification === "undefined" || !$notification ||
        typeof $notification.post !== "function") return;
    let seen = [];
    try {
      const raw = storeRead(NOTIFY_STORE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) seen = arr;
    } catch (e) { seen = []; }
    const fresh = [];
    for (let i = 0; i < adkeys.length; i++) {
      const sig = hash32(adkeys[i].split(" ")[0]);
      if (seen.indexOf(sig) < 0 && fresh.indexOf(adkeys[i]) < 0) {
        fresh.push(adkeys[i]);
        seen.push(sig);
      }
    }
    if (fresh.length === 0) return;
    try { storeWrite(JSON.stringify(seen.slice(-MAX_NOTIFIED)), NOTIFY_STORE_KEY); } catch (e) {}
    const body = fresh.slice(0, 10).join("\n") +
      (fresh.length > 10 ? "\n…共 " + fresh.length + " 条" : "");
    $notification.post("fanqie ADKEY", url, body);
  } catch (e) { /* 无通知环境时静默 */ }
}

let removed = 0;
let guarded = 0;

function safeFilter(root) {
  const emptied = [];

  function pass(node, path) {
    if (Array.isArray(node)) {
      const total = node.length;
      if (total > 0) {
        const keep = [];
        for (let i = 0; i < total; i++) {
          if (looksLikeAd(node[i])) continue;
          keep.push(node[i]);
        }
        if (keep.length === 0 && total >= 3) {
          emptied.push(path + "(len=" + total + ")");
          guarded++;
        } else if (keep.length !== total) {
          removed += total - keep.length;
          node.length = 0;
          for (let i = 0; i < keep.length; i++) node.push(keep[i]);
        }
      }
      for (let i = 0; i < node.length; i++) pass(node[i], path + "[" + i + "]");
      return;
    }
    if (node && typeof node === "object") {
      const ks = Object.keys(node);
      for (let i = 0; i < ks.length; i++) {
        const k = ks[i];
        const v = node[k];
        // 2026-12-22 实测：单对象置空与广告开关导致章节加载异常，已整体停用待定位
        pass(v, path + "." + k);
      }
    }
  }

  pass(root, "$");
  return emptied;
}

(function () {
  const mode = resolveMode();
  const url = ($request && $request.url) ? $request.url : "";
  const body = $response ? $response.body : null;

  if (mode === "off") { $done({}); return; }
  if (mode === "all") notifyAlive(mode, url);
  if (!body) { $done({}); return; }

  let obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    if (mode === "log" || mode === "all") console.log("[fanqie] 非 JSON，跳过: " + url);
    $done({});
    return;
  }

  const schema = collectSchema(obj, url);
  const sigs = loadSigs();
  const isNew = sigs.indexOf(schema.sig) < 0;

  if (mode === "log") {
    console.log("\n[fanqie:log]\n" + schema.text);
    $done({});
    return;
  }

  if (mode === "all") {
    // 全开：全量结构日志照打（不去重）+ ADKEY 弹通知，下面过滤照常执行
    console.log("\n[fanqie:log]\n" + schema.text);
    notifyNewApi(obj, url);
    notifyAdkeys(schema.adkeys, url);
  } else if (isNew) {
    sigs.push(schema.sig);
    saveSigs(sigs);
    console.log("\n[fanqie:new-schema]\n" + schema.text);
  }

  removed = 0;
  guarded = 0;
  const emptied = safeFilter(obj);

  if (removed === 0) {
    if (guarded > 0) {
      console.log("[fanqie] guarded=" + guarded + " [" + emptied.join(",") + "] " + url);
    }
    $done({});
    return;
  }

  let msg = "[fanqie] removed=" + removed + " " + url;
  if (guarded > 0) msg += "  guarded=" + guarded + " [" + emptied.join(",") + "]";
  console.log(msg);

  $done({ body: JSON.stringify(obj) });
})();
