# Configuration 备注

四款客户端（Quantumult X、Shadowrocket、Loon、Stash）的 RawUpdate 轮询组、UDP 转发、拦截 QUIC、TCP Fast Open 配置步骤。

> 节点名必须与自己订阅里的名称一字不差，从订阅列表里复制、不要手打，旗帜和空格最容易错。下面的节点名只是示例，换成你订阅里的实际名称。不要把订阅地址、节点密码、DoH 地址写进仓库。
>
> 改完任何一处配置，保存后断开代理重新连接才生效；去广告类插件安装/更新后同样先重连，再清理番茄小说缓存（只清缓存，不要清数据）重新打开。
>
> 动手前先导出一份当前配置备份，改坏了能退回；改完再导出一份改后备份。以下按各客户端当前版本写，旧版本参数可能不生效，先升级再照做。代码块用复制按钮整段复制，不要手动选中；空格照抄，不要自行增减。

## 原理

一键更新很多 `raw.githubusercontent.com` 规则时，请求并发打到同一个节点出口 IP，GitHub 对单个出口 IP 有并发额度，冲满就返回 429/503，跟取的是谁的仓库无关。解法是建一个多节点轮询组 RawUpdate，把 `raw.githubusercontent.com` 的请求分摊到多个节点出口。

注意不要用会把同一域名钉在同一节点的策略：QX 的 dest-hash（同域名哈希到同一节点）、url-latency-benchmark（只选最优一个）、available（只用第一个可用），Shadowrocket 的 load-balance，Loon 的 PCC，Stash 的 consistent-hashing，都分摊不开。

组里的节点出口要真不同：如果好几个节点共用同一个出口 IP，分摊效果会打折；同地区多个节点常共用出口，拿不准就每地区只放一个，出口可在连接记录里看。另外 RawUpdate 只管 `raw.githubusercontent.com` 这一个域名，其他域名（如 github.com 本身）的更新请求不在范围内；但这个域名的全部流量都会被轮询组接管，不只是规则更新，别拿这个组走日常流量。死节点处理四个客户端不同：QX 轮询组官方没写健康检查，组里只放可用节点；小火箭和 Loon 靠组尾的测速参数；Stash 默认就有健康检查。

---

## 一、Quantumult X

### 1. 轮询组

在配置文件的 `[policy]` 段加一行：

```
round-robin=RawUpdate, 🇭🇰 香港 01, 🇭🇰 香港 02, 🇨🇳 台湾 01, 🇨🇳 台湾 02, 🇸🇬 新加坡 01, 🇸🇬 新加坡 02, 🇯🇵 日本 01, 🇯🇵 日本 02, 🇺🇸 美国 01, 🇺🇸 美国 02, 🇰🇷 韩国, 🇲🇾 马来西亚 01, 🇩🇪 德国, 🇬🇧 英国
```

在 `[filter_local]` 段的第一行加：

```
host, raw.githubusercontent.com, RawUpdate
```

保存后断开重连，然后一键更新规则验证。组里只放当前可用节点，机场调整节点后同步改组；偶发一两个更新失败，先查是不是轮到了已失效的节点。若远程分流里有 inserted-resource=true 的规则命中 github 相关域名，它排在 filter_local 前面，host 规则会被压过，需先排查那条。

### 2. UDP 转发

在 `[general]` 段确认下面两行（`udp_whitelist` 没有可以不加，留空也是全放行；已有就改值，不要重复加行）：

```
udp_whitelist=1-65535
```

```
fallback_udp_policy=🇭🇰 香港 01
```

上面这行换成你自己的节点名，不要原样照抄。

- `udp_whitelist=1-65535`：放行全部 UDP 目标端口。官方规定白名单留空也是全放行，写满只是写明。
- `fallback_udp_policy` 要填一个支持 UDP 的节点名：命中的节点不支持 UDP 转发时，UDP 改走这个节点。官方规定只能填节点名，机场模板里常见的 `fallback_udp_policy=direct` 不合法，会被忽略并回落 reject，导致 UDP 受限；填策略组名同样不行。订阅更新或开解析器改名后，复查这一行与节点名是否还一字不差，填错是静默失效、没有报错。另外它是个单点，选延迟低且稳定的节点。

