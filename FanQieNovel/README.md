# 番茄去广告

**用处：番茄小说去广告，同时保听书正常播放。** 两套方案、四边齐全（Shadowrocket / Loon / QuantumultX / Stash），**二选一，不要同时开**：

| | 规则版 `Rule/` | 脚本版 `Script/` |
|---|---|---|
| 做法 | 110 条域名拦截 + 14 条重写，硬拦截 | 103 条规则 + 8 条重写 + 脚本过滤可达信息流广告 + 广告接口空列表 |
| 说明 | 见 `Rule/README.md` | 见 `Script/README.md` |

## 两版区别（拦法不同）

- **规则版（110 条）**：纯域名硬拦截。不管广告长什么样，只要请求去了广告域名就掐断。简单粗暴、不用解密内容，但拦得宽——直播入口、小游戏、埋点这些域名在其他字节系 App 里也会被一起拦，误伤面大。优势是不依赖番茄接口格式，稳。
- **脚本版（103 条 + 8 条重写）**：域名只拦穿山甲 SDK、广告接口和素材主机这些实锤的，规则拦截广告 SDK/素材/接口是主力；脚本只过滤可达信息流接口里带广告标记的条目，主接口证书校验/QUIC 会绕过脚本。代价是必须开 MitM 解密番茄接口，番茄改接口格式时脚本可能失效——失效后可按新接口更新脚本匹配与过滤字段，刷新引用即可，不用重装；若接口改为加密或二进制协议则脚本读不懂，只能切回规则版。

打个比方：规则版是把广告公司的电话全拉黑，脚本版是接起电话听清是广告再挂、正常来电放行。

听书全屏广告不走信息流接口，脚本剔不掉，只能靠域名拦，所以素材主机（ad-sign/orange-sign/mgsdk-sign、dailygn 整后缀等）与 ads3/ads5 广告接口族两版现在都拦，差距主要在信息流去得干不干净、误伤面大小。脚本版失效时切回规则版就是现成的退路。

## 文件

| 客户端 | 规则版 | 脚本版 |
|---|---|---|
| Loon | `Rule/FanQieNovelLoon.plugin` | `Script/FanQieNovelLoonScript.plugin` |
| Shadowrocket | `Rule/FanQieNovelShadowrocket.module` | `Script/FanQieNovelShadowrocketScript.module` |
| QuantumultX | `Rule/FanQieNovelFL.snippet`（分流）+ `Rule/FanQieNovelCX.qxrewrite`（重写） | `Script/FanQieNovelQXScriptFL.snippet`（分流）+ `Script/FanQieNovelQXScriptCX.qxrewrite`（重写） |
| Stash | `Rule/FanQieNovelStash.stoverride` | `Script/FanQieNovelStashScript.stoverride` |

脚本版四边共用 `Script/fanqie_ad_filter.js` 与 `Script/empty_ad.js`，由各插件自动引用，无需单独安装。QuantumultX 两版都需要分流 + 重写两个文件都加，其余三边各装一个。

## 怎么选

- 想要稳、不解密番茄核心接口：用**规则版**。

## 注意事项

- 二选一，不要同时开；切换时先关旧版再开新版。
- 两版都需要开启 MitM 并信任证书（规则版的重写部分、脚本版的过滤脚本靠它生效）。
- 不是完全去广告：两版都仍可能有很少全屏广告偶尔跳出；脚本版番茄改接口后可能失效，可先切回规则版。
- 规则全局生效、不分 App，抖音直播/商城、短剧、客服聊天等如有异常，先停用对照排查。
- 不要恢复 bytedance.com / zijieapi.com 整后缀与 fqnovelvod / ttplayer 拦截，会误伤听书。
- 2026-12-22 起规则版在 `Rule/`、脚本版在 `Script/`，旧地址已失效；`stable` 稳定分支为 88 条规则回滚版（无脚本版），回滚把链接里的 `main` 换成 `stable`。

作者：Suzuki（整理维护）。来源：规则版基于 zqzess 原版清理，借鉴许舟 v1.27.2、your98k Rule-Hub、abclq home-dns-adblock、fmz200 等公开规则；脚本版借鉴 taiji951906413/loon-resource 并按实测副作用修复（客服聊天、商城图片、短剧）。致谢见仓库根目录 README。

## 2026-12-22 清理收尾

