# 番茄小说抓包实证记录

> 记录日期：2026-12-23 至 2026-12-24 凌晨（北京时间）
> 对象：番茄小说 Android 版（游客态与登录态对比）
> 用途：留存拦截规则的抓包证据，说明每条新增规则的来源。

## 方法与场景

- 环境：Windows 电脑上的 Android 模拟器（先后使用 ApkStart、腾讯应用宝、MuMu），机型伪装为 Redmi K70 / Xiaomi 14 Ultra。
- 抓包：pktmon 全包捕获，解析 DNS 查询与 TLS SNI，按域名汇总流量；未做 HTTPS 解密。
- 场景覆盖：
  - 游客态：开屏、书城信息流、书籍详情、阅读翻页、听书、短剧、福利页、清缓存后重进（两轮）。
  - 登录态：开屏、书城、阅读翻页（80 页以上）、听书播放与切章、短剧、福利页、清缓存后重进。
  - 长抓（2026-12-23 晚至 12-24 02:00）：登录态听书 + 阅读，约 15 分钟换一本书，约 30 分钟清缓存、关软件重进，循环多轮至凌晨 2 点。
- 对比结论：登录态比游客态多出章间视频素材预取（dirvt 系列）与短剧段 PCDN 素材域名；广告配置域名 `ads5-normal-hl.zijieapi.com` 两种状态、每次清缓存后均出现。

## 广告与素材域名（抓包实证）

| 域名 | 出现场景 | 证据流量 |
|---|---|---|
| `ads5-normal-hl.zijieapi.com` | 游客/登录/清缓存必现，广告配置 | 每轮均出现 |
| `*.dirvt.com` | 登录听书/阅读章间视频素材，ed/ep 子域成串出现 | 单段 ed9 7.18–17.95MB |
| `*.qrstuvwxyzab.com` | PCDN 素材，随机数字子域 | 单连接 694.58MB；游客段 6.85MB |
| `*.ydycdn.cn` | PCDN 素材轮换 | 短剧段单条 10.17MB，游客段多条合计 25MB 以上 |
| `*.wmzfylgdsz.com` | PCDN 素材轮换 | 游客段单条最高 49.17MB |
| `*.cjjd14.com` | PCDN 素材 | 游客段 10.43MB 以上 |
| `*.0kkkkkt.com` | PCDN 素材，游客/登录均现 | 游客段 2.30MB |
| `*.ankltoken.com` | 素材域名 | 单条 12.12MB |
| `*.ldhy.click` | 素材域名 | 单条 5.32MB |
| `*.ecombdapi.com` | 电商推广（isaas5/ecom3/ecom5/ecset3/ecset5） | 开屏/福利/清缓存均现 |
| `*.sjxydc.com` | 章间 CDN | 登录短剧段 6.03MB |
| `gecko5-hl.zijieapi.com` | 广告 SDK 通道 | 长抓段 1.19MB |
| `lf26-cdn-tos.bytegecko.com` | 章间素材 CDN | 登录段出现 |
| `frontier100-toutiao-hl.fqnovel.com` | 长连接推送 | 游客/清缓存出现，未拦截 |
| `pull-*.douyincdn.com` / `*.douyinliving.com` | 直播拉流预解析 | 登录听书段多条，未整后缀拦截 |

## 2026-12-24 已新增的 9 条规则（134 → 143 条）

四边（Loon / Shadowrocket / QuantumultX / Stash）同序新增整后缀 REJECT：

```text
DOMAIN-SUFFIX,dirvt.com,REJECT
DOMAIN-SUFFIX,qrstuvwxyzab.com,REJECT
DOMAIN-SUFFIX,ydycdn.cn,REJECT
DOMAIN-SUFFIX,wmzfylgdsz.com,REJECT
DOMAIN-SUFFIX,cjjd14.com,REJECT
DOMAIN-SUFFIX,0kkkkkt.com,REJECT
DOMAIN-SUFFIX,ankltoken.com,REJECT
DOMAIN-SUFFIX,ldhy.click,REJECT
DOMAIN-SUFFIX,ecombdapi.com,REJECT
```

此前已覆盖、未重复新增：`ads5-normal-hl.zijieapi.com`（精确 + 关键词）、`gecko` 关键词、`sjxydc.com` 整后缀、`lf26-cdn-tos.bytegecko.com` 精确条。

## 必需勿拦（抓包核对，现行规则未误拦）

- 封面图：`*.fqnovelpic.com`（含 `p3-reading-sign.fqnovelpic.com`，长抓段 21.47MB）、`p3/p6/p9-novel.byteimg.com`
- 主接口：`api5-normal-*.fqnovel.com`、`api3-normal-sinfonlineb.fqnovel.com`
- 听书音频：`*-fq-tts.fqnovelvod.com`（长抓合计约 513MB）
- 短剧视频源：`*-reading-video.fqnovelvod.com`
- 静态资源：`*.fqnovelstatic.com`

## SDK / 日志 / 其他域名（记录备查，未拦截）

- `is/is-hl/i-hl/ichannel/reading-hl.snssdk.com`、`security.snssdk.com`
- `mssdk3-normal-*.zijieapi.com`、`bsync3-normal-hl.zijieapi.com`、`polaris3-normal-hl.zijieapi.com`、`tnc0-alisc1.zijieapi.com`、`abtest3-misc-lq.zijieapi.com`、`vod-settings.bytedanceapi.com`
- `dig.bdurl.net`、`zlink.toutiao.com`、`doh.pub`、`dns.alidns.com`、`lf3-static.bytednsdoc.com`、日志域名 `mon11-misc-lq/rtlog5/log0-applog-hl.fqnovel.com`

## 限制说明

- 本记录来自 Android 模拟器抓包；iOS 端是否走相同素材域名，需在 iPhone 上短验确认。
- PCDN 素材后缀会轮换，本文记录的是 2026-12-23/24 抓到的后缀，不保证长期不变。
- 未触发的广告形态：开屏广告、阅读全屏插屏、底部横幅、激励视频、红包弹窗在本次抓包中均未实际弹出，相关域名可能未被记录到。
- 抓包只解析 DNS 与 TLS SNI，未解密 HTTPS 内容；域名归属判断依据出现场景与流量规模。

## 免责备注

本记录为个人学习研究记录，非番茄小说或相关公司官方发布，与官方无关。文中域名来自对公开网络请求的观察（DNS 查询与 TLS SNI），未解密 HTTPS 内容，不含账号、手机号等个人隐私信息。本记录不保证完全去广告，也不保证长期有效；据此使用规则的后果由使用者自行承担。