节点本身也要开启 UDP 转发：节点行里带 `udp-relay=true`（订阅下发的节点一般由机场决定，自己手填节点时加上；写了只代表客户端按 UDP 转发处理，服务端真支持才通）。`udp-over-tcp` 是用 TCP 承载 UDP，各服务端写法不同，别乱填：SS 的 `udp-over-tcp=true` 特指 shadowsocksr python 版服务端，Xray 写 `sp.v1`，sing-box 写 `sp.v2`，mieru 写 `true` 且必须与 `udp-relay=true` 同开（sp 串对 mieru 无效），AnyTLS 原生支持不用写。注意 shadowsocksr python 版不支持 2022-blake3 系列的 udp-over-tcp，用 2022 方法必须走 sp.v1/sp.v2；sp.v2 是版本 2 服务端的通用写法，不只 sing-box。

### 3. 拦截 QUIC

在 `[general]` 段加（已有就改值，不要重复加行）：

```
udp_drop_list=QUIC
```

拦截 QUIC，让 App 回落 TCP，分流、重写、去广告规则才能管到；其他 UDP 照常转发。按官方机制说明，这是隧道层拦截、与分流策略无关，直连和代理一视同仁，没有「只拦走代理」的选项（excluded_routes 的流量不进隧道，不受影响）。`udp_drop_list` 只能抓到白名单放行的包；白名单若不含 443，QUIC 包会被白名单直接丢弃，结果一样是回落 TCP。某个 App 异常时先删这一行排查；想放行 QUIC 也是删掉它。

### 4. TCP Fast Open

手写节点在 `[server_local]` 段的节点行里加 `fast-open=true`，需要服务端支持；不支持时可能连接异常，异常就改回 `false`。Reality 节点官方提醒不要开，TFO 无法成功。

订阅节点在配置文件里找不到 `fast-open` 是正常的，看节点旁 🅵 标志判断是否已开（🅵 只表示开了，是否真生效看延迟测试的闪电标志）；强开需装 KOP-XIAO 资源解析器（`resource_parser_url` 指向它、订阅行 `opt-parser=true`）并在订阅链接后加 `#tfo=1`，注意 `#tfo=1` 是这个第三方解析器的参数，不是 QX 官方参数，没装它加了也白加。一开解析器可能顺带影响节点名等，而且服务端支不支持 Fast Open 还不一定，收益不大、风险倒有。

### 5. 防更新覆盖

这几行和轮询组都在主配置里，QX 没有模块能覆写 `[general]` 和 `[policy]`（分流规则可以远程下发，策略组和这几行只能写主配置）。平时只更新节点订阅，不要重新下载整份机场配置；改好后导出一份完整配置备份。重新导入机场默认配置会覆盖这些改动，需要按上面重新贴回。

---

## 二、Shadowrocket（小火箭）

### 1. 轮询组

用 random，不要用 load-balance（load-balance 把同一域名钉在同一节点，分摊不开）。

在配置文件的 `[Proxy Group]` 段加：

```
RawUpdate = random,🇭🇰 香港 01,🇭🇰 香港 02,🇨🇳 台湾 01,🇨🇳 台湾 02,🇸🇬 新加坡 01,🇸🇬 新加坡 02,🇯🇵 日本 01,🇯🇵 日本 02,🇺🇸 美国 01,🇺🇸 美国 02,🇰🇷 韩国,🇲🇾 马来西亚 01,🇩🇪 德国,🇬🇧 英国,interval=600,timeout=5,url=http://www.gstatic.com/generate_204
```

后面的 interval/timeout/url 是健康检查（单位秒），让分组定期测活、少选到失效节点；但两次测试之间节点刚挂仍可能被随机选中，更新个别失败重试一次即可。组里只放延迟可接受的节点，远地区节点会拖慢更新。测速地址在各出口都要能通，全组测速失败先换测速地址排查。

在 `[Rule]` 段最前面加：

```
DOMAIN,raw.githubusercontent.com,RawUpdate
```

保存后确认改的是打勾启用的那份配置、全局路由为「配置」模式（否则规则不生效），打开 RawUpdate 分组确认节点都在、能测速，再断开重新连接。

### 2. UDP 转发

三处都打开：设置 > UDP > 启用转发；首页订阅 ⓘ > UDP 转发；节点 ⓘ > UDP 转发。节点本身也要支持 UDP。

节点不支持 UDP 时的回退行为在 `[General]` 里：

```
udp-policy-not-supported-behaviour = REJECT
```

`REJECT` 是拒绝转发；改成 `DIRECT` 会让不支持 UDP 的流量直连，可能绕过代理，不推荐全局改。

### 3. 拦截 QUIC

在 `[General]` 段加（已有就改值）：

```
block-quic = all-proxy
```

