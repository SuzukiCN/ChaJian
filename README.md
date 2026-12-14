# ChaJian

自用代理规则与插件合集，覆盖 **Shadowrocket / Loon / QuantumultX / Stash** 四种客户端。

主要包含两块内容：

1. **番茄小说去广告（清理版）**：拦截番茄小说 App 内的广告域名、广告接口；
2. **OKX + Cloudflare 直连规则**：让 OKX 主站、API、WebSocket 及相关 Cloudflare 域名走直连。

> 规则均为自用整理，按需更新；平台接口变化后可能失效。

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
└── OKX-Cloudflare-Rules/          OKX + Cloudflare 直连规则（各客户端格式）
    ├── OKX_Cloudflare_Loon.list
    ├── OKX_Cloudflare_Shadowrocket.list
    ├── OKX_QuantumultX.list
    └── OKX_Stash_v2.yaml
```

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

| 内容 | Shadowrocket | Loon | QuantumultX | Stash |
|---|---|---|---|---|
| 番茄小说去广告 | 模块 `.module` | 插件 `.plugin` | `snippet` + `qxrewrite` | `.stoverride` |
| OKX 直连 | `.list` | `.list` | `.list` | `_v2.yaml` |

---

## 四、其他

- `stash/Tip.yaml`：一个可选的小脚本，调用 `ip-api.com` 显示当前出口 IP、运营商和地区，可配合 Stash 的通知/小组件使用，不属于拦截规则。

---

## 免责声明

- 本仓库仅为个人自用规则备份，不对可用性、时效性作保证；
- 使用前请先备份自己的配置；规则可能随 App 或平台更新失效，需要自行调整；
- 请遵守所在地区法律法规及对应服务的使用条款。
