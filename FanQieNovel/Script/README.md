# 番茄小说去广告 · 脚本版（Script 文件夹）

这个文件夹放的是**脚本版**的全部文件，与同级 `Rule/` 文件夹的**规则版**（110 条规则 + 14 条重写）是两套方案，**二选一，不要同时开**。

## 和规则版的区别

- **规则版（110 条）**：纯域名硬拦截 + 14 条重写。不管广告长什么样，只要请求去了广告域名就掐断；简单粗暴、不用解密内容，但拦得宽，直播入口、小游戏、埋点等域名在其他字节系 App 里也会被一起拦，误伤面大。优势是不依赖番茄接口格式，稳。
- **脚本版（82 条）**：域名只拦穿山甲广告 SDK、ads3/ads5 广告接口族和听书全屏广告素材主机这些实锤的，主力靠脚本解密番茄自己的接口、按广告标记剔除信息流广告条目。去广告更彻底、误伤面更小，商城图片、客服、短剧都保得住；代价是需要开启 MitM 解密番茄接口，番茄改接口格式时脚本可能失效，失效后可按新接口更新脚本、刷新引用即可，若接口改为加密或二进制协议则只能切回规则版。

打个比方：规则版是把广告公司的电话全拉黑，脚本版是接起电话听清是广告再挂、正常来电放行。听书全屏广告不走信息流接口、脚本剔不掉，只能靠域名拦，所以素材主机与广告接口族两版现在都拦。脚本只删信息流数组里的广告条目，带书籍/剧集标识的内容一律保留。（单对象广告字段置空、广告开关关闭曾于 2026-12-22 上线，实测导致章节加载异常，已停用。）

## 文件清单

| 文件 | 用途 |
|---|---|
| `FanQieNovelLoonScript.plugin` | Loon 脚本版插件 |
| `FanQieNovelQXScriptFL.snippet` | QuantumultX 脚本版分流（82 条规则） |
| `FanQieNovelQXScriptCX.qxrewrite` | QuantumultX 脚本版重写（挂载过滤脚本） |
| `FanQieNovelShadowrocketScript.module` | Shadowrocket 脚本版模块 |
| `FanQieNovelStashScript.stoverride` | Stash 脚本版覆写 |
| `fanqie_ad_filter.js` | 四边共用的信息流广告过滤脚本（各插件自动引用，无需单独安装） |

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

过滤脚本 `fanqie_ad_filter.js` 由各插件自动引用，不需要单独安装。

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

作者 2026-12-22 QX 实测：抖音图片/直播/主页/商城、客服聊天、短剧、听书均正常；听书全屏广告八轮日志定位素材轮换 ad-sign/orange-sign/mgsdk-sign dailygn 镜像（lf26 单次下载 69MB）、sourcecdn-tos 与天翼云 PCDN，已补入 57 条版（dailygn/ctydoh 整后缀 + ads3/ads5 接口族）。作者 2026-12-22 四边实测（57 条脚本版，四边共用同一脚本）：Loon 边听边看 4 章及之后好久无广告、底部横幅也没了，干净，推荐 Loon 用脚本版；Stash 听 20 多分钟无广告，干净；QuantumultX 清缓存更新引用后仍偶尔跳全屏；Shadowrocket 清缓存后 14:11、14:13 各跳一个全屏（日志核对：广告主机大量 REJECT、直连只有听书音频等内容通道，无新素材主机漏网）。同一套规则脚本，差别在客户端执行/脚本挂载，确切原因未实证。非完全去广告，番茄更新后也可能失效，需等待适配。

