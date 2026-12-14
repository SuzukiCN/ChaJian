# ChaJian

自用代理规则与插件合集，覆盖 **Shadowrocket / Loon / QuantumultX / Stash** 四种客户端。

主要包含两块内容：

1. **番茄小说去广告（清理版）**：拦截番茄小说 App 内的广告域名、广告接口；
2. **OKX + Cloudflare 直连规则**：让 OKX 主站、API、WebSocket 及相关 Cloudflare 域名走直连。

> **说明**：仓库里的规则和脚本都不是我原创，均借鉴自他人的公开分享，再按自己的使用习惯做了清理与优化；仅供自用与学习交流。

---

## 目录结构

```
ChaJian/
├── Loon/                          Loon 版番茄小说去广告插件
│   └── FanQieNovel_Loon_clean.plugin
├── QuantumultX/                   QuantumultX 版番茄小说去广告
│   ├── FanQieNovel_clean.snippet      域名拦截规则
│   └── FanQieNovel_clean.qxrewrite    URL 重写规则
├── Shadowrocket/                  Shadowrocket 版番茄小说去广告模块
│   └── FanQieNovel_Shadowrocket_clean.module
├── stash/                         Stash 版番茄小说去广告
│   ├── FanQieNovel_Stash_clean.stoverride
│   └── Tip.yaml                        节点信息提示脚本（可选用）
├── OKX-Cloudflare-Rules/          OKX + Cloudflare 直连规则（各客户端格式）
│   ├── OKX_Cloudflare_Loon.list
│   ├── OKX_Cloudflare_Shadowrocket.list
│   ├── OKX_QuantumultX.list
│   └── OKX_Stash_v2.yaml
└── LICENSE                        使用许可
```

