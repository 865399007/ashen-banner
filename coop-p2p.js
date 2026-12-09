// PeerJS is loaded only when the player opens browser-hosted multiplayer.
(function(){
 'use strict';
 const prefix='ashen-banner-p2p-v1-';
 const version=1;
 let loading=null;
 function loadPeer(){
   if(globalThis.Peer)return Promise.resolve(globalThis.Peer);
   if(loading)return loading;
   loading=new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
     const timeout=setTimeout(()=>fail(new Error('信令组件加载超时，请检查网络')),12000);
     function fail(e){clearTimeout(timeout);script.remove();reject(e)}
     script.onload=()=>{clearTimeout(timeout);globalThis.Peer?resolve(globalThis.Peer):fail(new Error('信令组件不可用'))};
     script.onerror=()=>fail(new Error('信令组件加载失败，请检查网络'));
     document.head.append(script);
   }).catch(e=>{loading=null;throw e});
   return loading;
 }
 function peerOpen(Peer,id){
   return new Promise((resolve,reject)=>{
     const options=globalThis.ASHEN_P2P_OPTIONS||{};
     const peer=id?new Peer(id,options):new Peer(options);
     let settled=false;
     const timeout=setTimeout(()=>{settled=true;peer.destroy();reject(new Error('连接信令服务超时'))},12000);
     peer.on('error',e=>{if(settled)return;settled=true;clearTimeout(timeout);peer.destroy();reject(e)});
     peer.on('open',()=>{if(settled)return;settled=true;clearTimeout(timeout);resolve(peer)});
   });
 }
 function code(){return String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)}
 const clamp=n=>Number.isFinite(n)?Math.max(-1,Math.min(1,n)):0;
 function safeSend(conn,packet,critical=false){
   if(!conn?.open)return false;
   if(!critical&&((conn.dataChannel?.bufferedAmount||0)>65536||conn.bufferSize>0))return false;
   try{conn.send(JSON.stringify(packet));return true}catch{return false}
 }
 function parse(raw){
   if(typeof raw!=='string'||raw.length>1000000)return null;
   try{const p=JSON.parse(raw);return p&&typeof p==='object'&&!Array.isArray(p)?p:null}catch{return null}
 }
 // Read the ICE-selected candidate pair from RTCPeerConnection stats.
 // A selected relay candidate means TURN is actually carrying the traffic;
 // host/srflx/prflx pairs are direct peer-to-peer paths.
 function watchRoute(conn,onRoute){
   let stopped=false,busy=false,last='';
   const reportRoute=route=>{
     const key=JSON.stringify(route);
     if(key!==last){last=key;if(typeof onRoute==='function')onRoute(route)}
   };
   reportRoute({mode:'checking'});
   async function inspect(){
     if(stopped||busy)return;busy=true;
     try{
       const pc=conn.peerConnection;
       if(!pc?.getStats)return;
       const stats=await pc.getStats();
       let pair=null;
       for(const item of stats.values()){
         if(item.type==='transport'&&item.selectedCandidatePairId){
           pair=stats.get(item.selectedCandidatePairId);
           if(pair)break;
         }
       }
       if(!pair){
         const pairs=[...stats.values()].filter(item=>item.type==='candidate-pair'&&item.state==='succeeded');
         pair=pairs.find(item=>item.selected)||pairs.find(item=>item.nominated)||
           pairs.sort((a,b)=>((b.bytesSent||0)+(b.bytesReceived||0))-((a.bytesSent||0)+(a.bytesReceived||0)))[0];
       }
       if(!pair?.localCandidateId||!pair?.remoteCandidateId)return;
       const local=stats.get(pair.localCandidateId),remote=stats.get(pair.remoteCandidateId);
       if(!local||!remote)return;
       const localType=local.candidateType||'unknown',remoteType=remote.candidateType||'unknown';
       const mode=localType==='relay'||remoteType==='relay'?'turn':'direct';
       reportRoute({
         mode,localType,remoteType,
         rtt:Number.isFinite(pair.currentRoundTripTime)?Math.round(pair.currentRoundTripTime*1000):null
       });
     }catch{}finally{busy=false}
   }
   const timer=setInterval(inspect,2000);
   conn.on('iceStateChanged',inspect);
   conn.on('open',inspect);
   inspect();
   return ()=>{stopped=true;clearInterval(timer)};
 }
 function copy(v){return JSON.parse(JSON.stringify(v))}
 function validMount(id){return mountRoster.find(m=>m.id===id)?.id||null}
 function apply(core,r,p,b){
   p.seen=Date.now();p.dx=clamp(b.dx);p.dy=clamp(b.dy);
   if(b.action&&typeof b.action.type==='string')core.action(r,p,b.action);
 }
 function host(peer,roomCode,mount,onPacket,onStatus,onRoute){
   const core=globalThis.AshenCoopCore,r=core.room(roomCode),self=core.player('banner',0);
   self.mount=validMount(mount);r.players.push(self);
   let closed=false,guest=null,guestToken=null,guestPlayer=null,last=performance.now(),carry=0,lastPush=0;
   const pendingConnections=new Set();
   function localSnapshot(){return copy(core.snapshot(r,self))}
   function push(){
     if(closed)return;
     // Clone even on the host: the renderer must not mutate authoritative data.
     onPacket({type:'snapshot',state:localSnapshot()});
     if(guestPlayer)safeSend(guest,{type:'snapshot',state:core.snapshot(r,guestPlayer)});
   }
   function accept(conn){
     if(closed||conn.label!=='ashen-coop-v1'||pendingConnections.size>=4){conn.close();return}
     pendingConnections.add(conn);
     let authenticated=false,count=0,windowStart=Date.now(),stopRoute=null;
     const timeout=setTimeout(()=>{if(!authenticated)conn.close()},8000);
     conn.on('open',()=>{stopRoute?.();stopRoute=watchRoute(conn,onRoute)});
     conn.on('error',()=>conn.close());
     conn.on('close',()=>{
       stopRoute?.();clearTimeout(timeout);pendingConnections.delete(conn);
       if(guest===conn){guest=null;if(guestPlayer){guestPlayer.dx=guestPlayer.dy=0;guestPlayer.seen=Date.now()-3000}}
     });
     conn.on('data',raw=>{
       const now=Date.now();
       if(now-windowStart>=1000){count=0;windowStart=now}
       if(++count>120||typeof raw!=='string'||raw.length>4096){conn.close();return}
       const b=parse(raw);if(!b)return;
       if(!authenticated){
         if(b.type!=='hello'||b.version!==version||typeof b.token!=='string'||!/^[a-f0-9-]{36}$/i.test(b.token)){conn.close();return}
         if((guestToken&&guestToken!==b.token)||(!guestToken&&r.phase!=='lobby')){
           safeSend(conn,{type:'error',error:'房间已满或已开战'},true);setTimeout(()=>conn.close(),250);return
         }
         if(!guestPlayer){
           guestToken=b.token;guestPlayer=core.player('banner',1);
           guestPlayer.mount=validMount(b.mount);r.players.push(guestPlayer);
         }
         const old=guest;guest=conn;if(old&&old!==conn)old.close();
         authenticated=true;clearTimeout(timeout);pendingConnections.delete(conn);
         guestPlayer.seen=now;guestPlayer.dx=guestPlayer.dy=0;
         safeSend(conn,{type:'snapshot',state:core.snapshot(r,guestPlayer)},true);
         return;
       }
       if(conn!==guest||b.type!=='input')return;
       apply(core,r,guestPlayer,b);
       if(Number.isFinite(b.ping))safeSend(conn,{type:'pong',ping:b.ping});
     });
   }
   peer.on('connection',accept);
   peer.on('disconnected',()=>{if(!closed)try{peer.reconnect()}catch{}});
   peer.on('error',e=>{if(!closed)onStatus('信令异常：'+(e.type||e.message))});
   const timer=setInterval(()=>{
     const now=performance.now(),wall=Date.now();
     if(document.hidden){last=now;carry=0;return}
     // Stop stale inputs promptly; keep the existing 2.5s disconnect pause.
     // The host is local and has no network input packet to refresh its heartbeat.
     // Refresh it every simulation loop or tick() pauses the whole room after 2.5s.
     self.seen=wall;
     for(const p of r.players)if(p!==self&&wall-p.seen>400)p.dx=p.dy=0;
     carry=Math.min(.25,carry+(now-last)/1000);last=now;
     const step=1/30;
     while(carry>=step){core.tick(r,step,wall);carry-=step}
     if(now-lastPush>=(r.phase==='fight'?50:200)-2){lastPush=now;push()}
   },10);
   return {
     initial:localSnapshot(),
     send(b){if(closed)return;apply(core,r,self,b);if(Number.isFinite(b.ping))onPacket({type:'pong',ping:b.ping})},
     close(leave=false){
       if(closed)return;closed=true;clearInterval(timer);
       if(leave&&guestPlayer){r.phase='closed';safeSend(guest,{type:'snapshot',state:core.snapshot(r,guestPlayer)},true)}
       setTimeout(()=>{for(const c of pendingConnections)c.close();peer.destroy()},leave?250:0);
     }
   };
 }
 async function guest(peer,roomCode,mount,onPacket,onStatus,onRoute){
   const token=crypto.randomUUID();
   let conn=null,closed=false,first=true,retryTimer=0,deadline=0,initialResolve,initialReject,lastMessage=0,stopRoute=null;
   const initial=new Promise((resolve,reject)=>{initialResolve=resolve;initialReject=reject});
   const initialTimeout=setTimeout(()=>{if(first){initialReject(new Error('20秒内未收到房主的 P2P 确认。请确认房主已创建房间并保持页面打开；若房主在线，可能是 NAT 穿透失败，需要配置 TURN 中继。'));close()}},20000);
   function close(leave=false){
     if(closed)return;closed=true;clearTimeout(retryTimer);clearTimeout(initialTimeout);clearInterval(watchdog);stopRoute?.();
     setTimeout(()=>peer.destroy(),leave?250:0);
   }
   function reconnect(){
     if(closed||retryTimer)return;
     if(!first&&!deadline)deadline=Date.now()+30000;
     if(deadline&&Date.now()>deadline){onPacket({type:'error',error:'房主连接已中断，请重新创建房间'});close();return}
     onStatus(first?'正在建立 P2P 连接…':'P2P 中断 · 正在重连');
     retryTimer=setTimeout(()=>{retryTimer=0;connect()},1000);
   }
   function connect(){
     if(closed)return;
     if(!peer.open){try{if(peer.disconnected)peer.reconnect()}catch{}reconnect();return}
     const old=conn;conn=null;if(old)old.close();
     let c;
     try{c=peer.connect(prefix+roomCode,{label:'ashen-coop-v1',serialization:'raw',reliable:true})}
     catch{reconnect();return}
     conn=c;lastMessage=Date.now();
     const current=()=>!closed&&conn===c;
     c.on('open',()=>{if(current()){stopRoute?.();stopRoute=watchRoute(c,onRoute);safeSend(c,{type:'hello',version,token,mount},true)}});
     c.on('data',raw=>{
       if(!current())return;const p=parse(raw);if(!p)return;lastMessage=Date.now();
       if(p.type==='error'){
         if(first)initialReject(new Error(p.error));else onPacket(p);
         close();return;
       }
       if(p.type==='snapshot'&&p.state?.players?.[1]){
         deadline=0;
         if(first){first=false;clearTimeout(initialTimeout);initialResolve(p.state);return}
       }
       if(!first)onPacket(p);
     });
     c.on('close',()=>{if(current()){stopRoute?.();stopRoute=null;reconnect()}});
     c.on('error',()=>{if(current())reconnect()});
   }
   peer.on('disconnected',()=>{if(!closed)try{peer.reconnect()}catch{}});
   peer.on('error',e=>{
     if(closed)return;
     if(e.type==='peer-unavailable'&&first){initialReject(new Error('找不到该房间：请确认房主已先创建房间，且房间号正确。'));close()}
     else if(!conn?.open)reconnect();
   });
   const watchdog=setInterval(()=>{
     if(closed||first)return;
     if(deadline&&Date.now()>deadline){onPacket({type:'error',error:'房主连接已中断，请重新创建房间'});close();return}
     if(Date.now()-lastMessage>(conn?.open?5000:12000))reconnect();
   },1000);
   connect();
   const state=await initial;
   return {initial:state,send:b=>safeSend(conn,b, b.action?.type==='leave'),close};
 }
 globalThis.AshenP2P={
   async start(op,roomCode,mount,onPacket,onStatus,onRoute){
     if(!globalThis.RTCPeerConnection||!globalThis.crypto?.randomUUID)throw Error('P2P 需要 HTTPS 安全环境及支持 WebRTC 的浏览器');
     onStatus('正在连接信令服务…');
     const Peer=await loadPeer();
     if(op==='create'){
       for(let i=0;i<4;i++){
         const id=code();
         try{return host(await peerOpen(Peer,prefix+id),id,mount,onPacket,onStatus,onRoute)}
         catch(e){if(e.type!=='unavailable-id')throw e}
       }
       throw Error('房间号冲突，请重试');
     }
     if(!/^\d{6}$/.test(roomCode))throw Error('请输入六位房间号');
     return guest(await peerOpen(Peer),roomCode,mount,onPacket,onStatus,onRoute);
   }
 };
})();
