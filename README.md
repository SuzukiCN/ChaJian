# ChaJian｜番茄去广告（规则版+脚本版）+ OKX直连

番茄去广告与 OKX 直连的代理规则合集，覆盖 **Shadowrocket / Loon / QuantumultX / Stash** 四种客户端。番茄去广告有两套、四边齐全、二选一：规则版在 `FanQieNovel/Rule/`（110 条规则 + 14 条重写），脚本版在 `FanQieNovel/Script/`（103 条规则 + 8 条重写，脚本过滤信息流广告 + 广告接口空列表）；OKX直连为 45 条规则，不含 `cloudflare.com` 整后缀。

关键词：番茄小说去广告、番茄听书、听书兼容、OKX 直连、Cloudflare、Shadowrocket 规则、Loon 插件、QuantumultX 分流、Stash 覆写、代理规则集（FanQie Novel adblock, OKX direct rules, proxy rule set）。

主要包含两块规则，外加一个可选的 Stash 脚本面板：

1. **番茄去广告**：规则版（`FanQieNovel/Rule/`）拦截广告域名与接口，脚本版（`FanQieNovel/Script/`）脚本过滤信息流广告，二选一；
2. **OKX + Cloudflare 直连规则**：让 OKX 主站、API、WebSocket 及相关 Cloudflare 域名走直连。

> **说明**：仓库里的规则和脚本都不是我原创，均借鉴自他人的公开分享，再按自己的使用习惯做了清理与优化；仅供自用与学习交流。

> **许可**：个人非商业使用，禁止商用；同时禁止 Anthropic 及其关联方、ClaudeBot 等爬虫/训练系统使用本仓库内容（NO CLAUDE），详见 [LICENSE](LICENSE)。

---

## 目录结构

```
ChaJian/
├── FanQieNovel/                   番茄去广告（规则版/脚本版二选一）
│   ├── Rule/                          规则版（四边，110 条 + 14 条重写）
│   │   ├── FanQieNovelLoon.plugin
│   │   ├── FanQieNovelShadowrocket.module
│   │   ├── FanQieNovelFL.snippet
│   │   ├── FanQieNovelCX.qxrewrite
│   │   ├── FanQieNovelStash.stoverride
│   │   └── README.md                  规则版说明（区别/装法/注意事项）
│   ├── Script/                        脚本版（四边，与规则版二选一）
│   │   ├── FanQieNovelLoonScript.plugin
│   │   ├── FanQieNovelShadowrocketScript.module
│   │   ├── FanQieNovelQXScriptFL.snippet
│   │   ├── FanQieNovelQXScriptCX.qxrewrite
│   │   ├── FanQieNovelStashScript.stoverride
│   │   ├── fanqie_ad_filter.js        四边共用过滤脚本
│   │   └── README.md                  脚本版说明（区别/装法/注意事项）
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
├── scripts/                       校验/审计/护栏脚本（每次推送自动运行）
├── tests/test_scripts.py          校验脚本单元测试
├── README.md                      本说明
└── LICENSE                        使用许可
```

> **稳定版**：`stable` 分支是留作回滚的稳定版（88 条规则版，无脚本版），把规则版 raw 链接里的 `main` 换成 `stable` 即可回滚；脚本版只有 `main`；日常更新在 `main`，每次推送会先过自动校验（重复/四边一致/条数/红线域名）。
>
> Mesl 客户端的自定义规则备份（番茄拦截 / OKX 直连）存放在私密仓库 `SuzukiCN/BeiFen` 的 `Mesl/` 目录，本仓库不再放备份分支。

---

## 一、番茄去广告（规则版 + 脚本版）

### 作用

拦截番茄小说 App 的广告请求，包括：

- 广告签名、统计、上报类域名；
- 广告 SDK 接口（URL 重写 `reject`）；

### 规则版改了什么

