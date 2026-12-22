# ChaJian｜番茄去广告 + OKX直连

> **暂时停更声明（2026-12-22）**：本仓库暂时不再做更改、不再更新规则，现有内容保持可用但不保证时效；恢复更新时间未定。

番茄去广告与 OKX 直连的代理规则合集，覆盖 **Shadowrocket / Loon / QuantumultX / Stash** 四种客户端。番茄去广告 2026-12-22 起为**单一版本**（原规则版与脚本版合并），四边均为 134 条规则 + 12 条重写 + 单脚本 `fanqie_adblock.js`；旧 `FanQieNovel/Rule/` 与 `FanQieNovel/Script/` 链接已停用，请迁移到 `FanQieNovel/` 下新链接并关掉旧版。OKX直连为 45 条规则，不含 `cloudflare.com` 整后缀。

关键词：番茄小说去广告、番茄听书、听书兼容、OKX 直连、Cloudflare、Shadowrocket 规则、Loon 插件、QuantumultX 分流、Stash 覆写、代理规则集（FanQie Novel adblock, OKX direct rules, proxy rule set）。

> **说明**：仓库里的规则和脚本都不是我原创，均借鉴自他人的公开分享，再按自己的使用习惯做了清理与优化；仅供自用与学习交流。

> **许可**：个人非商业使用，禁止商用；同时禁止 Anthropic 及其关联方、ClaudeBot 等爬虫/训练系统使用本仓库内容（NO CLAUDE），详见 [LICENSE](LICENSE)。

---

## 目录结构

```
ChaJian/
├── FanQieNovel/                   番茄去广告（单一版本，四边 134 条 + 12 条重写）
│   ├── FanQieNovelLoon.plugin
│   ├── FanQieNovelShadowrocket.module
│   ├── FanQieNovelFL.snippet          QuantumultX 分流
│   ├── FanQieNovelCX.qxrewrite        QuantumultX 重写+脚本
│   ├── FanQieNovelStash.stoverride
│   ├── fanqie_adblock.js              四边共用单脚本（过滤+空列表）
│   └── README.md
├── OKX/                           OKX（欧易）国内直连用
│   ├── OKXLoon.plugin
│   ├── OKXShadowrocket.module
│   ├── OKXQuantumultX.snippet
│   ├── OKXStash.stoverride
│   └── README.md
├── Tip/                           出口 IP 信息面板（Stash，可选用）
│   ├── Tip.js
│   ├── Tip.stoverride
│   └── README.md
├── scripts/                       校验/审计/护栏脚本（CI 跑 validate，串联审计/范围扫描/单测；sync_guard.py 不在 CI 内）
├── tests/test_scripts.py          校验脚本单元测试
├── .github/workflows/validate.yml  GitHub Actions 规则校验
├── audit-baseline.json            规则覆盖审计基线
├── README.md                      本说明
└── LICENSE                        使用许可
```

> **稳定版**：`stable` 分支是旧结构 88 条回滚点（只有旧规则版 88 条 + 14 条重写，其 README 里提到的脚本版目录在该分支并不存在，说明已过期，以此为准），日常用 `main`；每次推送 CI 只跑 `scripts/validate_rules.py`，由它串联审计、范围扫描与单测（`sync_guard.py` 不在 CI 内）。
>
> Mesl 客户端的自定义规则备份存放在私密仓库 `SuzukiCN/BeiFen` 的 `Mesl/` 目录，本仓库不再放备份分支。

---

## 一、番茄去广告

拦截番茄小说 App 的广告请求：广告 SDK/素材/接口域名、URL 重写 reject、脚本过滤可达信息流、广告接口空列表响应（激励放行保领听书时长）。规则取原规则版与脚本版并集去重，冲突以原脚本版设计为准；明确不并入 bytegoofy 整后缀、IP-CIDR、宽 MitM、客服/微信登录/security/i-lq 等已知有害项。QUIC 拦截不加（拦 fqnovel UDP 443 实测章节异常，广告域 QUIC 作者拍板不加）。空列表 2026-12-22 小火箭实测未触发，待实测。67 条版同晚频率升高，清理批次已恢复保留。

