# 番茄小说去广告 · 脚本版（Script 文件夹）

这个文件夹放的是**脚本版**的全部文件，与上一级目录的**规则版**（88 条规则 + 14 条重写）是两套方案，**二选一，不要同时开**。

## 和规则版的区别

- **规则版**：88 个广告域名硬拦截 + 14 条重写，拦得宽，仍有很少的全屏广告偶尔跳出。
- **脚本版**：只拦 12 个域名（穿山甲广告 SDK + 埋点），主力靠脚本解密番茄接口、按广告标记剔除信息流广告条目。去广告更彻底、误伤面更小；代价是需要开启 MitM 解密番茄接口，番茄改接口格式时脚本可能失效。

## 文件清单

| 文件 | 用途 |
|---|---|
| `FanQieNovelLoonScript.plugin` | Loon 脚本版插件 |
| `FanQieNovelQXScriptFL.snippet` | QuantumultX 脚本版分流（12 条规则） |
| `FanQieNovelQXScriptCX.qxrewrite` | QuantumultX 脚本版重写（挂载过滤脚本） |
| `FanQieNovelShadowrocketScript.module` | Shadowrocket 脚本版模块 |
| `FanQieNovelStashScript.stoverride` | Stash 脚本版覆写 |
| `fanqie_ad_filter.js` | 四边共用的信息流广告过滤脚本（各插件自动引用，无需单独安装） |

QuantumultX 需要分流 + 重写两个文件都加；其余三边各装一个文件即可。所有客户端都需开启 MitM 并信任证书。

## 怎么使用

前提：**先关掉对应客户端的规则版**（上一级目录的 88 条版），脚本版与规则版不要同时开；MitM 保持开启并已信任证书。装好后刷新引用、清番茄小说缓存、杀掉重开。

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
- **听书 / 图片** → 不拦听书音频域名（fqnovelvod、ttplayer）与任何图片 CDN，脚本只改接口 JSON。

激励广告与开屏走同一广告接口，拦后同样看不了，这是必然代价。非完全去广告，番茄更新后也可能失效，需等待适配。

作者：Suzuki（整理维护）；来源致谢见仓库根目录 README。

## 注意事项

- **二选一，不要同开**：脚本版与规则版（88 条）同一时间只开一套；同开等于宽拦截叠满，脚本版避开误伤的修复失效，出了问题也分不清是哪套的锅。
- **MitM 必须开**：脚本靠解密番茄接口过滤广告，关掉 MitM 或证书未信任，脚本不生效，只剩 12 条域名拦截。
- **只解密番茄接口**：MitM 名单只有 `*.fqnovel.com` 与 `reading.snssdk.com`，不要自行扩大到 `*.snssdk.com`、`*.zijieapi.com` 全域，会影响客服聊天等功能。
- **激励广告看不了**：与开屏走同一广告接口，拦后同样看不了，需要看激励广告领福利时先停用本插件。
- **阿里系可选档默认关**：Loon 插件里 tanx/alimama 等域名是注释状态，启用可能误伤抖音商城与商品图片，开屏天猫广告烦人时再考虑。
- **不是完全去广告**：番茄更新后可能改接口格式，脚本会失效或过滤不全；更新后广告明显变多，先清缓存、刷新引用，仍无效需等待适配，可先切回规则版。
- **排查顺序**：哪样功能不对，先停用脚本版、切回规则版对照确认，再看请求日志定位；不要两套同开排查。
- **地址已变更**：2026-12-22 起脚本版文件统一在 `FanQieNovel/Script/` 文件夹，旧地址已失效，请用本说明里的新地址。
