# 番茄小说去广告

番茄小说去广告规则与脚本，支持 Shadowrocket / Loon / QuantumultX / Stash，过滤开屏广告、全屏广告、阅读器底部广告与听书贴片广告，同时保听书正常播放。四个客户端均为 141 条规则 + 12 条重写 + 单脚本 `fanqie_filter.js`，导入链接见仓库根目录 README。域名记录见 [NOTES.md](NOTES.md)。

| 客户端 | 文件 |
|---|---|
| Loon | `FanQieNovelLoon.plugin` |
| Shadowrocket | `FanQieNovelShadowrocket.module` |
| QuantumultX | `FanQieNovelFL.snippet`（分流）+ `FanQieNovelCX.qxrewrite`（重写） |
| Stash | `FanQieNovelStash.stoverride` |

## 注意

- 不是完全去广告，仍可能偶尔漏全屏；实测 Loon 最稳。
- 需开启 MitM 并信任证书；更新后记得刷新脚本，Shadowrocket 到「脚本 URL」刷新。
- 安装、更新插件或改完配置后，先断开代理重新连接，再清理番茄小说缓存（只清缓存，不要清数据）后重新打开，去广告才会正常生效。
- 规则全局生效，直播/商城/短剧/客服等如有异常，先停用对照排查。
- 激励广告放行，领听书时长正常。

作者：Suzuki（整理维护）。来源致谢见仓库根目录 README。

## 免责声明

本目录为个人学习研究记录，非官方发布，与番茄小说官方无关。域名记录中的域名来自对公开网络请求的观察，不含账号隐私信息；不保证完全去广告。使用过滤规则可能违反番茄小说《用户协议》，导入使用前请自行评估风险（尤其是账号风险），使用后果自负。