2026-12-22 清理收尾：脚本版由 95 条清理为 58 条，只保留日志实证的穿山甲/巨量引擎广告 SDK、ad-sign/orange-sign/mgsdk-sign/luckycat/dailygn/sourcecdn/smtcdns/ctydoh 等广告素材、ads3/ads5/saveu5/api.iegadp 广告接口、底部横幅图源及 orange-sign/mgsdk-sign/luckycat/ad-sign/ads3/ads5 轮换关键词；删除未证实广告的功能/配置/埋点/监控批次（frontier/webcast/mon/applog/praisewindow/pitaya/gecko/polaris/abtest/bsync/ma/timon/mssdk/tnc/aweme/zlink/isaas5/vc-*.ndcpp、mon/mcs/apm/toblog/dig 及对应关键词）。is/ichannel/i.snssdk.com MitM 探针 19:33/19:58 实测无效已撤；Loon 日志只见 is PCDN，主接口证书握手失败/直连，说明主接口证书校验/QUIC 绕过脚本，规则是主力，脚本只过滤可达信息流。Loon 临时 all/debug 已撤回纯 filter，脚本删除 log/all/off、ADKEY、通知、结构日志与存储去重。拦 fqnovel.com UDP 443（QUIC）19:42 实测章节加载异常，不要再加。实测口径：Loon 干净、Shadowrocket 偶尔漏全屏、QuantumultX 待复测、Stash 曾干净；非完全去广告。更新模块/插件/引用不等于刷新脚本：Shadowrocket 更新后到配置的“脚本 URL”刷新 fanqie_ad_filter.js（另有 script-update-interval=3600）；QuantumultX/Loon 靠脚本 URL 版本参更新并刷新引用；Stash script-provider interval=3600，也可更新覆写。

## 免责声明

- 本仓库的规则、插件与脚本均整理自互联网公开分享，仅供个人学习与自用，不对可用性、时效性、准确性作任何保证；
- 去广告规则可能随 App 或平台更新失效，也可能误伤正常功能（如听书、短剧、商城、客服聊天等）；使用前请先备份自己的配置，出现异常请先停用本仓库规则对照排查；
- MitM 解密、脚本过滤等功能由使用者自行开启，开启即表示理解其工作原理与风险；本仓库不收集、不上传使用者的任何数据，脚本只在本机处理接口返回；
- 使用本仓库内容可能违反对应 App 或服务的用户协议，由此产生的账号限制、功能异常或其他后果由使用者自行承担；
- 请遵守所在地区法律法规及对应服务的使用条款；禁止将本仓库内容用于商业用途；
- 如权利人对仓库内某项内容有异议，请通过 Issues 联系，核实后会删除或调整；
- 下载、引用或继续使用本仓库内容，即视为已阅读并同意本免责声明与仓库根目录 LICENSE。

2026-12-22 借鉴批次（作者拍板，除广告域 QUIC 拦截外都加）：脚本版 58→103 条 + 8 条重写。新增 reading-ad 广告视频域关键词 -reading-ad.qznovelvod.com（alanbulan 红果日志实证，正片 -reading-video 不受影响；盯短剧/听书，不拦 fqnovelvod 听书音频）；规则版第一批广告素材/接口域名并入（lf-ad-ies.bytecdn.cn、sf3-ttcdn-tos.pstatp.com、ad.toutiao.com、pangolin.snssdk.com、lf-fe2/lf-fe-lq.fqnovelstatic.com、activity-ag.awemeughun.com、zlink.ugsdk.cn、byteorge.com，逐批实测）；广告接口空列表响应 empty_ad.js（借鉴 sweliar/loon-fanqie-adblock 空列表思路与 aixi134/fanqie-loon-adblock 接口路径，自有实现）：ad.zijieapi.com/api/ad/v1/banner|patch|aggregate|recall_ads|byte_union|live_cmm、splash/、union/sdk/get_ads 与 ib.snssdk.com/api/ad/ 在 http-request 阶段返回空列表 JSON，激励 inspire/incentive 放行保领听书时长；ad.zijieapi.com 整域 REJECT 已撤，其余路径由重写 reject 兜底（与空列表/激励路径不重叠）；空 JSON 结构为多字段兜底，未真机实测，SDK 是否接受待复测，QUIC/未解密流量不走脚本与重写；pstatp 路径重写并入（ad-app-package、web.business.image、ad-pattern、mosaic-legacy、track_log 下划线写法已核对）并窄扩 MitM 到 ad.zijieapi.com、ib.snssdk.com、*.pstatp.com、*.pglstatp-toutiao.com、gurd.snssdk.com，不扩 *.snssdk.com/*.zijieapi.com 全域。明确不加：广告域 QUIC 拦截、fqnovel QUIC、全局 QUIC、httpdns、宽 MitM、bytedance/bytegoofy 整后缀、IP-CIDR、minigame/webcast-sign/章间 CDN 第二批（待实测）。脚本 URL 版本参更新为 20261222f，更新插件/模块/引用不等于刷新脚本（Shadowrocket 到“脚本 URL”刷新两个脚本，QX/Loon 靠版本参刷新引用，Stash interval=3600）。非完全去广告。
2026-12-22 恢复批次：67条版小火箭20:58-21:01一章内多次全屏+底部，日志empty_ad接口与reading-ad零请求，清理掉的gecko/tnc/abtest/bsync/pitaya/webcast/applog等全DIRECT，作者拍板恢复121962a清理的埋点监控/功能配置批次与对应关键词（zlink已在借鉴批次不重复），脚本版67→103条+8条重写；保留reading-ad/empty_ad空列表/第一批域名/pstatp重写，空列表本轮未触发待实测；不恢复is/ichannel/i探针、Loon all/debug、JS日志通知与任何QUIC拦截。非完全去广告，待复测。
