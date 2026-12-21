// 作者：Suzuki
// Stash 脚本面板（磁贴）：显示当前出口 IP、运营商与地区（2026-12-21）
// 用法见仓库 README「四、其他」；也可直接导入同目录 Tip.stoverride 一键安装
// 查询接口 https://ipwho.is（HTTPS 加密传输，免费 1000 次/天/出口IP）；出口 IP 仍会发送给该服务
$httpClient.get('https://ipwho.is/?lang=zh-CN', function(error, response, data) {
  if (error) {
    $done({ title: 'IP 信息', content: '获取失败', icon: 'network' })
    return
  }
  let d
  try {
    d = JSON.parse(data)
  } catch (e) {
    $done({ title: 'IP 信息', content: '获取失败', icon: 'network' })
    return
  }
  if (!d || d.success !== true) {
    $done({ title: 'IP 信息', content: '获取失败', icon: 'network' })
    return
  }
  const flag = (d.flag && d.flag.emoji) ? d.flag.emoji + ' ' : ''
  const isp = (d.connection && d.connection.isp) ? d.connection.isp : ''
  $done({
    title: '节点信息',
    content: `${d.ip}\n${isp}\n${flag}${d.country} - ${d.city}`,
    icon: 'globe.asia.australia.fill',
    backgroundColor: '#0C9DFA',
    url: 'https://ipwho.is/'
  })
})
