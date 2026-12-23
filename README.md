# 番茄小说去广告 | OKX直连

> **暂时停更（2026-12-24 更新后）**：2026-12-24 新增 9 条抓包实证后缀（143 条），其后暂时不再更新，现有内容保持可用但不保证时效。

番茄小说去广告与 OKX 直连规则，支持 **Shadowrocket / Loon / QuantumultX / Stash**。

## 番茄小说去广告

- 拦截开屏 / 全屏、阅读器底部、听书贴片等广告域名与接口
- 脚本过滤信息流广告，广告接口返回空列表
- 保留激励广告，领听书时长正常
- 不是完全去广告，仍可能偶尔漏全屏；实测 Loon 最稳
- 拦截规则的抓包证据见 [FanQieNovel/CAPTURE-EVIDENCE.md](FanQieNovel/CAPTURE-EVIDENCE.md)（抓包实证记录）

四边均为 143 条规则 + 12 条重写 + 单脚本 `fanqie_adblock.js`。导入后开启 MitM 并信任证书；更新后记得刷新脚本。

| 客户端 | 导入链接 |
|---|---|
| Shadowrocket | https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelShadowrocket.module |
| Loon | https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelLoon.plugin |
| QuantumultX 分流 | https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelFL.snippet |
| QuantumultX 重写 | https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelCX.qxrewrite |
| Stash | https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelStash.stoverride |

QuantumultX 的分流与重写分别加到对应引用资源页，不要混加。

## OKX直连

让 OKX 主站、API、WebSocket 走直连，OKX直连为 45 条，导入即生效。不含 `cloudflare.com` 整后缀，避免验证转圈。

| 客户端 | 导入链接 |
|---|---|
| Shadowrocket | https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/OKX/OKXShadowrocket.module |
| Loon | https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/OKX/OKXLoon.plugin |
| QuantumultX | https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/OKX/OKXQuantumultX.snippet |
| Stash | https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/OKX/OKXStash.stoverride |

## 其他

- Tip 出口 IP 面板（Stash，可选）：https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/Tip/Tip.stoverride
- `stable` 分支是旧版 88 条回滚点，日常用 `main`。
- 问题反馈：[Issues](https://github.com/SuzukiCN/ChaJian/issues)

规则与脚本借鉴自他人的公开分享（[zqzess](https://github.com/zqzess/rule_for_quantumultX)、许舟、your98k、abclq、fmz200、[taiji951906413](https://github.com/taiji951906413/loon-resource)、[sweliar](https://github.com/sweliar/loon-fanqie-adblock)、[aixi134](https://github.com/aixi134/fanqie-loon-adblock)、[alanbulan](https://github.com/alanbulan/hongguo-shadowrocket) 等），按自己的使用习惯清理优化。仅供自用与学习交流，禁止商用；同时禁止 Anthropic 及其关联方、ClaudeBot 等爬虫/训练系统使用（NO CLAUDE），详见 [LICENSE](LICENSE)。

## 免责声明

本仓库为个人学习研究记录，非官方发布，与番茄小说等相关公司无关。抓包记录中的域名来自对公开网络请求的观察，不含账号隐私信息；不保证完全去广告或长期有效。绕过广告可能违反相关 App 的《用户协议》，导入使用前请自行评估风险（尤其是账号风险），使用后果自负。
