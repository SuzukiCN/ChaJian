# 番茄小说去广告

> **暂时停更（2026-12-24 更新后）**：2026-12-24 新增 9 条抓包实证后缀（143 条），其后暂时不再更新，现有内容保持可用但不保证时效。

番茄小说去广告，同时保听书正常播放。四边均为 143 条规则 + 12 条重写 + 单脚本 `fanqie_adblock.js`，导入链接见仓库根目录 README。拦截规则的抓包证据见 [CAPTURE-EVIDENCE.md](CAPTURE-EVIDENCE.md)（抓包实证记录）。

| 客户端 | 文件 |
|---|---|
| Loon | `FanQieNovelLoon.plugin` |
| Shadowrocket | `FanQieNovelShadowrocket.module` |
| QuantumultX | `FanQieNovelFL.snippet`（分流）+ `FanQieNovelCX.qxrewrite`（重写） |
| Stash | `FanQieNovelStash.stoverride` |

## 注意

- 不是完全去广告，仍可能偶尔漏全屏；实测 Loon 最稳。
- 需开启 MitM 并信任证书；更新后记得刷新脚本，Shadowrocket 到「脚本 URL」刷新。
- 规则全局生效，直播/商城/短剧/客服等如有异常，先停用对照排查。
- 激励广告放行，领听书时长正常。

作者：Suzuki（整理维护）。来源致谢见仓库根目录 README。

## 免责声明

本目录为个人学习研究记录，非官方发布，与番茄小说官方无关。抓包记录中的域名来自对公开网络请求的观察，不含账号隐私信息；不保证完全去广告。绕过广告可能违反番茄小说《用户协议》，导入使用前请自行评估风险（尤其是账号风险），使用后果自负。
