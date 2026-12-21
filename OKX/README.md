# OKX 直连规则

**用处：OKX（欧易）国内直连用。** 让 OKX 主站、API、WebSocket 及相关 CDN 域名走直连，避免代理节点绕路。

- 作者：Suzuki（整理维护）
- 规则：47 条，策略已写明 DIRECT
- 故意不含 `cloudflare.com` 整后缀，避免 `challenges.cloudflare.com` 等验证域名被强制直连、与主站出口不一致导致验证转圈
- 列表含少数通用域名（cloudflare-dns.com、one.one.one.one、Apple 验证域名等），其他 App 访问这些域名时同样走直连

## 文件

四种客户端均为插件格式，导入开启即生效：

| 客户端 | 文件 |
|---|---|
| Loon | `OKXLoon.plugin` |
| Shadowrocket | `OKXShadowrocket.module` |
| QuantumultX | `OKXQuantumultX.snippet`（加「引用资源 - 分流」） |
| Stash | `OKXStash.stoverride` |
