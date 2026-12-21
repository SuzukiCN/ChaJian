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
| Loon（规则版） | `FanQieNovelLoon.plugin`（88 条规则 + 14 条重写） |
| Loon（脚本版） | `Script/FanQieNovelLoonScript.plugin` + `Script/fanqie_ad_filter.js`（分档规则 + 信息流脚本，二选一，不要与规则版同开） |
| Shadowrocket（规则版） | `FanQieNovelShadowrocket.module` |
| Shadowrocket（脚本版） | `Script/FanQieNovelShadowrocketScript.module`（二选一，不要与规则版同开） |
| QuantumultX（规则版） | `FanQieNovelFL.snippet`（分流）+ `FanQieNovelCX.qxrewrite`（重写） |
| QuantumultX（脚本版） | `Script/FanQieNovelQXScriptFL.snippet`（分流）+ `Script/FanQieNovelQXScriptCX.qxrewrite`（脚本重写，二选一，不要与规则版同开） |
| Stash（规则版） | `FanQieNovelStash.stoverride` |
| Stash（脚本版） | `Script/FanQieNovelStashScript.stoverride`（二选一，不要与规则版同开） |

## 脚本版说明（2026-12-22 新增）

重点去广告、尽量不误伤：穿山甲广告 SDK 拦截 + 脚本按广告标记剔除信息流广告条目。已按实测副作用修复：脚本不匹配即时通讯接口（客服聊天正常）、阿里系域名默认不启用（商城商品图正常）、带书籍/剧集/章节标识的条目不删（短剧/书卡保留）、不拦任何图片 CDN 与听书音频域名。激励广告与开屏走同一广告接口，拦后同样看不了。脚本自托管于本仓库，四边共用同一个 `Script/fanqie_ad_filter.js`，各客户端只是挂载方式不同。脚本版文件统一放在 `Script/` 文件夹，详细说明见 `Script/README.md`。

## 注意事项

- 规则版（88 条 + 14 条重写）与脚本版（`Script/` 文件夹）二选一，不要同时开；切换时先关旧版再开新版。
- 两版都需要开启 MitM 并信任证书（规则版的重写部分、脚本版的过滤脚本靠它生效）。
- 不是完全去广告：规则版仍有很少的全屏广告偶尔跳出；脚本版激励广告看不了，番茄改接口后可能失效。
- 规则全局生效、不分 App，抖音直播/商城、短剧、客服聊天等如有异常，先停用对照排查。
- 脚本版详细装法与注意事项见 `Script/README.md`。
