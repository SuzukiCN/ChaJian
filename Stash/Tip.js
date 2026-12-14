// Stash 脚本面板（磁贴）：显示当前出口 IP、运营商与地区
// 用法见仓库 README「四、其他」中的 tiles + script-providers 示例
// 注意：通过 http://ip-api.com 查询（免费接口不支持 HTTPS），出口 IP 会发送给该服务
$httpClient.get('http://ip-api.com/json', function(error, response, data) {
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
  if (!d || d.status !== 'success') {
    $done({ title: 'IP 信息', content: '获取失败', icon: 'network' })
    return
  }
  $done({
    title: '节点信息',
    content: `${d.query}\n${d.isp}\n${d.country} - ${d.city}`,
    icon: 'globe.asia.australia.fill',
    backgroundColor: '#0C9DFA'
  })
})