**不是完全去广告**：仍可能有很少全屏广告偶尔跳出，与正文共用接口的内嵌广告无法彻底拦截。实测口径：Loon 最稳、Shadowrocket 偶尔漏全屏、QuantumultX 待复测、Stash 曾干净。规则全局生效、不分 App，直播/小游戏/埋点等域名在其他字节系 App 里同样会被拦，如遇异常先停用对照排查。

### 使用方式

#### Shadowrocket

导入模块，开启 HTTPS 解密并信任证书；更新后到配置的「脚本 URL」刷新 fanqie_adblock.js。

```text
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelShadowrocket.module
```

#### Loon

导入插件，开启 MitM 并信任证书。

```text
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelLoon.plugin
```

#### QuantumultX

分流与重写分别加到对应引用资源页，不要混加；资源解析器保持关闭，建议打开「插入资源」；打开「重写」和「MitM」开关并信任证书。

```text
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelFL.snippet
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelCX.qxrewrite
```

#### Stash

导入覆写，开启 MitM 并信任证书；脚本 provider 每小时自动刷新。

```text
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/FanQieNovelStash.stoverride
```

### 重要提示

- 域名拦截不需要 MITM；URL 重写与脚本必须开启 MITM 并信任证书；
- 更新插件/模块/引用不等于刷新脚本：Shadowrocket 到「脚本 URL」刷新，QuantumultX/Loon 靠版本参刷新引用，Stash interval=3600；
- 规则不含 IP 拦截；不同客户端语法不同，请用对应文件，不要混用；
- 番茄更新后可能更换广告域名/接口，广告变多先清缓存并更新规则。

---

## 二、OKX + Cloudflare 直连规则

让 OKX 主站、API、WebSocket 及相关 Cloudflare 域名走直连。故意不含 `cloudflare.com` 整后缀，避免验证域名与主站出口不一致导致验证转圈。四边均为插件格式，策略已写明 DIRECT，导入即生效。

| 客户端 | 插件文件 |
|---|---|
| Loon | [`OKX/OKXLoon.plugin`](https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/OKX/OKXLoon.plugin) |
| Shadowrocket | [`OKX/OKXShadowrocket.module`](https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/OKX/OKXShadowrocket.module) |
| QuantumultX | [`OKX/OKXQuantumultX.snippet`](https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/OKX/OKXQuantumultX.snippet) |
| Stash | [`OKX/OKXStash.stoverride`](https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/OKX/OKXStash.stoverride) |

---

## 三、各客户端对照速查

| 内容 | Shadowrocket | Loon | QuantumultX | Stash | 更新日期 | 适用说明 |
|---|---|---|---|---|---|---|
| 番茄小说去广告 | 模块 `.module` | 插件 `.plugin` | `snippet` + `qxrewrite` | `.stoverride` | 2026-12-22 | 134 条规则 + 12 条重写 + 单脚本；重写/脚本需 MITM |
| OKX 直连 | 模块 `.module` | 插件 `.plugin` | `snippet` | `.stoverride` | 2026-12-22 核对 | 45 条 |

---

## 四、其他

- `Tip/Tip.js`：可选 Stash 脚本面板，调用 `https://ipwho.is` 显示出口 IP、运营商和地区。一键安装导入覆写 `https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/Tip/Tip.stoverride`。

---

## 五、致谢与来源