基于 [zqzess](https://github.com/zqzess/rule_for_quantumultX) 的规则整理，针对**听书场景做了兼容清理**：

- 移除 `bytedance.com`、`zijieapi.com` 整后缀；
- 移除 `i/is.snssdk.com`；
- 移除 ixigua 媒体域名；
- 移除 `fqnovelvod` 视频重写；
- 移除 ttplayer UA 规则。

2026-12-21 借鉴许舟持续实测维护的番茄去广告模块（v1.27.2），新增 21 条精确域名/窄后缀广告规则（如穿山甲 `pangolin-sdk-toutiao.com`、zijieapi 的 ads 精确广告主机、`frontier-aweme.snssdk.com` 等）与 2 条窄路径重写；未借鉴其 `fqnovelvod.com` 整后缀与 ttplayer UA 拦截（会误伤听书）。

这样做是为了避免误伤听书音频。规则版四边均为 110 条规则 + 14 条重写。注意插件规则是全局生效、不分 App：仍保留 `bytegoofy.com`、`byteorge.com`、`bdgp.cc`、`sjxydc.com`、`douyinliving.com` 等整后缀拦截，其中 `douyinliving.com` 是抖音直播拉流域名；作者自测（2026-12-22）：不影响抖音直播，听书正常，番茄小说文章中推送的直播广告已拦掉，仍会有很少的全屏广告偶尔跳出；直播入口、小游戏、applog 埋点等域名在其他字节系 App 里同样会被拦，如遇异常可对照排查。如懂车帝、抖音等其他 App 出现异常，可先停用本规则对照排查。

### 使用方式

#### Shadowrocket

1. 复制模块地址，在 Shadowrocket 中导入模块；
2. 开启 HTTPS 解密（MITM），并信任 Shadowrocket 证书。

模块地址：

```text
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelShadowrocket.module
```

#### Loon

1. 导入插件地址；
2. 开启 MitM，并信任 Loon 证书。

插件地址：

```text
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelLoon.plugin
```

#### QuantumultX

需要同时引用两部分，分别加到不同的引用资源页，不要混加：

1. 域名拦截（snippet）加到「引用资源 - 分流」：
   ```text
   https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelFL.snippet
   ```
2. URL 重写（rewrite）加到「引用资源 - 重写」：
   ```text
   https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelCX.qxrewrite
   ```
3. 两项的「资源解析器」都保持关闭（文件本身已是 QuantumultX 格式），建议打开「插入资源」；
4. 在 QuantumultX 中打开「重写」和「MitM」开关，并信任证书，重写规则才能生效。

#### Stash

1. 导入 `.stoverride` 文件；
2. 开启 MitM，并信任 Stash 证书。

文件地址：

```text
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Rule/FanQieNovelStash.stoverride
```

#### 脚本版（四边，二选一）

脚本版文件统一在 `FanQieNovel/Script/` 文件夹，详细说明见该文件夹的 `README.md`。与上面 110 条规则版**二选一，不要同时开**；装脚本版前先关掉对应客户端的规则版，MitM 保持开启。QuantumultX 需分流 + 重写两个都加，其余三边各装一个：

```text
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelQXScriptFL.snippet
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelQXScriptCX.qxrewrite
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelLoonScript.plugin
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelShadowrocketScript.module
https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/FanQieNovel/Script/FanQieNovelStashScript.stoverride
```

脚本版注意事项：2026-12-22 清理收尾：脚本版由 95 条清理为 58 条，只保留日志实证的穿山甲/巨量引擎广告 SDK、ad-sign/orange-sign/mgsdk-sign/luckycat/dailygn/sourcecdn/smtcdns/ctydoh 等广告素材、ads3/ads5/saveu5/api.iegadp 广告接口、底部横幅图源及 orange-sign/mgsdk-sign/luckycat/ad-sign/ads3/ads5 轮换关键词；删除未证实广告的功能/配置/埋点/监控批次（frontier/webcast/mon/applog/praisewindow/pitaya/gecko/polaris/abtest/bsync/ma/timon/mssdk/tnc/aweme/zlink/isaas5/vc-*.ndcpp、mon/mcs/apm/toblog/dig 及对应关键词）。is/ichannel/i.snssdk.com MitM 探针 19:33/19:58 实测无效已撤；Loon 日志只见 is PCDN，主接口证书握手失败/直连，说明主接口证书校验/QUIC 绕过脚本，规则是主力，脚本只过滤可达信息流。Loon 临时 all/debug 已撤回纯 filter，脚本删除 log/all/off、ADKEY、通知、结构日志与存储去重。拦 fqnovel.com UDP 443（QUIC）19:42 实测章节加载异常，不要再加。实测口径：Loon 干净、Shadowrocket 偶尔漏全屏、QuantumultX 待复测、Stash 曾干净；非完全去广告。更新模块/插件/引用不等于刷新脚本：Shadowrocket 更新后到配置的“脚本 URL”刷新 fanqie_ad_filter.js（另有 script-update-interval=3600）；QuantumultX/Loon 靠脚本 URL 版本参更新并刷新引用；Stash script-provider interval=3600，也可更新覆写。2026-12-22 借鉴批次（作者拍板，除广告域 QUIC 拦截外都加）：脚本版 58→103 条 + 8 条重写。新增 reading-ad 广告视频域关键词 -reading-ad.qznovelvod.com（alanbulan 红果日志实证，正片 -reading-video 不受影响；盯短剧/听书，不拦 fqnovelvod 听书音频）；规则版第一批广告素材/接口域名并入（lf-ad-ies.bytecdn.cn、sf3-ttcdn-tos.pstatp.com、ad.toutiao.com、pangolin.snssdk.com、lf-fe2/lf-fe-lq.fqnovelstatic.com、activity-ag.awemeughun.com、zlink.ugsdk.cn、byteorge.com，逐批实测）；广告接口空列表响应 empty_ad.js（借鉴 sweliar/loon-fanqie-adblock 空列表思路与 aixi134/fanqie-loon-adblock 接口路径，自有实现）：ad.zijieapi.com/api/ad/v1/banner|patch|aggregate|recall_ads|byte_union|live_cmm、splash/、union/sdk/get_ads 与 ib.snssdk.com/api/ad/ 在 http-request 阶段返回空列表 JSON，激励 inspire/incentive 放行保领听书时长；ad.zijieapi.com 整域 REJECT 已撤，其余路径由重写 reject 兜底（与空列表/激励路径不重叠）；空 JSON 结构为多字段兜底，未真机实测，SDK 是否接受待复测，QUIC/未解密流量不走脚本与重写；pstatp 路径重写并入（ad-app-package、web.business.image、ad-pattern、mosaic-legacy、track_log 下划线写法已核对）并窄扩 MitM 到 ad.zijieapi.com、ib.snssdk.com、*.pstatp.com、*.pglstatp-toutiao.com、gurd.snssdk.com，不扩 *.snssdk.com/*.zijieapi.com 全域。明确不加：广告域 QUIC 拦截、fqnovel QUIC、全局 QUIC、httpdns、宽 MitM、bytedance/bytegoofy 整后缀、IP-CIDR、minigame/webcast-sign/章间 CDN 第二批（待实测）。脚本 URL 版本参更新为 20261222f，更新插件/模块/引用不等于刷新脚本（Shadowrocket 到“脚本 URL”刷新两个脚本，QX/Loon 靠版本参刷新引用，Stash interval=3600）。非完全去广告。

### 重要提示

- **不是完全去广告**：本规则优先保证听书等正常功能不被误伤。作者自测（2026-12-22）：不影响抖音直播，听书正常，文章中推送的直播广告已拦掉；但仍会有很少的全屏广告偶尔跳出，部分与正文共用接口的阅读内嵌广告（如章中、章末的推荐或弹窗）也无法彻底拦截，属正常现象。另外，番茄小说更新后可能更换广告域名或接口，导致去广告部分或全部失效；如更新后广告明显变多，可先清理 App 缓存并更新本规则，仍无效则需等待规则适配新版；
- 域名拦截规则**不需要** MITM，开箱即用；
- URL 重写类规则**必须开启 MITM 并信任证书**，否则这部分不会生效；
- 规则不含 IP 拦截（2026-12-22 已删除全部 8 条 IP 规则，避免 IP 重新分配后误拦）；
- 不同客户端语法略有差异，请用对应目录下的文件，不要混用。

---

## 二、OKX + Cloudflare 直连规则

### 作用

让 OKX 相关流量走直连，包括：

- OKX 主站与静态资源：`okx.com`、`okex.com`、`okxstatic.com` 等；
- OKX DNS、API、WebSocket 域名；
- OKX 使用的 Cloudflare / CloudFront CDN 目标域名；
- 部分验证相关域名。

这样做可以避免代理节点绕路。注意：本规则故意不含 `cloudflare.com` 整后缀，避免 `challenges.cloudflare.com` 等验证域名被强制直连、与主站出口不一致导致验证转圈。

### 使用方式

四种客户端均有插件格式，策略已写明 DIRECT，导入即生效，无需手动添加直连规则：

- **Loon**：插件页添加 `OKXLoon.plugin` 并开启；
- **Shadowrocket**：模块页添加 `OKXShadowrocket.module` 并开启；
- **QuantumultX**：`OKXQuantumultX.snippet` 加到「引用资源 - 分流」，不要加到「重写」页；「资源解析器」保持关闭；
- **Stash**：覆写页添加 `OKXStash.stoverride` 并开启。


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
| 番茄小说去广告 | 模块 `.module` | 插件 `.plugin` | `snippet` + `qxrewrite` | `.stoverride` | 2026-12-22 | 110 条规则 + 14 条重写；重写部分需开启 MITM |
| OKX 直连 | 模块 `.module` | 插件 `.plugin` | `snippet` | `.stoverride` | 2026-12-22 核对 | 45 条，仅匹配 OKX/Cloudflare/CloudFront 列出的域名 |


---

## 四、其他

- `Tip/Tip.js`：一个可选的 Stash 脚本面板（磁贴），调用 `https://ipwho.is` 显示当前出口 IP、运营商和地区（带国旗），不属于拦截规则。查询走 HTTPS 加密传输（免费 1000 次/天/出口 IP），但出口 IP 仍会发送给该服务。
  一键安装：直接导入覆写 `https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/Tip/Tip.stoverride` 即可；手动引用方式如下。
  在 Stash 配置或覆写中这样引用（`tiles` 与 `script-providers` 的名称需一致）：

  ```yaml
  tiles:
    - name: ip-info
      interval: 600
      title: '节点信息'
      icon: 'globe.asia.australia.fill'
      backgroundColor: '#0C9DFA'
  script-providers:
    ip-info:
      url: https://raw.githubusercontent.com/SuzukiCN/ChaJian/main/Tip/Tip.js
      interval: 86400
  ```

---

## 五、致谢与来源

- **番茄小说去广告**：规则基础来自 [zqzess/rule_for_quantumultX](https://github.com/zqzess/rule_for_quantumultX)，2026-12-21 新增部分借鉴许舟的番茄去广告模块（https://son.zhiaon.top/m/fanqie.sgmodule ），2026-12-22 直播/小游戏广告域名借鉴 your98k Rule-Hub 与 abclq home-dns-adblock 等公开规则，四边脚本版借鉴 [taiji951906413/loon-resource](https://github.com/taiji951906413/loon-resource) 的番茄系去广告并按实测副作用修复（客服/商城/短剧），广告接口空列表思路借鉴 [sweliar/loon-fanqie-adblock](https://github.com/sweliar/loon-fanqie-adblock)、接口路径借鉴 [aixi134/fanqie-loon-adblock](https://github.com/aixi134/fanqie-loon-adblock)、reading-ad 广告视频域借鉴 [alanbulan/hongguo-shadowrocket](https://github.com/alanbulan/hongguo-shadowrocket) 的日志实证，校验/审计/护栏脚本借鉴 [E-R-Butch/ACL4SSR-Redux](https://github.com/E-R-Butch/ACL4SSR-Redux) 的维护思路；本仓库在此基础上做了“听书兼容”的清理，并转换为 Shadowrocket / Loon / QuantumultX / Stash 各客户端格式；
- **OKX + Cloudflare 直连规则**：参考社区公开的 OKX / Cloudflare 直连清单，整理成各客户端可用格式；
- 感谢以上原作者和分享者。如果你认为某条规则或脚本侵犯了你的权益，可以在 Issues 里说明，我会处理。
- 使用与转载规则见仓库根目录的 [LICENSE](https://github.com/SuzukiCN/ChaJian/blob/main/LICENSE)。

## 六、使用前须知

- **先备份**：导入前把原有配置/规则导出备份，方便出问题时恢复；
- **看清客户端版本**：Loon、Stash、Shadowrocket、QuantumultX 对规则的写法有差异，用对应目录的文件，不要混用；
- **MITM 只信任自己的证书**：开启 HTTPS 解密只在对应客户端里信任它自己的证书，不要把证书装到系统里到处信任，也不要在公共 Wi-Fi 下随便开 MITM；
- **以广告相关域名为主**：本仓库规则针对广告/广告统计域名，但插件全局生效、不分 App，仍保留 `bytegoofy.com`、`byteorge.com`、`bdgp.cc`、`sjxydc.com`、`douyinliving.com` 等整后缀，小游戏等功能可能受影响（作者自测不影响抖音直播、听书正常），不能保证对其他字节系 App 或正常接口零误伤；如果发现误伤（例如听书音频被拦截），请到 Issues 反馈并附上域名；
- **规则会失效**：App 或平台更新后接口可能变化，失效时要么等更新，要么自行在客户端里禁用对应规则。

## 七、常见问题（FAQ）

**Q：导入番茄小说规则后，广告还在？**
A：域名拦截部分不需要 MITM 就会生效；URL 重写部分必须开启 MITM 并信任客户端证书。2026-12-22 清理收尾：脚本版由 95 条清理为 58 条，只保留日志实证的穿山甲/巨量引擎广告 SDK、ad-sign/orange-sign/mgsdk-sign/luckycat/dailygn/sourcecdn/smtcdns/ctydoh 等广告素材、ads3/ads5/saveu5/api.iegadp 广告接口、底部横幅图源及 orange-sign/mgsdk-sign/luckycat/ad-sign/ads3/ads5 轮换关键词；删除未证实广告的功能/配置/埋点/监控批次（frontier/webcast/mon/applog/praisewindow/pitaya/gecko/polaris/abtest/bsync/ma/timon/mssdk/tnc/aweme/zlink/isaas5/vc-*.ndcpp、mon/mcs/apm/toblog/dig 及对应关键词）。is/ichannel/i.snssdk.com MitM 探针 19:33/19:58 实测无效已撤；Loon 日志只见 is PCDN，主接口证书握手失败/直连，说明主接口证书校验/QUIC 绕过脚本，规则是主力，脚本只过滤可达信息流。Loon 临时 all/debug 已撤回纯 filter，脚本删除 log/all/off、ADKEY、通知、结构日志与存储去重。拦 fqnovel.com UDP 443（QUIC）19:42 实测章节加载异常，不要再加。实测口径：Loon 干净、Shadowrocket 偶尔漏全屏、QuantumultX 待复测、Stash 曾干净；非完全去广告。更新模块/插件/引用不等于刷新脚本：Shadowrocket 更新后到配置的“脚本 URL”刷新 fanqie_ad_filter.js（另有 script-update-interval=3600）；QuantumultX/Loon 靠脚本 URL 版本参更新并刷新引用；Stash script-provider interval=3600，也可更新覆写。2026-12-22 借鉴批次（作者拍板，除广告域 QUIC 拦截外都加）：脚本版 58→103 条 + 8 条重写。新增 reading-ad 广告视频域关键词 -reading-ad.qznovelvod.com（alanbulan 红果日志实证，正片 -reading-video 不受影响；盯短剧/听书，不拦 fqnovelvod 听书音频）；规则版第一批广告素材/接口域名并入（lf-ad-ies.bytecdn.cn、sf3-ttcdn-tos.pstatp.com、ad.toutiao.com、pangolin.snssdk.com、lf-fe2/lf-fe-lq.fqnovelstatic.com、activity-ag.awemeughun.com、zlink.ugsdk.cn、byteorge.com，逐批实测）；广告接口空列表响应 empty_ad.js（借鉴 sweliar/loon-fanqie-adblock 空列表思路与 aixi134/fanqie-loon-adblock 接口路径，自有实现）：ad.zijieapi.com/api/ad/v1/banner|patch|aggregate|recall_ads|byte_union|live_cmm、splash/、union/sdk/get_ads 与 ib.snssdk.com/api/ad/ 在 http-request 阶段返回空列表 JSON，激励 inspire/incentive 放行保领听书时长；ad.zijieapi.com 整域 REJECT 已撤，其余路径由重写 reject 兜底（与空列表/激励路径不重叠）；空 JSON 结构为多字段兜底，未真机实测，SDK 是否接受待复测，QUIC/未解密流量不走脚本与重写；pstatp 路径重写并入（ad-app-package、web.business.image、ad-pattern、mosaic-legacy、track_log 下划线写法已核对）并窄扩 MitM 到 ad.zijieapi.com、ib.snssdk.com、*.pstatp.com、*.pglstatp-toutiao.com、gurd.snssdk.com，不扩 *.snssdk.com/*.zijieapi.com 全域。明确不加：广告域 QUIC 拦截、fqnovel QUIC、全局 QUIC、httpdns、宽 MitM、bytedance/bytegoofy 整后缀、IP-CIDR、minigame/webcast-sign/章间 CDN 第二批（待实测）。脚本 URL 版本参更新为 20261222f，更新插件/模块/引用不等于刷新脚本（Shadowrocket 到“脚本 URL”刷新两个脚本，QX/Loon 靠版本参刷新引用，Stash interval=3600）。非完全去广告。

**Q：怎么更新规则？**
A：在客户端里用的是远程链接的话，直接在该客户端的“规则/模块/重写”页面点更新或刷新；如果是手动导入的文件，重新下载仓库里的最新文件再导入。

**Q：开启 MITM 会不会泄露隐私？**
A：MITM 只对规则中列出的域名（含少量通配）做 HTTPS 解密，其他网站不会被解密；但仍建议只信任对应客户端自己的证书，并且不要在不信任的网络环境下开启。

**Q：番茄小说听书没声音或音频被拦截了？**
A：本仓库的规则版已经移除了会误伤听书的规则（bytedance.com、zijieapi.com 整后缀、i/is.snssdk.com、ixigua 媒体域名、fqnovelvod 视频重写、ttplayer UA）。如果仍然遇到，请在 Issues 里反馈具体域名。

**Q：OKX 规则会让其他网站也直连吗？**
A：基本不会，但列表里有 `cloudflare-dns.com`、`one.one.one.one`、Apple 验证域名等少数通用域名，其他 App 访问这些域名时同样会走直连；其余均为 OKX 主站/API/CDN 相关域名。

## 八、更新记录

- **2026-12-22**：00:30 全屏广告仍跳，日志发现 lf26-stark-cdn.bdgp.cc 走 DIRECT，补 bdgp.cc 后缀拦截；随后借鉴 your98k/abclq 补直播/小游戏广告域名 18 条、借鉴 linux.do Clash 帖与抓包 hosts 补直播拉流 3 条；同步核对四边与 Mesl 时删除 api.iegadp.qq.com、sf3-ttcdn-tos.pstatp.com 两条重复规则，四边实际为 93 条规则 + 14 条重写，Mesl 140 条，文件头日期与来源说明同步更新；同日删除全部 8 条 IP 规则（番茄 6 条 + OKX 2 条，Mesl 同步删除），四边现为 87 条规则 + 14 条重写，OKX 45 条，Mesl 132 条；新增 GitHub 自动校验（重复/四边一致/条数/红线域名），并留 stable 稳定版回滚点；同日新增四边脚本版（借鉴 taiji951906413 并按实测副作用修复，与规则版二选一），规则版与脚本版文件分别统一在 FanQieNovel/Rule/ 与 FanQieNovel/Script/，借鉴 fmz200 祖先版补 ug-sinfonlinea.bytedance.com，四边现为 88 条规则 + 14 条重写，Mesl 133 条；同日 04:11 QX 脚本版日志定位 orange-sign/mgsdk-sign dailygn 镜像素材漏网，脚本版补至 30 条、规则版同步补 4 条精确主机至 92 条，Mesl 137 条，stable 仍为 88 条回滚版；同日 10:27 日志定位 lf26-mgsdk-sign.dailygn.com 下载 69MB 素材，脚本版补 dailygn 整后缀 + lf26 精确 + ads3/ads5 接口族 8 条至 40 条（激励视频可能受影响）、规则版同步 dailygn 后缀与 lf26 至 94 条，Mesl 139 条；脚本存储适配 QX $prefs，Stash 覆写修正 http.script 键名并补 force-http-engine（单对象置空/广告开关同日实测导致章节异常已停用）；同日 10:52 日志素材改走 lf-sourcecdn-tos.bytegecko.com 与天翼云 PCDN *.ctydoh.cn，脚本版补至 42 条、规则版同步至 96 条，Mesl 141 条；同日 11:37 日志 orange-sign 换 p3 前缀，脚本版补至 47 条、规则版同步至 101 条，Mesl 146 条；同日 11:57 日志补 saveu5 广告配置接口 + lf3-static.bytednsdoc，脚本版 49 条、规则版 103 条，Mesl 148 条；同日 12:06 日志腾讯PCDN *.v.smtcdns.com 下1MB素材，补 smtcdns 整后缀，脚本版 51 条、规则版 105 条，Mesl 150 条；同日脚本版补拦 api.iegadp.qq.com 至 52 条（规则版原有）；同日底部横幅图源一起拦，脚本版 57 条、规则版 110 条，Mesl 155 条，激励视频实测不受影响；同日脚本版四边实测齐：Loon、Stash 干净（推荐 Loon），QuantumultX、Shadowrocket 仍漏全屏，确切原因未实证；同日 14:10–14:13 Shadowrocket 日志定位 ndcpp 等 6 主机直连（vc-brain.ndcpp.com 于 14:13:29 广告同一秒直连），脚本版一次补齐至 63 条；同日 14:33 日志发现基础配置 ndcpp 后缀直连抢先、该轮 6 条新规则均未命中 REJECT 疑模块未刷到新版，ndcpp 改三条精确主机，脚本版 65 条；同日 14:39 日志 65 条版新批已全部命中 REJECT 仍跳全屏，补 webcast3-open-lf/mon.toutiaocloud.net/pitaya/pull-tsl-e3/pull-x3-h5.douyincdn.com 5 条精确主机至 70 条待复测（douyincdn 为直播拉流，可能影响直播/短剧、主机名可能轮换），frontier/webcast5 可能影响客服/直播短剧；同日 14:56 日志 70 条版仍跳全屏、短剧正常，douyincdn 拉流 2 条无请求已撤，补 gecko5-jj/lf、polaris5-normal-lf、abtest3-misc-lf、webcast.amemv.com、ma/bsync3 共 7 条精确主机至 75 条待复测（gecko/polaris 可能影响福利/活动页）；同日 15:11 日志 75 条版活动页/领听书时长正常仍跳全屏，补 gecko（不带 5 疑轮换）/tnc0-aliec2/mssdk3-normal-lf/timon 4 条精确主机至 79 条待复测（tnc/mssdk 可能影响登录验证）；同日 15:29 日志 79 条版真生效仍跳全屏，补 tnc0-alisc1（tnc 轮换主机）/aweme.snssdk.com 2 条精确主机至 81 条待复测（aweme 可能影响直播/短剧）；同日加 tnc0 关键词兜底至 82 条待复测（两条精确主机保留，QX 关键词抢不过后缀直连已实证、小火箭待测命中）；同日 16:46 底部+全屏仍出、tnc0 精确命中关键词未单独命中，关键词优先级临时实验版删 tnc0 两条精确只留关键词、同批补 zlink.ugsdk.cn/isaas5-normal-lf.ecombdapi.com 两条精确，条数仍 82 条待复测（测完恢复精确或按结果批量关键词兜底）；
- **2026-12-21**：番茄借鉴许舟 v1.27.2 新增 21 条广告规则 + 2 条重写（四边 43 条规则 + 18 条重写，Mesl 备份同步）；Tip.js 查询接口换 HTTPS 的 ipwho.is 并新增一键安装覆写 `Tip/Tip.stoverride`；OKX 与主流规则集核对无新增域名可补；文件头日期与说明统一；同日实测日志确认 4 条旧重写（snssdk 广告视频/api/ad/motor 活动配置、byteimg 广告图）域名不在 MitM 名单内从未生效且无广告专用主机可窄扩，已删除，四边现为 43 条规则 + 14 条重写；随后插件作者统一改为 Suzuki（来源在各文件说明与致谢中备注），新增 applog/misc 埋点族、toutiaocloud 监控主机与底部浮层广告落地页 yingt.fun/ndcpp.com 共 13 条（四边 59 条规则 + 14 条重写，Mesl 同步为 106 条），惊喜券弹窗 H5 族 lf-fe* 随后生效启用（四边 59 条），短剧/直播源与章间视频 CDN 等可选规则以注释形式附在各文件内、默认不生效，删行首注释号即可启用；OKX 新增四种插件格式（Loon/Shadowrocket/QX/Stash，DIRECT 已写明、导入即生效），旧规则集版随后删除，只保留插件版；仓库目录重组为 FanQieNovel / OKX / Tip 三个文件夹，文件名去掉下划线与 clean / Cloudflare 字样，旧 raw 地址失效请改用新地址；QX 两件套改名为 FanQieNovelFL.snippet（分流）与 FanQieNovelCX.qxrewrite（重写）以便区分；OKX 旧规则集版（.list / yaml）删除，只保留四种插件格式；GitHub 用户名改为 SuzukiCN，仓库与全部 raw 地址同步更新；Mesl 备份转移至私密仓库 SuzukiCN/BeiFen，备份分支删除；同日晚 QX 听书实测章间全屏广告素材源为 bytegecko sourcecdn 三个主机（lf-dy-sourcecdn-tos / lf-webcast-gr-sourcecdn / lf-normal-gr-sourcecdn），先启用短剧/直播源关键词组后发现 QX 里 host-keyword 抢不过 Direct 集的 host-suffix, bytegecko.com 直连，改补 3 条精确主机拦截后广告消失，随后撤下关键词组只留精确主机（短剧/直播恢复正常），四边 62 条、Mesl 109 条；同日晚清缓存后全屏广告仍跳，日志定位为 mgsdk-sign/luckycat 广告素材因 QX 关键词抢不过后缀直连漏网，补 5 条精确主机拦截，四边 67 条、Mesl 114 条；同日晚更新清理后全屏广告仍跳，日志显示广告域名全 REJECT，补 ecom-qualification-sign/searchpstatp 2 条精确主机（reading-sign 实测是书封面图源，已撤下），四边 69 条、Mesl 116 条；23:27 全屏广告仍跳且日志无大流量漏网，启用章间视频 CDN lf26/sjxydc 2 条，四边 71 条、Mesl 118 条；
- **2026-12-22 清理收尾**：2026-12-22 清理收尾：脚本版由 95 条清理为 58 条，只保留日志实证的穿山甲/巨量引擎广告 SDK、ad-sign/orange-sign/mgsdk-sign/luckycat/dailygn/sourcecdn/smtcdns/ctydoh 等广告素材、ads3/ads5/saveu5/api.iegadp 广告接口、底部横幅图源及 orange-sign/mgsdk-sign/luckycat/ad-sign/ads3/ads5 轮换关键词；删除未证实广告的功能/配置/埋点/监控批次（frontier/webcast/mon/applog/praisewindow/pitaya/gecko/polaris/abtest/bsync/ma/timon/mssdk/tnc/aweme/zlink/isaas5/vc-*.ndcpp、mon/mcs/apm/toblog/dig 及对应关键词）。is/ichannel/i.snssdk.com MitM 探针 19:33/19:58 实测无效已撤；Loon 日志只见 is PCDN，主接口证书握手失败/直连，说明主接口证书校验/QUIC 绕过脚本，规则是主力，脚本只过滤可达信息流。Loon 临时 all/debug 已撤回纯 filter，脚本删除 log/all/off、ADKEY、通知、结构日志与存储去重。拦 fqnovel.com UDP 443（QUIC）19:42 实测章节加载异常，不要再加。实测口径：Loon 干净、Shadowrocket 偶尔漏全屏、QuantumultX 待复测、Stash 曾干净；非完全去广告。更新模块/插件/引用不等于刷新脚本：Shadowrocket 更新后到配置的“脚本 URL”刷新 fanqie_ad_filter.js（另有 script-update-interval=3600）；QuantumultX/Loon 靠脚本 URL 版本参更新并刷新引用；Stash script-provider interval=3600，也可更新覆写。2026-12-22 借鉴批次（作者拍板，除广告域 QUIC 拦截外都加）：脚本版 58→103 条 + 8 条重写。新增 reading-ad 广告视频域关键词 -reading-ad.qznovelvod.com（alanbulan 红果日志实证，正片 -reading-video 不受影响；盯短剧/听书，不拦 fqnovelvod 听书音频）；规则版第一批广告素材/接口域名并入（lf-ad-ies.bytecdn.cn、sf3-ttcdn-tos.pstatp.com、ad.toutiao.com、pangolin.snssdk.com、lf-fe2/lf-fe-lq.fqnovelstatic.com、activity-ag.awemeughun.com、zlink.ugsdk.cn、byteorge.com，逐批实测）；广告接口空列表响应 empty_ad.js（借鉴 sweliar/loon-fanqie-adblock 空列表思路与 aixi134/fanqie-loon-adblock 接口路径，自有实现）：ad.zijieapi.com/api/ad/v1/banner|patch|aggregate|recall_ads|byte_union|live_cmm、splash/、union/sdk/get_ads 与 ib.snssdk.com/api/ad/ 在 http-request 阶段返回空列表 JSON，激励 inspire/incentive 放行保领听书时长；ad.zijieapi.com 整域 REJECT 已撤，其余路径由重写 reject 兜底（与空列表/激励路径不重叠）；空 JSON 结构为多字段兜底，未真机实测，SDK 是否接受待复测，QUIC/未解密流量不走脚本与重写；pstatp 路径重写并入（ad-app-package、web.business.image、ad-pattern、mosaic-legacy、track_log 下划线写法已核对）并窄扩 MitM 到 ad.zijieapi.com、ib.snssdk.com、*.pstatp.com、*.pglstatp-toutiao.com、gurd.snssdk.com，不扩 *.snssdk.com/*.zijieapi.com 全域。明确不加：广告域 QUIC 拦截、fqnovel QUIC、全局 QUIC、httpdns、宽 MitM、bytedance/bytegoofy 整后缀、IP-CIDR、minigame/webcast-sign/章间 CDN 第二批（待实测）。脚本 URL 版本参更新为 20261222f，更新插件/模块/引用不等于刷新脚本（Shadowrocket 到“脚本 URL”刷新两个脚本，QX/Loon 靠版本参刷新引用，Stash interval=3600）。非完全去广告。
- **2026-12-22 借鉴批次**：2026-12-22 借鉴批次（作者拍板，除广告域 QUIC 拦截外都加）：脚本版 58→103 条 + 8 条重写。新增 reading-ad 广告视频域关键词 -reading-ad.qznovelvod.com（alanbulan 红果日志实证，正片 -reading-video 不受影响；盯短剧/听书，不拦 fqnovelvod 听书音频）；规则版第一批广告素材/接口域名并入（lf-ad-ies.bytecdn.cn、sf3-ttcdn-tos.pstatp.com、ad.toutiao.com、pangolin.snssdk.com、lf-fe2/lf-fe-lq.fqnovelstatic.com、activity-ag.awemeughun.com、zlink.ugsdk.cn、byteorge.com，逐批实测）；广告接口空列表响应 empty_ad.js（借鉴 sweliar/loon-fanqie-adblock 空列表思路与 aixi134/fanqie-loon-adblock 接口路径，自有实现）：ad.zijieapi.com/api/ad/v1/banner|patch|aggregate|recall_ads|byte_union|live_cmm、splash/、union/sdk/get_ads 与 ib.snssdk.com/api/ad/ 在 http-request 阶段返回空列表 JSON，激励 inspire/incentive 放行保领听书时长；ad.zijieapi.com 整域 REJECT 已撤，其余路径由重写 reject 兜底（与空列表/激励路径不重叠）；空 JSON 结构为多字段兜底，未真机实测，SDK 是否接受待复测，QUIC/未解密流量不走脚本与重写；pstatp 路径重写并入（ad-app-package、web.business.image、ad-pattern、mosaic-legacy、track_log 下划线写法已核对）并窄扩 MitM 到 ad.zijieapi.com、ib.snssdk.com、*.pstatp.com、*.pglstatp-toutiao.com、gurd.snssdk.com，不扩 *.snssdk.com/*.zijieapi.com 全域。明确不加：广告域 QUIC 拦截、fqnovel QUIC、全局 QUIC、httpdns、宽 MitM、bytedance/bytegoofy 整后缀、IP-CIDR、minigame/webcast-sign/章间 CDN 第二批（待实测）。脚本 URL 版本参更新为 20261222f，更新插件/模块/引用不等于刷新脚本（Shadowrocket 到“脚本 URL”刷新两个脚本，QX/Loon 靠版本参刷新引用，Stash interval=3600）。非完全去广告。
- **2026-12-21**：LICENSE 新增 NO CLAUDE 条款，禁止 Anthropic 及其关联方、爬虫/训练系统使用本仓库内容，原非商业条款不变；
- **2026-12-15**：README 标题与关键词优化（番茄小说去广告听书兼容版、OKX 直连）；Stash OKX 改用专用 `OKXStashv2.yaml` 并实测加载成功、OKX 与 claude.ai 正常；OKX Loon/Shadowrocket list 文件头补 57 条说明；
- **2026-12-15**：`stash/` 目录改名为 `Stash/`，旧地址失效，请改用新地址；备份分支 Mesl 备份删除 Steam 直连规则；
- **2026-12-15**：番茄四边文件描述补上“非完全去广告、更新后可能失效”备注；QuantumultX 重写补齐至 16 条，与其他三边一致；`Tip.yaml` 改名为 `Tip.js` 并补用法说明；README 补 QuantumultX / OKX 的添加位置与策略说明；
- **2026-12-14**：首次整理 README；仓库设置（描述、主题标签、Discussions）完成；
- 番茄小说/OKX 规则：以仓库内文件最新提交为准。

## 九、反馈

- 发现问题或有建议：到仓库的 [Issues](https://github.com/SuzukiCN/ChaJian/issues) 或 [Discussions](https://github.com/SuzukiCN/ChaJian/discussions) 留言；
- 觉得有用可以点个 Star，方便之后找到更新。

## 免责声明

- 本仓库的规则、插件与脚本均整理自互联网公开分享，仅供个人学习与自用，不对可用性、时效性、准确性作任何保证；
- 去广告规则可能随 App 或平台更新失效，也可能误伤正常功能（如听书、短剧、商城、客服聊天等）；使用前请先备份自己的配置，出现异常请先停用本仓库规则对照排查；
- MitM 解密、脚本过滤等功能由使用者自行开启，开启即表示理解其工作原理与风险；本仓库不收集、不上传使用者的任何数据，脚本只在本机处理接口返回；
- 使用本仓库内容可能违反对应 App 或服务的用户协议，由此产生的账号限制、功能异常或其他后果由使用者自行承担；
- 请遵守所在地区法律法规及对应服务的使用条款；禁止将本仓库内容用于商业用途；
- 如权利人对仓库内某项内容有异议，请通过 Issues 联系，核实后会删除或调整；
- 下载、引用或继续使用本仓库内容，即视为已阅读并同意本免责声明与仓库根目录 LICENSE。
2026-12-22 恢复批次：67条版小火箭20:58-21:01一章内多次全屏+底部，日志empty_ad接口与reading-ad零请求，清理掉的gecko/tnc/abtest/bsync/pitaya/webcast/applog等全DIRECT，作者拍板恢复121962a清理的埋点监控/功能配置批次与对应关键词（zlink已在借鉴批次不重复），脚本版67→103条+8条重写；保留reading-ad/empty_ad空列表/第一批域名/pstatp重写，空列表本轮未触发待实测；不恢复is/ichannel/i探针、Loon all/debug、JS日志通知与任何QUIC拦截。非完全去广告，待复测。
