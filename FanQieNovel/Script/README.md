# 番茄小说去广告 · 脚本版（Script 文件夹）

这个文件夹放的是**脚本版**的全部文件，与同级 `Rule/` 文件夹的**规则版**（110 条规则 + 14 条重写）是两套方案，**二选一，不要同时开**。

## 和规则版的区别

- **规则版（110 条）**：纯域名硬拦截 + 14 条重写。不管广告长什么样，只要请求去了广告域名就掐断；简单粗暴、不用解密内容，但拦得宽，直播入口、小游戏、埋点等域名在其他字节系 App 里也会被一起拦，误伤面大。优势是不依赖番茄接口格式，稳。
- **脚本版（103 条 + 8 条重写）**：域名只拦穿山甲广告 SDK、ads3/ads5 广告接口族和听书全屏广告素材主机这些实锤的，规则拦截广告 SDK/素材/接口是主力；脚本只过滤可达信息流接口里带广告标记的条目，主接口证书校验/QUIC 会绕过脚本；代价是需要开启 MitM 解密番茄接口，番茄改接口格式时脚本可能失效，失效后可按新接口更新脚本、刷新引用即可，若接口改为加密或二进制协议则只能切回规则版。

打个比方：规则版是把广告公司的电话全拉黑，脚本版是接起电话听清是广告再挂、正常来电放行。听书全屏广告不走信息流接口、脚本剔不掉，只能靠域名拦，所以素材主机与广告接口族两版现在都拦。脚本只删信息流数组里的广告条目，带书籍/剧集标识的内容一律保留。（单对象广告字段置空、广告开关关闭曾于 2026-12-22 上线，实测导致章节加载异常，已停用。）

## 文件清单

| 文件 | 用途 |
|---|---|
| `FanQieNovelLoonScript.plugin` | Loon 脚本版插件 |
| `FanQieNovelQXScriptFL.snippet` | QuantumultX 脚本版分流（103 条规则） |
| `FanQieNovelQXScriptCX.qxrewrite` | QuantumultX 脚本版重写（挂载过滤脚本） |
| `FanQieNovelShadowrocketScript.module` | Shadowrocket 脚本版模块 |
| `FanQieNovelStashScript.stoverride` | Stash 脚本版覆写 |
| `fanqie_ad_filter.js` | 四边共用的信息流广告过滤脚本（各插件自动引用，无需单独安装） |
| `empty_ad.js` | 四边共用的广告接口空列表脚本（广告路径返回空 JSON，激励放行；各插件自动引用） |

QuantumultX 需要分流 + 重写两个文件都加；其余三边各装一个文件即可。所有客户端都需开启 MitM 并信任证书。

## 怎么使用

前提：**先关掉对应客户端的规则版**（`Rule/` 文件夹的 110 条版），脚本版与规则版不要同时开；MitM 保持开启并已信任证书。装好后刷新引用、清番茄小说缓存、杀掉重开。

### QuantumultX（分流 + 重写，两个都要加）

1. 关掉原来规则版的分流与重写引用。
2. 「引用资源 - 分流」添加：
   `https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelQXScriptFL.snippet`
3. 「引用资源 - 重写」添加：
   `https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelQXScriptCX.qxrewrite`
4. 确认 MitM 开启，刷新引用后重开番茄小说。

### Loon

关掉规则版插件后，添加插件：
`https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelLoonScript.plugin`

### Shadowrocket

关掉规则版模块后，添加模块：
`https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelShadowrocketScript.module`

### Stash

关掉规则版覆写后，添加覆写：
`https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelStashScript.stoverride`

过滤脚本 `fanqie_ad_filter.js` 与空列表脚本 `empty_ad.js` 由各插件自动引用，不需要单独安装。

### 装好后检查四样

1. 听书还跳不跳全屏广告；
2. 短剧能不能正常看；
3. 抖音商城商品图片、与客服聊天正不正常；
4. 听书播放正不正常。

哪样不对，先停用脚本版切回规则版对照，再看请求日志定位，不要两个版本同开排查。

## 已按实测副作用修复

借鉴 taiji951906413/loon-resource 的番茄系去广告，原版实测副作用与本版修复：

