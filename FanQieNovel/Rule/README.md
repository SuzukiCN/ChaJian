# 番茄去广告 · 规则版（Rule 文件夹）

这个文件夹放的是**规则版**的全部文件，与同级 `Script/` 文件夹的**脚本版**是两套方案，**二选一，不要同时开**。

## 和脚本版的区别

- **规则版**：94 条域名拦截规则 + 14 条重写，硬拦截广告域名与接口。作者自测：不影响抖音直播，听书正常，文章中推送的直播广告已拦掉；仍有很少的全屏广告偶尔跳出，非完全去广告。
- **脚本版**：40 条规则 + 脚本解密番茄接口过滤信息流广告，去广告更彻底、误伤面更小，代价是番茄改接口可能失效；听书全屏广告已补 dailygn 整后缀与 ads 接口族待复测，激励视频可能受影响。

## 文件清单

| 文件 | 用途 |
|---|---|
| `FanQieNovelLoon.plugin` | Loon 规则版插件 |
| `FanQieNovelFL.snippet` | QuantumultX 规则版分流（94 条规则） |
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
