# 番茄去广告 · 规则版（Rule 文件夹）

这个文件夹放的是**规则版**的全部文件，与同级 `Script/` 文件夹的**脚本版**是两套方案，**二选一，不要同时开**。

## 和脚本版的区别

- **规则版（110 条）**：纯域名硬拦截 + 14 条重写。不管广告长什么样，只要请求去了广告域名就掐断；简单粗暴、不用解密内容，但拦得宽，直播入口、小游戏、埋点等域名在其他字节系 App 里也会被一起拦，误伤面大。优势是不依赖番茄接口格式，稳。作者自测：不影响抖音直播，听书正常，文章中推送的直播广告已拦掉；仍有很少的全屏广告偶尔跳出，非完全去广告。
- **脚本版（82 条）**：域名只拦穿山甲广告 SDK、ads3/ads5 广告接口族和听书全屏广告素材主机这些实锤的，主力靠脚本解密番茄自己的接口、按广告标记剔除信息流广告条目，去广告更彻底、误伤面更小；代价是必须开 MitM 解密番茄接口，番茄改接口格式时脚本可能失效，失效后可按新接口更新脚本，若接口改为加密或二进制协议则只能切回规则版。激励视频作者 2026-12-22 实测不受影响；82 条版待复测（79 条版真生效、15:29 仍跳全屏，补 tnc0-alisc1/aweme.snssdk.com 2 条精确主机后再加 tnc0 关键词兜底，aweme 可能影响直播/短剧，QX 关键词抢不过后缀直连已实证；16:46 底部+全屏仍出、tnc0 精确命中关键词未单独命中，现为关键词优先级临时实验版：删 tnc0 两条精确只留关键词测一轮小火箭优先级、同批补 zlink.ugsdk.cn/isaas5-normal-lf.ecombdapi.com 两条精确，条数仍 82 条，测完恢复精确或按结果批量关键词兜底）。

打个比方：规则版是把广告公司的电话全拉黑，脚本版是接起电话听清是广告再挂、正常来电放行。听书全屏广告不走信息流接口、脚本剔不掉，只能靠域名拦，所以素材主机与广告接口族两版现在都拦。

## 文件清单

| 文件 | 用途 |
|---|---|
| `FanQieNovelLoon.plugin` | Loon 规则版插件 |
| `FanQieNovelFL.snippet` | QuantumultX 规则版分流（110 条规则） |
| `FanQieNovelCX.qxrewrite` | QuantumultX 规则版重写（14 条） |
| `FanQieNovelShadowrocket.module` | Shadowrocket 规则版模块 |
| `FanQieNovelStash.stoverride` | Stash 规则版覆写 |

QuantumultX 需要分流 + 重写两个文件都加；其余三边各装一个文件即可。

## 怎么使用

前提：**先关掉对应客户端的脚本版**，规则版与脚本版不要同时开；MitM 保持开启并已信任证书（重写部分靠它生效）。装好后刷新引用、清番茄小说缓存、杀掉重开。

### QuantumultX（分流 + 重写，两个都要加）

1. 关掉脚本版的分流与重写引用。
2. 「引用资源 - 分流」添加：
   `https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelFL.snippet`
3. 「引用资源 - 重写」添加：
   `https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelCX.qxrewrite`
4. 两项「资源解析器」保持关闭，确认 MitM 开启，刷新引用后重开番茄小说。

### Loon

关掉脚本版插件后，添加插件：
`https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelLoon.plugin`

### Shadowrocket

关掉脚本版模块后，添加模块（需开启 HTTPS 解密）：
`https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelShadowrocket.module`

### Stash

关掉脚本版覆写后，添加覆写：
`https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelStash.stoverride`

### 装好后检查

听书播放、抖音直播、短剧、商城图片与客服聊天是否正常；全屏广告应只剩很少偶尔跳出。

## 注意事项

- **二选一，不要同开**：规则版与脚本版同一时间只开一套。
- **MitM 必须开**：域名拦截不需要，但 14 条重写靠 MitM 生效，关掉会漏广告。
- **规则全局生效、不分 App**：抖音直播/商城、短剧、客服聊天如有异常，先停用对照排查。
- **不是完全去广告**：仍有很少全屏广告偶尔跳出；番茄更新后可能换广告域名，广告明显变多先清缓存、刷新引用，仍无效需等待适配。
- **地址已变更**：2026-12-22 起规则版文件统一在 `FanQieNovel/Rule/` 文件夹，旧地址已失效，请用本说明里的新地址。`stable` 稳定分支为 88 条规则回滚版，回滚把链接里的 `main` 换成 `stable`。

作者：Suzuki（整理维护）；来源致谢见仓库根目录 README。

## 免责声明

- 本仓库的规则、插件与脚本均整理自互联网公开分享，仅供个人学习与自用，不对可用性、时效性、准确性作任何保证；
- 去广告规则可能随 App 或平台更新失效，也可能误伤正常功能（如听书、短剧、商城、客服聊天等）；使用前请先备份自己的配置，出现异常请先停用本仓库规则对照排查；
- MitM 解密、脚本过滤等功能由使用者自行开启，开启即表示理解其工作原理与风险；本仓库不收集、不上传使用者的任何数据，脚本只在本机处理接口返回；
- 使用本仓库内容可能违反对应 App 或服务的用户协议，由此产生的账号限制、功能异常或其他后果由使用者自行承担；
- 请遵守所在地区法律法规及对应服务的使用条款；禁止将本仓库内容用于商业用途；
- 如权利人对仓库内某项内容有异议，请通过 Issues 联系，核实后会删除或调整；
- 下载、引用或继续使用本仓库内容，即视为已阅读并同意本免责声明与仓库根目录 LICENSE。