- **无法与客服聊天** → 脚本不再匹配即时通讯接口，MitM 不再覆盖 `*.zijieapi.com`，只解密 `*.fqnovel.com` 与 `reading.snssdk.com`。
- **抖音商城 / 商品图片受影响** → 阿里系域名（tanx/alimama 等）默认不启用。
- **看不了短剧** → 脚本加内容白名单，带书籍/剧集/章节标识的条目一律不删，并带删空护栏。
- **听书 / 图片** → 不拦听书音频域名（fqnovelvod、ttplayer）与封面/商品图 CDN；仅精确拦 ad-sign 等广告素材主机，脚本只改接口 JSON。

作者 2026-12-22 QX 实测：抖音图片/直播/主页/商城、客服聊天、短剧、听书均正常；听书全屏广告八轮日志定位素材轮换 ad-sign/orange-sign/mgsdk-sign dailygn 镜像（lf26 单次下载 69MB）、sourcecdn-tos 与天翼云 PCDN，已补入 57 条版（dailygn/ctydoh 整后缀 + ads3/ads5 接口族）。作者 2026-12-22 实测口径：Loon 干净、Shadowrocket 偶尔漏全屏、QuantumultX 待复测、Stash 曾干净。非完全去广告，番茄更新后也可能失效，需等待适配。


作者：Suzuki（整理维护）；来源致谢见仓库根目录 README。

## 注意事项

- **二选一，不要同开**：脚本版与规则版（110 条）同一时间只开一套；同开等于宽拦截叠满，脚本版避开误伤的修复失效，出了问题也分不清是哪套的锅。
- **MitM 必须开**：脚本靠解密番茄接口过滤广告，关掉 MitM 或证书未信任，脚本不生效，只剩 103 条域名拦截与重写。
- **MitM 窄名单**：`*.fqnovel.com`、`reading.snssdk.com` 加窄加的广告接口/素材域名 `ad.zijieapi.com`、`ib.snssdk.com`、`*.pstatp.com`、`*.pglstatp-toutiao.com`、`gurd.snssdk.com`；不要自行扩大到 `*.snssdk.com`、`*.zijieapi.com` 全域，会影响客服聊天等功能。
- **激励视频**：ads3/ads5 广告接口族与 api.iegadp.qq.com 仍拦，作者 2026-12-22 实测领听书时长不受影响；空列表脚本对 inspire/incentive 路径放行。若看不了先停用本插件对照。
- **reading-ad 关键词**：拦 -reading-ad.qznovelvod.com 广告视频子域，正片 -reading-video 不受影响；复测时盯短剧与听书是否正常。
- **不是完全去广告**：番茄更新后可能改接口格式，脚本会失效或过滤不全；更新后广告明显变多，先清缓存、刷新引用，仍无效需等待适配，可先切回规则版。
- **排查顺序**：哪样功能不对，先停用脚本版、切回规则版对照确认，再看请求日志定位；不要两套同开排查。
- **地址已变更**：2026-12-22 起脚本版文件统一在 `FanQieNovel/Script/` 文件夹，旧地址已失效，请用本说明里的新地址。

## 2026-12-22 清理收尾

2026-12-22 清理收尾：脚本版由 95 条清理为 58 条，只保留日志实证的穿山甲/巨量引擎广告 SDK、ad-sign/orange-sign/mgsdk-sign/luckycat/dailygn/sourcecdn/smtcdns/ctydoh 等广告素材、ads3/ads5/saveu5/api.iegadp 广告接口、底部横幅图源及 orange-sign/mgsdk-sign/luckycat/ad-sign/ads3/ads5 轮换关键词；删除未证实广告的功能/配置/埋点/监控批次（frontier/webcast/mon/applog/praisewindow/pitaya/gecko/polaris/abtest/bsync/ma/timon/mssdk/tnc/aweme/zlink/isaas5/vc-*.ndcpp、mon/mcs/apm/toblog/dig 及对应关键词）。is/ichannel/i.snssdk.com MitM 探针 19:33/19:58 实测无效已撤；Loon 日志只见 is PCDN，主接口证书握手失败/直连，说明主接口证书校验/QUIC 绕过脚本，规则是主力，脚本只过滤可达信息流。Loon 临时 all/debug 已撤回纯 filter，脚本删除 log/all/off、ADKEY、通知、结构日志与存储去重。拦 fqnovel.com UDP 443（QUIC）19:42 实测章节加载异常，不要再加。实测口径：Loon 干净、Shadowrocket 偶尔漏全屏、QuantumultX 待复测、Stash 曾干净；非完全去广告。更新模块/插件/引用不等于刷新脚本：Shadowrocket 更新后到配置的“脚本 URL”刷新 fanqie_ad_filter.js（另有 script-update-interval=3600）；QuantumultX/Loon 靠脚本 URL 版本参更新并刷新引用；Stash script-provider interval=3600，也可更新覆写。