> Mesl 客户端的自定义规则备份（Steam 下载直连 / 番茄拦截 / OKX 直连）已移到 [`备份`](https://github.com/yy1589303118o/ChaJian/tree/%E5%A4%87%E4%BB%BD) 分支，主分支不再放这个备份。

---

## 一、番茄小说去广告（清理版）

### 作用

拦截番茄小说 App 的广告请求，包括：

- 广告签名、统计、上报类域名；
- 广告 SDK 接口（URL 重写 `reject`）；
- 少量广告服务器 IP。

### 清理版改了什么

基于 [zqzess](https://github.com/zqzess/rule_for_quantumultX) 的规则整理，针对**听书场景做了兼容清理**：

- 移除 `bytedance.com`、`zijieapi.com` 整后缀；
- 移除 `i/is.snssdk.com`；
- 移除 ixigua 媒体域名；
- 移除 `fqnovelvod` 视频重写；
- 移除 ttplayer UA 规则。

这样做是为了避免误伤听书音频；其余广告规则与原版一致。

### 使用方式

#### Shadowrocket

1. 复制模块地址，在 Shadowrocket 中导入模块；
2. 开启 HTTPS 解密（MITM），并信任 Shadowrocket 证书。

模块地址：

```text
https://raw.githubusercontent.com/yy1589303118o/ChaJian/main/Shadowrocket/FanQieNovel_Shadowrocket_clean.module
```

#### Loon

1. 导入插件地址；
2. 开启 MitM，并信任 Loon 证书。

插件地址：

```text
https://raw.githubusercontent.com/yy1589303118o/ChaJian/main/Loon/FanQieNovel_Loon_clean.plugin
```

#### QuantumultX

需要同时引用两部分：

- 域名拦截（snippet）：
  ```text
  https://raw.githubusercontent.com/yy1589303118o/ChaJian/main/QuantumultX/FanQieNovel_clean.snippet
  ```
- URL 重写（rewrite）：
  ```text
  https://raw.githubusercontent.com/yy1589303118o/ChaJian/main/QuantumultX/FanQieNovel_clean.qxrewrite
  ```

并在 QuantumultX 中开启证书信任，重写规则才能生效。

#### Stash

1. 导入 `.stoverride` 文件；
2. 开启 MitM，并信任 Stash 证书。

文件地址：

```text
https://raw.githubusercontent.com/yy1589303118o/ChaJian/main/stash/FanQieNovel_Stash_clean.stoverride
```

### 重要提示

- **不是完全去广告**：本规则优先保证听书等正常功能不被误伤，部分与正文共用接口的阅读内嵌广告（如章中、章末的推荐或弹窗）无法彻底拦截，可能偶尔跳出，属正常现象。另外，番茄小说更新后可能更换广告域名或接口，导致去广告部分或全部失效；如更新后广告明显变多，可先清理 App 缓存并更新本规则，仍无效则需等待规则适配新版；
- 域名/IP 拦截规则**不需要** MITM，开箱即用；
- URL 重写类规则**必须开启 MITM 并信任证书**，否则这部分不会生效；
- 不同客户端语法略有差异，请用对应目录下的文件，不要混用。

---

## 二、OKX + Cloudflare 直连规则

### 作用

让 OKX 相关流量走直连，包括：

- OKX 主站与静态资源：`okx.com`、`okex.com`、`okxstatic.com` 等；
- OKX DNS、API、WebSocket 域名；
- OKX 使用的 Cloudflare / CloudFront CDN 目标域名；
- 部分验证相关域名与 IP。

这样做可以避免代理节点绕路，也能减少 OKX 登录/交易时的风控触发。

### 使用方式

按客户端选择对应文件，添加到“远程规则”或直接导入：

| 客户端 | 文件 |
|---|---|
| Loon | [`OKX-Cloudflare-Rules/OKX_Cloudflare_Loon.list`](https://raw.githubusercontent.com/yy1589303118o/ChaJian/main/OKX-Cloudflare-Rules/OKX_Cloudflare_Loon.list) |
| Shadowrocket | [`OKX-Cloudflare-Rules/OKX_Cloudflare_Shadowrocket.list`](https://raw.githubusercontent.com/yy1589303118o/ChaJian/main/OKX-Cloudflare-Rules/OKX_Cloudflare_Shadowrocket.list) |
| QuantumultX | [`OKX-Cloudflare-Rules/OKX_QuantumultX.list`](https://raw.githubusercontent.com/yy1589303118o/ChaJian/main/OKX-Cloudflare-Rules/OKX_QuantumultX.list) |
| Stash | [`OKX-Cloudflare-Rules/OKX_Stash_v2.yaml`](https://raw.githubusercontent.com/yy1589303118o/ChaJian/main/OKX-Cloudflare-Rules/OKX_Stash_v2.yaml) |

---

## 三、各客户端对照速查

| 内容 | Shadowrocket | Loon | QuantumultX | Stash | 更新日期 | 适用说明 |
|---|---|---|---|---|---|---|
| 番茄小说去广告 | 模块 `.module` | 插件 `.plugin` | `snippet` + `qxrewrite` | `.stoverride` | 2026-12-14 | 规则含域名/IP + URL 重写；重写部分需开启 MITM |
| OKX 直连 | `.list` | `.list` | `.list` | `_v2.yaml` | 2026-12-14 | 仅匹配 OKX/Cloudflare/CloudFront 列出的域名与 IP |


---

## 四、其他

- `stash/Tip.yaml`：一个可选的小脚本，调用 `ip-api.com` 显示当前出口 IP、运营商和地区，可配合 Stash 的通知/小组件使用，不属于拦截规则。

---

## 五、致谢与来源

- **番茄小说去广告**：规则基础来自 [zqzess/rule_for_quantumultX](https://github.com/zqzess/rule_for_quantumultX)，本仓库在此基础上做了“听书兼容”的清理，并转换为 Shadowrocket / Loon / QuantumultX / Stash 各客户端格式；
- **OKX + Cloudflare 直连规则**：参考社区公开的 OKX / Cloudflare 直连清单，整理成各客户端可用格式；
- 感谢以上原作者和分享者。如果你认为某条规则或脚本侵犯了你的权益，可以在 Issues 里说明，我会处理。
- 使用与转载规则见仓库根目录的 [LICENSE](https://github.com/yy1589303118o/ChaJian/blob/main/LICENSE)。

## 六、使用前须知

- **先备份**：导入前把原有配置/规则导出备份，方便出问题时恢复；
- **看清客户端版本**：Loon、Stash、Shadowrocket、QuantumultX 对规则的写法有差异，用对应目录的文件，不要混用；
- **MITM 只信任自己的证书**：开启 HTTPS 解密只在对应客户端里信任它自己的证书，不要把证书装到系统里到处信任，也不要在公共 Wi-Fi 下随便开 MITM；
- **只拦截广告相关域名**：本仓库规则针对的是广告/广告统计域名，不会动正常内容接口；如果发现误伤（例如听书音频被拦截），请到 Issues 反馈并附上域名；
- **规则会失效**：App 或平台更新后接口可能变化，失效时要么等更新，要么自行在客户端里禁用对应规则。

## 七、常见问题（FAQ）

**Q：导入番茄小说规则后，广告还在？**
A：域名拦截部分不需要 MITM 就会生效；URL 重写部分必须开启 MITM 并信任客户端证书。另外，本规则并非完全去广告，阅读内嵌广告可能偶尔跳出，这不代表规则失效；但如果番茄小说更新后广告明显变多，通常是 App 更换了广告域名或接口，导致去广告部分或全部失效，需要更新规则或等待规则适配新版。

**Q：怎么更新规则？**
A：在客户端里用的是远程链接的话，直接在该客户端的“规则/模块/重写”页面点更新或刷新；如果是手动导入的文件，重新下载仓库里的最新文件再导入。

**Q：开启 MITM 会不会泄露隐私？**
A：MITM 只对规则中列出的域名做 HTTPS 解密，其他网站不会被解密；但仍建议只信任对应客户端自己的证书，并且不要在不信任的网络环境下开启。

**Q：番茄小说听书没声音或音频被拦截了？**
A：本仓库的清理版已经移除了会误伤听书的规则（bytedance.com、zijieapi.com 整后缀、i/is.snssdk.com、ixigua 媒体域名、fqnovelvod 视频重写、ttplayer UA）。如果仍然遇到，请在 Issues 里反馈具体域名。

**Q：OKX 规则会让其他网站也直连吗？**
A：不会。OKX 规则只匹配 OKX 主站/API/CDN 以及列表里的 Cloudflare、CloudFront 等域名和 IP，不匹配其他网站。

## 八、更新记录

- **2026-12-14**：首次整理 README；仓库设置（描述、主题标签、Discussions）完成；
- 番茄小说/OKX 规则：以仓库内文件最新提交为准。

## 九、反馈

- 发现问题或有建议：到仓库的 [Issues](https://github.com/yy1589303118o/ChaJian/issues) 或 [Discussions](https://github.com/yy1589303118o/ChaJian/discussions) 留言；
- 觉得有用可以点个 Star，方便之后找到更新。

## 免责声明

- 本仓库仅为个人自用规则备份，不对可用性、时效性作保证；
- 使用前请先备份自己的配置；规则可能随 App 或平台更新失效，需要自行调整；
- 请遵守所在地区法律法规及对应服务的使用条款。