- `all-proxy`：只拦截走代理的 QUIC，直连不受影响，推荐。
- `all`：代理和直连全拦，不推荐。
- `always-allow`：全部放行，等于不拦截。

这一行也可以放进模块（.sgmodule）的 `[General]` 段，更新主配置不会丢。轮询组能否同样放进模块没有确切说法、未实测，别依赖，整份配置仍要备份。block-quic 只在一处写，主配置和模块都写会互相盖、排查困难。

### 4. TCP Fast Open

在订阅 ⓘ（或节点详情）里把「TCP 快速打开」打开，需要服务端支持；不确定就保持默认，打开后网页反而卡顿就关回默认。

### 5. 防更新覆盖

改好后在「配置」页导出当前配置 `.conf` 备份，存到 iCloud 云盘单独的文件夹，不要存进 Shadowrocket 的内部数据文件夹。注意 .conf 不含订阅节点和设置页的开关，恢复后逐项核对；备份文件含敏感信息，只存自己 iCloud、不要分享。

---

## 三、Loon

### 1. 轮询组

用 load-balance + Round-Robin，不要用 PCC（PCC 把同一主机名锁在同一节点）。

在 `[Proxy Group]` 段加：

```
RawUpdate = load-balance,🇭🇰 香港 01,🇭🇰 香港 02,🇨🇳 台湾 01,🇨🇳 台湾 02,🇸🇬 新加坡 01,🇸🇬 新加坡 02,🇯🇵 日本 01,🇯🇵 日本 02,🇺🇸 美国 01,🇺🇸 美国 02,🇰🇷 韩国,🇲🇾 马来西亚 01,🇩🇪 德国,🇬🇧 英国,algorithm=Round-Robin,url=http://www.gstatic.com/generate_204,interval=600,max-timeout=3000
```

在 `[Rule]` 段最前面加：

```
DOMAIN,raw.githubusercontent.com,RawUpdate
```

保存后在策略组页确认节点都在、能测速，再断开重新连接。`interval` 单位秒、`max-timeout` 单位毫秒，600/3000 是经验值不是官方默认值；慢节点多就把 max-timeout 调大，免得健康节点被误判不可用。`Round-Robin` 照抄大小写和连字符。测速地址在各出口都要能通，全组测速失败先换测速地址排查。

### 2. UDP 转发

订阅/节点设置里 UDP 开关打开。手写节点在 `[Proxy]` 段的节点行里加：

```
udp=true
```

`udp=true` 允许节点转发 UDP。订阅层开关最终落在 `[Remote Proxy]` 订阅行上，见第 5 节，两处改的是同一组参数，不要一处开一处关。

节点不支持 UDP（或 UDP 转发关闭）时的回退在 `[General]` 里设（需 Loon 3.2.0+，旧版写了不生效）：

```
udp-fallback-mode = REJECT
```

合法值只有大写 `DIRECT`/`REJECT`，建议 `REJECT`，避免 UDP 直连泄露；官方未说明默认值。

### 3. 拦截 QUIC

订阅/节点设置里拦截 QUIC 开关打开。手写节点在 `[Proxy]` 段的节点行里加：

```
block-quic=true
```

`block-quic=true` 阻止该节点承载 QUIC，让 App 回落 TCP。需要节点转发 QUIC 时把 `block-quic` 设为 `false`。这是节点级开关，理论上只影响走该节点的流量、直连不受影响，官方未明说，介意实测。开完若某 App 变慢或连不上，先怀疑它。

### 4. TCP Fast Open

订阅/节点设置里 Fast Open 选开，或手写节点在 `[Proxy]` 段的节点行里加参数（仅支持该参数的协议如 SS/Trojan 有效，VMess/VLESS 等节点没有这个开关，保持默认）：

```
fast-open=true
```

需要服务端支持，不支持时保持默认/关闭。

### 5. 防更新覆盖

轮询组在主配置的 `[Proxy Group]`、规则在 `[Rule]`，重新导入整份配置会把它们冲掉，需要按上面重新贴回；改好后导出一份完整配置备份。插件只能带规则、且插件规则指不到自建组名，轮询组放不进插件，只能靠备份整份配置。订阅层覆盖参数在 `[Remote Proxy]` 订阅行上（`udp=`、`block-quic=`、`fast-open=`，只填 `true`/`false`/`default`，`default` 表示保留节点自身设置，fast-open 只对支持的节点生效），更新订阅不会冲掉，重新导入整份配置才会；改完更新一次订阅，确认开关还在。

---

## 四、Stash

### 1. 轮询组

