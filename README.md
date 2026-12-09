# 烽烟点将 · 无名小卒

风停以后，还有一点余温。

[入口](https://865399007.github.io/ashen-banner/)

## 双人联机（WebSocket）

需要 Node.js 18+。在项目目录执行：

```sh
npm ci
npm start
```

房主打开 `http://localhost:8767`，队友在同一局域网打开 `http://房主局域网IP:8767`，创建/加入六位房间号。允许系统防火墙中的 TCP 8767 入站连接。GitHub Pages 使用下述 P2P 模式，不运行 Node 战斗服务器。公网部署可使用支持 WebSocket Upgrade 的 HTTPS 反向代理（客户端自动使用 WSS），无需修改客户端 URL；不要将其他管理端口暴露到公网。

战斗服务端保留 30Hz 权威逻辑，战斗快照主动推送 20Hz（大厅/整备 5Hz），玩家输入约 30Hz，房间动作沿用序号确认，断线自动重连。仍使用完整 JSON 快照；网络拥堵时跳过发送以限制排队。界面显示应用层 RTT，不等同于最终渲染延迟。

运行联机冒烟测试：`npm test`（自动启动临时端口服务并连接两个真实 WebSocket 客户端）。

## 浏览器房主 P2P（WebRTC）

打开 [游戏网页](https://865399007.github.io/ashen-banner/) → 双人合作 → 创建房间；好友打开同一网址 → 输入六位房间号，或通过邀请链接加入。房主浏览器运行与 Node.js 服务端完全相同的战斗逻辑（30Hz），通过 WebRTC DataChannel 主动发送完整 JSON 快照（战斗 20Hz / 大厅 5Hz），队友只提交移动与操作。房主必须保持游戏标签页在前台；离开或刷新房主网页会丢失本局。房主浏览器每个模拟循环刷新自身心跳，避免共享战斗核心因房主无网络输入包而误判掉线。队友短暂断线在同一页面内尝试重连，超过约30秒提示重新建房。现有 WebSocket 服务仍可通过 npm start 使用。

P2P 默认使用 PeerJS 1.5.5（固定版本 CDN，按需加载）和 PeerJS Cloud 免费信令，仅供测试，无可用性保证。信令传递连接信息，正常战斗数据不经信令服务器。默认同时配置 Google/Cloudflare STUN，以及 PeerJS 官方客户端默认使用的共享 TURN 中继（欧美节点）。TURN 仅在直连失败时由 ICE 自动尝试；共享中继不保证中国大陆网络可达或低延迟。正式发布应换成自己控制的 TURN 服务并使用短期凭证。可修改 p2p-config.js 指向自己的 HTTPS PeerServer，并通过可信后端动态配置短期 TURN 凭证；不要把长期密钥提交到公开仓库。六位房间号只适合熟人测试，不是强访问认证。双方浏览器可能获知彼此网络地址。HTTPS 和 WebRTC 浏览器支持是必要条件。

本地 HTTPS 测试可通过 URL 参数 transport=p2p 显式选择浏览器房主模式。P2P 无需在房主电脑启动 Node 服务或开放入站端口。


### 联机攻击表现

联机权威战斗事件会携带攻击者、目标与武器信息。客户端据此驱动指挥官挥击帧、佣兵短促攻击动作，以及与武器类型对应的命中特效。此层为表现同步，不改变服务器伤害结算。


### P2P / TURN 线路显示

连接建立后，客户端读取 WebRTC 的 RTCPeerConnection.getStats()，检查当前选中的 ICE candidate pair。任一端 candidateType 为 relay 时显示“TURN 中继”；host/srflx/prflx 等非 relay pair 显示“P2P 直连”。线路状态显示在房间状态栏，ICE 尚未选定 candidate pair 时显示“线路检测中”。这是浏览器报告的实际选中路径，不是根据配置猜测。
