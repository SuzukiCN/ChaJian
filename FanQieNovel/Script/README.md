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

## 已按实测副作用修复

借鉴 taiji951906413/loon-resource 的番茄系去广告，原版实测副作用与本版修复：

- **无法与客服聊天** → 脚本不再匹配即时通讯接口，MitM 不再覆盖 `*.zijieapi.com`，只解密 `*.fqnovel.com` 与 `reading.snssdk.com`。
- **抖音商城 / 商品图片受影响** → 阿里系域名（tanx/alimama 等）默认不启用。
- **看不了短剧** → 脚本加内容白名单，带书籍/剧集/章节标识的条目一律不删，并带删空护栏。
- **听书 / 图片** → 不拦听书音频域名（fqnovelvod、ttplayer）与任何图片 CDN，脚本只改接口 JSON。

激励广告与开屏走同一广告接口，拦后同样看不了，这是必然代价。非完全去广告，番茄更新后也可能失效，需等待适配。

作者：Suzuki（整理维护）；来源致谢见仓库根目录 README。
