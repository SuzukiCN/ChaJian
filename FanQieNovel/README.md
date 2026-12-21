# 番茄小说去广告（听书兼容版）

**用处：番茄小说去广告，同时保听书正常播放。** 四边均为 87 条规则 + 14 条重写，另有可选规则以注释形式附在文件末尾、默认不生效。

- 作者：Suzuki（整理维护）；来源：zqzess 原版清理 + 借鉴许舟 v1.27.2、your98k Rule-Hub、abclq home-dns-adblock 等公开规则
- 需开启 MitM / HTTPS 解密并信任对应客户端证书，重写部分靠它生效
- 作者自测（2026-12-22）：不影响抖音直播，听书正常，文章中推送的直播广告已拦掉；仍会有很少的全屏广告偶尔跳出，非完全去广告；番茄小说更新后也可能导致去广告失效，需等待规则适配
- 不要恢复 bytedance.com / zijieapi.com 整后缀与 fqnovelvod / ttplayer 拦截，会误伤听书
- 规则全局生效、不分 App：含 douyinliving.com 直播拉流等整后缀（作者自测不影响抖音直播），小游戏等功能可能受影响

## 文件

| 客户端 | 文件 |
|---|---|
| Loon | `FanQieNovelLoon.plugin` |
| Shadowrocket | `FanQieNovelShadowrocket.module` |
| QuantumultX | `FanQieNovelFL.snippet`（分流）+ `FanQieNovelCX.qxrewrite`（重写） |
| Stash | `FanQieNovelStash.stoverride` |