## 2026-12-22 借鉴批次

2026-12-22 借鉴批次（作者拍板，除广告域 QUIC 拦截外都加）：脚本版 58→103 条 + 8 条重写。新增 reading-ad 广告视频域关键词 -reading-ad.qznovelvod.com（alanbulan 红果日志实证，正片 -reading-video 不受影响；盯短剧/听书，不拦 fqnovelvod 听书音频）；规则版第一批广告素材/接口域名并入（lf-ad-ies.bytecdn.cn、sf3-ttcdn-tos.pstatp.com、ad.toutiao.com、pangolin.snssdk.com、lf-fe2/lf-fe-lq.fqnovelstatic.com、activity-ag.awemeughun.com、zlink.ugsdk.cn、byteorge.com，逐批实测）；广告接口空列表响应 empty_ad.js（借鉴 sweliar/loon-fanqie-adblock 空列表思路与 aixi134/fanqie-loon-adblock 接口路径，自有实现）：ad.zijieapi.com/api/ad/v1/banner|patch|aggregate|recall_ads|byte_union|live_cmm、splash/、union/sdk/get_ads 与 ib.snssdk.com/api/ad/ 在 http-request 阶段返回空列表 JSON，激励 inspire/incentive 放行保领听书时长；ad.zijieapi.com 整域 REJECT 已撤，其余路径由重写 reject 兜底（与空列表/激励路径不重叠）；空 JSON 结构为多字段兜底，未真机实测，SDK 是否接受待复测，QUIC/未解密流量不走脚本与重写；pstatp 路径重写并入（ad-app-package、web.business.image、ad-pattern、mosaic-legacy、track_log 下划线写法已核对）并窄扩 MitM 到 ad.zijieapi.com、ib.snssdk.com、*.pstatp.com、*.pglstatp-toutiao.com、gurd.snssdk.com，不扩 *.snssdk.com/*.zijieapi.com 全域。明确不加：广告域 QUIC 拦截、fqnovel QUIC、全局 QUIC、httpdns、宽 MitM、bytedance/bytegoofy 整后缀、IP-CIDR、minigame/webcast-sign/章间 CDN 第二批（待实测）。脚本 URL 版本参更新为 20261222f，更新插件/模块/引用不等于刷新脚本（Shadowrocket 到“脚本 URL”刷新两个脚本，QX/Loon 靠版本参刷新引用，Stash interval=3600）。非完全去广告。

## 免责声明

- 本仓库的规则、插件与脚本均整理自互联网公开分享，仅供个人学习与自用，不对可用性、时效性、准确性作任何保证；
- 去广告规则可能随 App 或平台更新失效，也可能误伤正常功能（如听书、短剧、商城、客服聊天等）；使用前请先备份自己的配置，出现异常请先停用本仓库规则对照排查；
- MitM 解密、脚本过滤等功能由使用者自行开启，开启即表示理解其工作原理与风险；本仓库不收集、不上传使用者的任何数据，脚本只在本机处理接口返回；
- 使用本仓库内容可能违反对应 App 或服务的用户协议，由此产生的账号限制、功能异常或其他后果由使用者自行承担；
- 请遵守所在地区法律法规及对应服务的使用条款；禁止将本仓库内容用于商业用途；
- 如权利人对仓库内某项内容有异议，请通过 Issues 联系，核实后会删除或调整；
- 下载、引用或继续使用本仓库内容，即视为已阅读并同意本免责声明与仓库根目录 LICENSE。
2026-12-22 恢复批次：67条版小火箭20:58-21:01一章内多次全屏+底部，日志empty_ad接口与reading-ad零请求，清理掉的gecko/tnc/abtest/bsync/pitaya/webcast/applog等全DIRECT，作者拍板恢复121962a清理的埋点监控/功能配置批次与对应关键词（zlink已在借鉴批次不重复），脚本版67→103条+8条重写；保留reading-ad/empty_ad空列表/第一批域名/pstatp重写，空列表本轮未触发待实测；不恢复is/ichannel/i探针、Loon all/debug、JS日志通知与任何QUIC拦截。非完全去广告，待复测。
