# 番茄去广告

**用处：番茄小说去广告，同时保听书正常播放。** 两套方案、四边齐全（Shadowrocket / Loon / QuantumultX / Stash），**二选一，不要同时开**：

| | 规则版 `Rule/` | 脚本版 `Script/` |
|---|---|---|
| 做法 | 110 条域名拦截 + 14 条重写，硬拦截 | 82 条规则 + 脚本解密番茄接口、按广告标记剔除信息流广告 |
| 效果 | 作者自测：听书正常、不影响抖音直播，仍有很少全屏广告 | 作者 2026-12-22 四边自测（57 条版）：Loon、Stash 干净（推荐 Loon），QuantumultX、Shadowrocket 仍偶尔跳全屏；商城/客服/短剧/听书正常，激励视频实测不受影响，非完全去广告；82 条版待复测（79 条版真生效、15:29 仍跳全屏，补 tnc0-alisc1/aweme.snssdk.com 2 条精确主机后再加 tnc0 关键词兜底，aweme 可能影响直播/短剧，QX 关键词抢不过后缀直连已实证；16:46 底部+全屏仍出、tnc0 精确命中关键词未单独命中，现为关键词优先级临时实验版：删 tnc0 两条精确只留关键词测一轮小火箭优先级、同批补 zlink.ugsdk.cn/isaas5-normal-lf.ecombdapi.com 两条精确，条数仍 82 条，测完恢复精确或按结果批量关键词兜底） |
| 说明 | 见 `Rule/README.md` | 见 `Script/README.md` |

## 两版区别（拦法不同）

- **规则版（110 条）**：纯域名硬拦截。不管广告长什么样，只要请求去了广告域名就掐断。简单粗暴、不用解密内容，但拦得宽——直播入口、小游戏、埋点这些域名在其他字节系 App 里也会被一起拦，误伤面大。优势是不依赖番茄接口格式，稳。
- **脚本版（82 条）**：域名只拦穿山甲 SDK、广告接口和素材主机这些实锤的，主力靠脚本解密番茄自己的接口，把返回数据里带广告标记的条目直接剔掉再喂给 App。信息流广告是这么没的，所以不用宽拦截，商城图片、客服、短剧这些之前被误伤的都保住了。代价是必须开 MitM 解密番茄接口，番茄改接口格式时脚本可能失效——失效后可按新接口更新脚本匹配与过滤字段，刷新引用即可，不用重装；若接口改为加密或二进制协议则脚本读不懂，只能切回规则版。

打个比方：规则版是把广告公司的电话全拉黑，脚本版是接起电话听清是广告再挂、正常来电放行。

听书全屏广告不走信息流接口，脚本剔不掉，只能靠域名拦，所以素材主机（ad-sign/orange-sign/mgsdk-sign、dailygn 整后缀等）与 ads3/ads5 广告接口族两版现在都拦，差距主要在信息流去得干不干净、误伤面大小。脚本版失效时切回规则版就是现成的退路。

## 文件

| 客户端 | 规则版 | 脚本版 |
|---|---|---|
| Loon | `Rule/FanQieNovelLoon.plugin` | `Script/FanQieNovelLoonScript.plugin` |
| Shadowrocket | `Rule/FanQieNovelShadowrocket.module` | `Script/FanQieNovelShadowrocketScript.module` |
| QuantumultX | `Rule/FanQieNovelFL.snippet`（分流）+ `Rule/FanQieNovelCX.qxrewrite`（重写） | `Script/FanQieNovelQXScriptFL.snippet`（分流）+ `Script/FanQieNovelQXScriptCX.qxrewrite`（重写） |
| Stash | `Rule/FanQieNovelStash.stoverride` | `Script/FanQieNovelStashScript.stoverride` |

脚本版四边共用 `Script/fanqie_ad_filter.js`，由各插件自动引用，无需单独安装。QuantumultX 两版都需要分流 + 重写两个文件都加，其余三边各装一个。

## 怎么选

- 想要稳、不解密番茄核心接口：用**规则版**。
- 想要去广告最干净、误伤面小：用**脚本版**（57 条版作者实测 Loon、Stash 干净，QuantumultX、Shadowrocket 仍偶尔跳全屏；82 条版待复测），装后重点测听书广告、短剧、商城图片与客服聊天、听书播放四样。

## 注意事项

- 二选一，不要同时开；切换时先关旧版再开新版。
- 两版都需要开启 MitM 并信任证书（规则版的重写部分、脚本版的过滤脚本靠它生效）。
- 不是完全去广告：两版都仍可能有很少全屏广告偶尔跳出；脚本版番茄改接口后可能失效，可先切回规则版。
- 规则全局生效、不分 App，抖音直播/商城、短剧、客服聊天等如有异常，先停用对照排查。
- 不要恢复 bytedance.com / zijieapi.com 整后缀与 fqnovelvod / ttplayer 拦截，会误伤听书。
- 2026-12-22 起规则版在 `Rule/`、脚本版在 `Script/`，旧地址已失效；`stable` 稳定分支为 88 条规则回滚版（无脚本版），回滚把链接里的 `main` 换成 `stable`。

作者：Suzuki（整理维护）。来源：规则版基于 zqzess 原版清理，借鉴许舟 v1.27.2、your98k Rule-Hub、abclq home-dns-adblock、fmz200 等公开规则；脚本版借鉴 taiji951906413/loon-resource 并按实测副作用修复（客服聊天、商城图片、短剧）。致谢见仓库根目录 README。

## 免责声明

- 本仓库的规则、插件与脚本均整理自互联网公开分享，仅供个人学习与自用，不对可用性、时效性、准确性作任何保证；
- 去广告规则可能随 App 或平台更新失效，也可能误伤正常功能（如听书、短剧、商城、客服聊天等）；使用前请先备份自己的配置，出现异常请先停用本仓库规则对照排查；
- MitM 解密、脚本过滤等功能由使用者自行开启，开启即表示理解其工作原理与风险；本仓库不收集、不上传使用者的任何数据，脚本只在本机处理接口返回；
- 使用本仓库内容可能违反对应 App 或服务的用户协议，由此产生的账号限制、功能异常或其他后果由使用者自行承担；
- 请遵守所在地区法律法规及对应服务的使用条款；禁止将本仓库内容用于商业用途；
- 如权利人对仓库内某项内容有异议，请通过 Issues 联系，核实后会删除或调整；
- 下载、引用或继续使用本仓库内容，即视为已阅读并同意本免责声明与仓库根目录 LICENSE。