同日 14:10–14:13 Shadowrocket 日志定位：清缓存后 14:11、14:13 各跳一个全屏，vc-brain.ndcpp.com 于 14:13:29 广告同一秒直连、vc-mirror-v6.ndcpp.com 重开预取时直连，其余 frontier-aweme.snssdk.com、webcast5-open-lf.douyin.com、mon.toutiaocloud.com、applog.zijieapi.com、praisewindow-sinfonlinec.ugsdk.cn 同批直连（前四者规则版已有、脚本版漏带，praisewindow 为好评弹窗 SDK），脚本版一次补齐 6 条至 63 条；同日 14:33 Shadowrocket 日志发现基础配置 DOMAIN-SUFFIX,ndcpp.com,DIRECT 后缀对后缀抢先（ndcpp 18 条全 DIRECT），且该轮 6 条新规则均未命中 REJECT、疑模块未刷到新版，ndcpp 改 vc-brain/vc-brain-v6/vc-mirror-v6 三条精确主机绕开，脚本版 63→65 条待复测，不写成已解决。frontier/webcast5 可能影响客服/直播短剧，复测时一并确认。同日 14:37:47–14:39:15 日志：65 条版 frontier/webcast5/mon/applog/praisewindow 已全部命中 REJECT、ndcpp 无请求，14:39 全屏仍跳，补 webcast3-open-lf、mon.toutiaocloud.net、pitaya 与 pull-tsl-e3/pull-x3-h5.douyincdn.com（直播拉流，作者拍板一起加，可能影响直播/短剧、主机名可能轮换；精确主机绕开基础配置 douyincdn 后缀直连）5 条精确主机至 70 条待复测。以上四边结论为 57 条版实测，82 条版不写成已干净，非完全去广告。同日 14:55:36–14:56:45 日志（857 条）：70 条版 webcast3 命中 REJECT 2 条、mon.toutiaocloud.net 24 条、pitaya 22 条，14:56 全屏仍跳、短剧正常；pull-tsl-e3/pull-x3-h5.douyincdn.com 本轮无请求、非元凶，作者拍板撤下避免误伤直播拉流；14:55:48 启动直连的 gecko5-jj/lf、polaris5-normal-lf、abtest3-misc-lf、webcast.amemv.com、ma/bsync3 补 7 条精确主机，脚本版 70−2+7=75 条待复测（gecko/polaris 为资源/配置下发，可能影响福利/活动页），未解决。同日 15:10:22–15:11:47 日志（1427 条）：75 条版 gecko5-jj/polaris5/abtest3/webcast.amemv/ma/bsync3 已命中 REJECT（9/6/15/12/60/47 条）、gecko5-lf 无请求，活动页与领听书时长正常，15:11 全屏仍跳；补 gecko.zijieapi.com（不带 5，疑同通道轮换）、tnc0-aliec2、mssdk3-normal-lf、timon 4 条精确主机至 79 条待复测（tnc 配置/mssdk 安全 SDK 可能影响登录验证，坏了再撤），未解决。同日 15:26:34–15:29:53 日志（2282 条）：79 条版真生效（gecko/tnc0-aliec2/mssdk3-normal-lf/timon 已命中 REJECT 6/12/40/48 条），15:29 全屏仍跳；补 tnc0-alisc1.zijieapi.com（tnc 轮换主机）、aweme.snssdk.com（15:29:41 广告前）2 条精确主机至 81 条待复测（aweme 为抖音系核心域名，可能影响直播/短剧，坏了再撤），未解决。同日作者拍板加 tnc0 关键词兜底（tnc 主机 aliec2/alisc1 轮换，两条精确主机保留）至 82 条待复测（QX 关键词抢不过基础配置后缀直连已实证，小火箭关键词是否命中待测），未解决。同日 16:46 更新清缓存后底部广告与全屏一前一后仍出，日志（16:45:45–16:47:21，859 条）tnc0 两条精确主机命中 REJECT（alisc1 7 条、aliec2 2 条）、关键词未单独命中无法判优先级；作者拍板关键词优先级临时实验版：删 tnc0-aliec2/tnc0-alisc1 两条精确、只留 tnc0 关键词测一轮小火箭关键词是否抢得过基础配置后缀直连，测完恢复精确（或按结果批量关键词兜底），同批补 16:46 日志新直连嫌疑 zlink.ugsdk.cn、isaas5-normal-lf.ecombdapi.com 两条精确主机，条数仍 82 条待复测，未解决。

作者：Suzuki（整理维护）；来源致谢见仓库根目录 README。

## 注意事项

- **二选一，不要同开**：脚本版与规则版（110 条）同一时间只开一套；同开等于宽拦截叠满，脚本版避开误伤的修复失效，出了问题也分不清是哪套的锅。
- **MitM 必须开**：脚本靠解密番茄接口过滤广告，关掉 MitM 或证书未信任，脚本不生效，只剩 82 条域名拦截。
- **只解密番茄接口**：MitM 名单只有 `*.fqnovel.com` 与 `reading.snssdk.com`，不要自行扩大到 `*.snssdk.com`、`*.zijieapi.com` 全域，会影响客服聊天等功能。
- **激励视频**：57 条版起拦 ads3/ads5 广告接口族与 api.iegadp.qq.com，作者 2026-12-22 实测领听书时长不受影响。若看不了先停用本插件对照。
- **阿里系可选档默认关**：Loon 插件里 tanx/alimama 等域名是注释状态，启用可能误伤抖音商城与商品图片，开屏天猫广告烦人时再考虑。
- **82 条版待复测（关键词优先级临时实验版）**：16:46 底部+全屏仍出、tnc0 精确命中关键词未单独命中无法判优先级，删 tnc0 两条精确只留 tnc0 关键词测一轮小火箭关键词是否抢得过后缀直连（测完恢复精确或按结果批量关键词兜底），同批补 zlink.ugsdk.cn/isaas5-normal-lf.ecombdapi.com 两条精确，条数仍 82 条；QX 关键词抢不过后缀直连已实证；75 条版活动页与领听书时长已实测正常；aweme.snssdk.com 可能影响直播/短剧，坏了再撤；frontier-aweme 与 webcast5-open-lf 可能影响客服/直播短剧；tnc 配置/mssdk 安全 SDK 可能影响登录验证，复测时重点确认，坏了再撤；douyincdn 拉流两条已撤下。若受影响再单独收窄。
- **不是完全去广告**：番茄更新后可能改接口格式，脚本会失效或过滤不全；更新后广告明显变多，先清缓存、刷新引用，仍无效需等待适配，可先切回规则版。
- **排查顺序**：哪样功能不对，先停用脚本版、切回规则版对照确认，再看请求日志定位；不要两套同开排查。
- **地址已变更**：2026-12-22 起脚本版文件统一在 `FanQieNovel/Script/` 文件夹，旧地址已失效，请用本说明里的新地址。

## 免责声明

- 本仓库的规则、插件与脚本均整理自互联网公开分享，仅供个人学习与自用，不对可用性、时效性、准确性作任何保证；
- 去广告规则可能随 App 或平台更新失效，也可能误伤正常功能（如听书、短剧、商城、客服聊天等）；使用前请先备份自己的配置，出现异常请先停用本仓库规则对照排查；
- MitM 解密、脚本过滤等功能由使用者自行开启，开启即表示理解其工作原理与风险；本仓库不收集、不上传使用者的任何数据，脚本只在本机处理接口返回；
- 使用本仓库内容可能违反对应 App 或服务的用户协议，由此产生的账号限制、功能异常或其他后果由使用者自行承担；
- 请遵守所在地区法律法规及对应服务的使用条款；禁止将本仓库内容用于商业用途；
- 如权利人对仓库内某项内容有异议，请通过 Issues 联系，核实后会删除或调整；
- 下载、引用或继续使用本仓库内容，即视为已阅读并同意本免责声明与仓库根目录 LICENSE。