- **番茄小说去广告**：规则基础来自 [zqzess/rule_for_quantumultX](https://github.com/zqzess/rule_for_quantumultX)，借鉴许舟番茄去广告模块、your98k Rule-Hub、abclq home-dns-adblock、fmz200/wool_scripts 等公开规则；脚本过滤借鉴 [taiji951906413/loon-resource](https://github.com/taiji951906413/loon-resource) 并按实测副作用修复（客服/商城/短剧），广告接口空列表思路借鉴 [sweliar/loon-fanqie-adblock](https://github.com/sweliar/loon-fanqie-adblock)、接口路径借鉴 [aixi134/fanqie-loon-adblock](https://github.com/aixi134/fanqie-loon-adblock)、reading-ad 广告视频域借鉴 [alanbulan/hongguo-shadowrocket](https://github.com/alanbulan/hongguo-shadowrocket) 日志实证，校验/审计/护栏借鉴 [E-R-Butch/ACL4SSR-Redux](https://github.com/E-R-Butch/ACL4SSR-Redux) 维护思路；
- **OKX + Cloudflare 直连规则**：参考社区公开清单整理；
- 感谢以上原作者和分享者。权益异议请在 Issues 说明。
- 使用与转载规则见仓库根目录 [LICENSE](https://github.com/SuzukiCN/ChaJian/blob/main/LICENSE)。

## 六、使用前须知

- 导入前备份原有配置；用对应客户端文件，不要混用；
- MITM 只信任对应客户端自己的证书，不要在公共 Wi-Fi 下随便开；
- 规则针对广告域名但全局生效，不能保证对其他字节系 App 零误伤；发现误伤请到 Issues 附域名反馈；
- App 更新后规则可能失效，失效时等更新或禁用对应规则。

## 七、常见问题（FAQ）

**Q：导入后广告还在？**
A：域名拦截不需 MITM；重写与脚本必须开 MITM 并信任证书。仍可能有很少全屏广告，非完全去广告；Loon 最稳。更新后记得刷新脚本（见上）。

**Q：怎么更新？**
A：远程链接在客户端对应页面点更新/刷新；手动导入的重新下载最新文件。旧 Rule/Script 链接已停用，改用 FanQieNovel/ 新链接。

**Q：听书没声音？**
A：已移除误伤听书的整后缀与 fqnovelvod 拦截；仍遇到请在 Issues 反馈具体域名。

## 八、更新记录

- **2026-12-22 审计修复与停更声明**：删除 3 条被整域 REJECT 盖住的不可达重写（15→12 条）及对应无用 MitM 项，修正过期注释，校验加固；仓库暂时停更，不再做更改。
- **2026-12-22 合并单版本**：原规则版（110+14）与脚本版（103+8）合成为单一「番茄去广告」134 条 + 15 条重写，单脚本 fanqie_adblock.js（过滤+空列表合并）；旧 Rule/Script 目录删除，旧链接停用迁移新链接；stable/Mesl/OKX/Tip 不动。
- **2026-12-22 恢复批次**：67 条版小火箭 20:58–21:01 频率升高，恢复清理掉的埋点/功能配置批次，脚本版 67→103 条；空列表未触发待实测。
- **2026-12-22 借鉴批次**：reading-ad 关键词、广告接口空列表、规则版第一批域名并入（广告域 QUIC 不加），58→67 条 + 8 条重写。
- **2026-12-22 清理收尾**：脚本版 95→58 条，is/ichannel/i 探针撤下，Loon all/debug 撤回，QUIC 拦截实测坏章节已撤不要再加。
- **2026-12-22**：听书全屏素材多轮日志定位补齐（ad-sign/orange-sign/mgsdk-sign/dailygn/sourcecdn/smtcdns 等），删除全部 IP 规则，新增自动校验与 stable 回滚点，新增四边脚本版。
- **2026-12-21**：借鉴许舟 v1.27.2 补广告规则，目录重组为 FanQieNovel/OKX/Tip，LICENSE 新增 NO CLAUDE 条款，Mesl 备份移至私密仓库。
- 更早记录见 Git 提交历史。

## 九、反馈

- 问题或建议：[Issues](https://github.com/SuzukiCN/ChaJian/issues) 或 [Discussions](https://github.com/SuzukiCN/ChaJian/discussions)；
- 觉得有用可以点个 Star。

## 免责声明

- 本仓库规则、插件与脚本整理自互联网公开分享，仅供个人学习与自用，不保证可用性、时效性、准确性；
- 去广告规则可能随 App 更新失效，也可能误伤正常功能；使用前备份配置，异常先停用对照；
- MitM 与脚本由使用者自行开启；本仓库不收集、不上传使用者数据，脚本只在本机处理；
- 使用可能违反对应 App 用户协议，后果由使用者承担；请遵守法律法规，禁止商用；
- 权利人异议请通过 Issues 联系，核实后删除或调整；
- 下载、引用或继续使用即视为同意本免责声明与 LICENSE。