用 load-balance + round-robin，不要用 consistent-hashing。新建一个覆写（.stoverride），整段贴入，覆写的规则默认前插，天然排在最前面：

```yaml
name: RawUpdate 轮询
desc: raw 更新分摊出口防 429
proxy-groups:
  - name: RawUpdate
    type: load-balance
    strategy: round-robin
    proxies:
      - 🇭🇰 香港 01
      - 🇭🇰 香港 02
      - 🇨🇳 台湾 01
      - 🇨🇳 台湾 02
      - 🇸🇬 新加坡 01
      - 🇸🇬 新加坡 02
      - 🇯🇵 日本 01
      - 🇯🇵 日本 02
      - 🇺🇸 美国 01
      - 🇺🇸 美国 02
      - 🇰🇷 韩国
      - 🇲🇾 马来西亚 01
      - 🇩🇪 德国
      - 🇬🇧 英国
rules:
  - DOMAIN,raw.githubusercontent.com,RawUpdate
```

启用覆写后重连 Stash。覆写是独立文件，更新订阅不会冲掉。健康检查默认就有，不用再写 url/interval。注意 YAML 用空格缩进、不能用 Tab，贴完先确认覆写能正常启用，报错先查缩进；组里每个节点名必须和订阅里逐字一致，改完确认组成员都在。主配置里如果已有同名的 RawUpdate 组，合并后会出现两个同名组，官方未说明引用哪个，先改名或删掉旧的。这个组只给 raw 域名用，别拿去走日常流量，出口乱跳会触发网站风控。

### 2. UDP 转发

SS/SOCKS5/Trojan 等节点里写：

```yaml
udp: true
```

Hysteria2、TUIC、WireGuard、Snell v3+ 本身支持 UDP，不用写；VMess/VLESS 看 `packet-encoding`。手写节点写在主配置 `proxies:` 列表项下。订阅下发的节点由机场决定，别手改订阅节点，更新订阅会被冲掉；节点本身不支持 UDP 时，写了也不通，换支持 UDP 的节点。Stash 没有等价的全局 UDP 回退开关（官方文档未见），不要指望自动回退。

### 3. 拦截 QUIC

Stash 默认就拦截走代理的 QUIC、直连不拦，效果和 Shadowrocket 的 `all-proxy` 一样，一般不用设置。

只有节点里写了下面这一行时 QUIC 才被放行，放行后走这个节点的 App 可能绕过去广告规则；想恢复拦截就删掉它，删完重连：

```yaml
block-quic: off
```

### 4. TCP Fast Open

Stash 没有通用 TCP 节点的 Fast Open 开关，订阅节点保持默认即可，不要乱加参数。`fast-open: true` 只是 Hysteria2 节点的 QUIC 快速打开，写在主配置 `proxies:` 下的 Hysteria2 节点里：

```yaml
fast-open: true
```

其他协议节点不要加，官方未说明加了是忽略还是报错。

### 5. 防更新覆盖

覆写只保轮询组和规则：更新订阅、换主配置都不会冲掉覆写，但节点参数（`udp: true`、`block-quic: off`、Hysteria2 的 `fast-open`）写在主配置/订阅节点里，更新订阅或换配置照样被冲，需要重新贴回。覆写文件本身也要导出备份，换手机或误删时恢复；同时启用多个覆写时注意顺序，排在上面的规则先匹配，RawUpdate 覆写尽量靠上。

---

## 验证清单

- 改完配置已断开代理重新连接（去广告插件安装/更新后还清了番茄小说缓存再打开）。
- RawUpdate 分组里节点齐全、测速有延迟，节点名与订阅逐字一致。
- 一键更新 raw 规则不再大面积 429/503。
- 更新时看连接记录：请求命中 RawUpdate、出口节点在变，说明轮询真的在分摊。
- UDP 不显示受限：例如 Loon 首页网络卡片没有「UDP 受限」，或用通话/游戏实测、看连接记录 UDP 是否走节点（注意检测时是谁在接管网络，结果反映的是接管方的节点和配置）。
- 走代理的 App（QX 含直连）回落 TCP 后，分流、重写、去广告规则能命中；连接记录里不再有走 QUIC 的连接，说明拦截生效。
- Fast Open 是否真生效看连接记录或延迟变化（QX 看延迟测试的闪电标志），只看开关状态不算。
- 改完配置后导出改后备份（备份含订阅等敏感信息，只存自己 iCloud、不要分享）；重新导入机场默认配置后，按本文把改动贴回。

提示：去广告需开启拦截 QUIC（只拦截走代理的）；QX 没有这个选项，开了就是全局拦截。
