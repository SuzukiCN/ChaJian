# 番茄小说去广告（听书兼容版）

**用处：番茄小说去广告，同时保听书正常播放。** 四边均为 88 条规则 + 14 条重写，另有可选规则以注释形式附在文件末尾、默认不生效。

- 作者：Suzuki（整理维护）；来源：zqzess 原版清理 + 借鉴许舟 v1.27.2、your98k Rule-Hub、abclq home-dns-adblock 等公开规则；脚本版借鉴 taiji951906413/loon-resource 并按实测副作用修复
- 需开启 MitM / HTTPS 解密并信任对应客户端证书，重写部分靠它生效
- 作者自测（2026-12-22）：不影响抖音直播，听书正常，文章中推送的直播广告已拦掉；仍会有很少的全屏广告偶尔跳出，非完全去广告；番茄小说更新后也可能导致去广告失效，需等待规则适配
- 不要恢复 bytedance.com / zijieapi.com 整后缀与 fqnovelvod / ttplayer 拦截，会误伤听书
- 规则全局生效、不分 App：含 douyinliving.com 直播拉流等整后缀（作者自测不影响抖音直播），小游戏等功能可能受影响

## 文件

| 客户端 | 文件 |
|---|---|
| Loon（规则版） | `Rule/FanQieNovelLoon.plugin`（88 条规则 + 14 条重写） |
| Loon（脚本版） | `Script/FanQieNovelLoonScript.plugin` + `Script/fanqie_ad_filter.js`（分档规则 + 信息流脚本，二选一，不要与规则版同开） |
| Shadowrocket（规则版） | `Rule/FanQieNovelShadowrocket.module` |
| Shadowrocket（脚本版） | `Script/FanQieNovelShadowrocketScript.module`（二选一，不要与规则版同开） |
| QuantumultX（规则版） | `Rule/FanQieNovelFL.snippet`（分流）+ `Rule/FanQieNovelCX.qxrewrite`（重写） |
| QuantumultX（脚本版） | `Script/FanQieNovelQXScriptFL.snippet`（分流）+ `Script/FanQieNovelQXScriptCX.qxrewrite`（脚本重写，二选一，不要与规则版同开） |
| Stash（规则版） | `Rule/FanQieNovelStash.stoverride` |
| Stash（脚本版） | `Script/FanQieNovelStashScript.stoverride`（二选一，不要与规则版同开） |

## 脚本版说明（2026-12-22 新增）

重点去广告、尽量不误伤：穿山甲广告 SDK 拦截 + 脚本按广告标记剔除信息流广告条目。已按实测副作用修复：脚本不匹配即时通讯接口（客服聊天正常）、阿里系域名默认不启用（商城商品图正常）、带书籍/剧集/章节标识的条目不删（短剧/书卡保留）、不拦任何图片 CDN 与听书音频域名。激励广告与开屏走同一广告接口，拦后同样看不了。脚本自托管于本仓库，四边共用同一个 `Script/fanqie_ad_filter.js`，各客户端只是挂载方式不同。脚本版文件统一放在 `Script/` 文件夹，详细说明见 `Script/README.md`。

## 注意事项

- 规则版（`Rule/` 文件夹，88 条 + 14 条重写）与脚本版（`Script/` 文件夹）二选一，不要同时开；切换时先关旧版再开新版。
- 两版都需要开启 MitM 并信任证书（规则版的重写部分、脚本版的过滤脚本靠它生效）。
- 不是完全去广告：规则版仍有很少的全屏广告偶尔跳出；脚本版激励广告看不了，番茄改接口后可能失效。
- 规则全局生效、不分 App，抖音直播/商城、短剧、客服聊天等如有异常，先停用对照排查。
- 规则版详细装法与注意事项见 `Rule/README.md`，脚本版见 `Script/README.md`。

## 免责声明

- 本仓库的规则、插件与脚本均整理自互联网公开分享，仅供个人学习与自用，不对可用性、时效性、准确性作任何保证；
- 去广告规则可能随 App 或平台更新失效，也可能误伤正常功能（如听书、短剧、商城、客服聊天等）；使用前请先备份自己的配置，出现异常请先停用本仓库规则对照排查；
- MitM 解密、脚本过滤等功能由使用者自行开启，开启即表示理解其工作原理与风险；本仓库不收集、不上传使用者的任何数据，脚本只在本机处理接口返回；
- 使用本仓库内容可能违反对应 App 或服务的用户协议，由此产生的账号限制、功能异常或其他后果由使用者自行承担；
- 请遵守所在地区法律法规及对应服务的使用条款；禁止将本仓库内容用于商业用途；
- 如权利人对仓库内某项内容有异议，请通过 Issues 联系，核实后会删除或调整；
- 下载、引用或继续使用本仓库内容，即视为已阅读并同意本免责声明与仓库根目录 LICENSE。
