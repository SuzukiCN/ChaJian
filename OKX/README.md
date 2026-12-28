<div align="center">

# OKX 直连规则

**Shadowrocket · Loon · QuantumultX · Stash**

45 条 DIRECT 规则，导入即生效

</div>

---

让 OKX（欧易）主站、API、WebSocket 走直连，共 45 条，策略已写明 DIRECT。导入链接见仓库根目录 README。

不含 `cloudflare.com` 整后缀，避免验证域名与主站出口不一致导致验证转圈。列表含少数通用域名，其他 App 访问时同样走直连。

| 客户端 | 文件 |
|---|---|
| Loon | `OKXLoon.plugin` |
| Shadowrocket | `OKXShadowrocket.module` |
| QuantumultX | `OKXQuantumultX.snippet`（加「引用资源 - 分流」） |
| Stash | `OKXStash.stoverride` |

## 免责声明

仅供学习研究。直连可能影响对应服务的地区判定与风控，使用前请自行评估风险，尤其是账号风险。
