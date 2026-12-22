# 番茄去广告

> **暂时停更（2026-12-22）**：暂时不再做更改，现有内容保持可用但不保证时效。

**用处：番茄小说去广告，同时保听书正常播放。** 2026-12-22 起原规则版与脚本版已合成为**单一版本**，不再分规则版/脚本版；旧 `Rule/` 与 `Script/` 目录链接已停用，请迁移到本目录新链接，并关掉旧版不要同时开。

四边均为 134 条规则 + 12 条重写 + 单脚本 `fanqie_adblock.js`（信息流过滤 + 广告接口空列表，激励放行）。

| 客户端 | 文件 |
|---|---|
| Loon | `FanQieNovelLoon.plugin` |
| Shadowrocket | `FanQieNovelShadowrocket.module` |
| QuantumultX | `FanQieNovelFL.snippet`（分流）+ `FanQieNovelCX.qxrewrite`（重写） |
| Stash | `FanQieNovelStash.stoverride` |

## 做法

- 规则取原两版并集去重，冲突以原脚本版设计为准：`ad.zijieapi.com` 空列表 + 负向兜底、reading-ad 关键词、第一批域名、恢复批次；原规则版独有项（applog/misc 埋点、章间 CDN、webcast-open/webcast-sign、minigame、mon-misc、ug 推送等）已并入，盯直播/短剧/小游戏/福利页。
- 明确不并入：bytegoofy 整后缀、IP-CIDR、宽 MitM、msync 客服、微信登录、security/i-lq、yingt.fun、ndcpp 整后缀、douyinliving 整后缀、frontier100、商城资格图、ad.zijieapi 整域 REJECT。
- 单脚本 `fanqie_adblock.js` 按阶段分支：http-response 过滤可达信息流（内容白名单 + 删空护栏）；http-request 对广告接口返回空列表 JSON，激励 inspire/incentive 放行保领听书时长。空列表 2026-12-22 小火箭实测未触发，待实测；SDK 是否接受空结构以真机为准。
- QUIC 拦截不加：拦 fqnovel UDP 443 实测章节加载异常；广告域 QUIC 作者拍板不加。主接口证书校验/QUIC 绕过脚本，规则是主力。
- 67 条版 2026-12-22 20:58–21:01 小火箭频率升高，清理批次已恢复并保留在合并版内。

## 注意事项

- 不是完全去广告：仍可能有很少全屏广告偶尔跳出。实测口径：Loon 最稳、Shadowrocket 偶尔漏全屏、QuantumultX 待复测、Stash 曾干净。
- 需开启 MitM 并信任证书，重写与脚本靠它生效；域名规则本身不依赖 MitM。
- 更新插件/模块/引用不等于刷新脚本：Shadowrocket 更新后到配置的「脚本 URL」刷新 fanqie_adblock.js（另有 script-update-interval=3600）；QuantumultX/Loon 靠脚本 URL 版本参并刷新引用；Stash script-provider interval=3600，也可更新覆写。
- 规则全局生效、不分 App，抖音直播/商城、短剧、客服聊天等如有异常，先停用对照排查。
- 不要恢复 bytedance.com / zijieapi.com 整后缀与 fqnovelvod / ttplayer 拦截，会误伤听书。
- `stable` 分支为旧 88 条回滚点（旧目录结构，只有旧规则版，其 README 提到的脚本版目录并不存在、说明已过期），日常用 `main` 新链接。

作者：Suzuki（整理维护）。来源致谢见仓库根目录 README。

## 免责声明

- 本仓库的规则、插件与脚本均整理自互联网公开分享，仅供个人学习与自用，不对可用性、时效性、准确性作任何保证；
- 去广告规则可能随 App 或平台更新失效，也可能误伤正常功能（如听书、短剧、商城、客服聊天等）；使用前请先备份自己的配置，出现异常请先停用本仓库规则对照排查；
- MitM 解密、脚本过滤等功能由使用者自行开启，开启即表示理解其工作原理与风险；本仓库不收集、不上传使用者的任何数据，脚本只在本机处理接口返回；
- 使用本仓库内容可能违反对应 App 或服务的用户协议，由此产生的账号限制、功能异常或其他后果由使用者自行承担；
- 请遵守所在地区法律法规及对应服务的使用条款；禁止将本仓库内容用于商业用途；
- 如权利人对仓库内某项内容有异议，请通过 Issues 联系，核实后会删除或调整；
- 下载、引用或继续使用本仓库内容，即视为已阅读并同意本免责声明与仓库根目录 LICENSE。
