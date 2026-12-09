'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {WebSocketServer,WebSocket}=require('ws');
const {mountRoster}=require('./rules');
const {room,player,tick,action,snapshot}=require('./coop-room.cjs');
const rooms=new Map();
// Advance by elapsed monotonic time even when the OS delivers a timer late.
const step=1/30;
let last=performance.now(),carry=0;
setInterval(()=>{
 const current=performance.now(),now=Date.now();
 carry=Math.min(.25,carry+(current-last)/1000);last=current;
 const steps=Math.floor(carry/step);carry-=steps*step;
 for(const [key,r] of rooms){
   if(r.players.every(p=>now-p.seen>600000)){rooms.delete(key);continue}
   for(let i=0;i<steps;i++)tick(r,step,now);
 }
},16);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.mp3':'audio/mpeg'};
const publicFiles=new Set(['index.html','style.css','assets/fonts/banner-sans.css','assets/fonts/banner-sans.ttf',...Array.from(fs.readFileSync(path.join(__dirname,'index.html'),'utf8').matchAll(/<script src="([^"?]+)/g),m=>m[1])]);
const server=http.createServer(async(req,res)=>{
 const send=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
 try{
 const route=new URL(req.url,'http://localhost').pathname;
 if(req.method==='POST'&&route==='/room'){
   if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(403,{error:'来源无效'});
   let data='';for await(const chunk of req){data+=chunk;if(data.length>4096)return send(413,{error:'请求太大'})}
   const b=JSON.parse(data);let r=rooms.get(b.code),p;
   if(b.op==='create'){
     if(rooms.size>=128)return send(503,{error:'房间已满'});
     let code;do{code=crypto.randomInt(100000,1000000).toString()}while(rooms.has(code));
     r=room(code);rooms.set(code,r);
   }
   if(!r)return send(404,{error:'房间不存在或已过期'});
   if(b.op==='create'||b.op==='join'){
     if(r.phase!=='lobby'||r.players.length>=2)return send(409,{error:'房间已满或已开战'});
     p=player(b.hero,r.players.length);p.mount=mountRoster.find(m=>m.id===b.mount)?.id||null;r.players.push(p);
     return send(200,{code:r.code,token:p.token,state:snapshot(r,p)});
   }
   p=r.players.find(p=>p.token===b.token);if(!p)return send(403,{error:'重连凭证无效'});
   p.seen=Date.now();p.dx=Number.isFinite(b.dx)?Math.max(-1,Math.min(1,b.dx)):0;p.dy=Number.isFinite(b.dy)?Math.max(-1,Math.min(1,b.dy)):0;
   action(r,p,b.action);return send(200,{state:snapshot(r,p)});
 }
 const file=route==='/'?'index.html':decodeURIComponent(route.slice(1));
 if(req.method!=='GET'||(!publicFiles.has(file)&&!/^assets\/[\w/-]+\.(png|svg)$/.test(file)&&!/^assets\/music\/[\w-]+\.mp3$/.test(file)))return send(404,{error:'未找到'});
 const loc=path.join(__dirname,file);if(!fs.existsSync(loc))return send(404,{error:'未找到'});
 res.writeHead(200,{'Content-Type':mime[path.extname(loc)],'Cache-Control':'no-cache'});fs.createReadStream(loc).pipe(res);
 }catch{if(!res.headersSent)send(400,{error:'请求无效'});else res.end()}
});
const wss=new WebSocketServer({noServer:true,maxPayload:4096,perMessageDeflate:false});
const connections=new Map();
server.on('upgrade',(req,socket,head)=>{
 try{
   if(new URL(req.url,'http://localhost').pathname!=='/coop-ws'||
      (req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)){
     socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');socket.destroy();return;
   }
   wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req));
 }catch{socket.destroy()}
});
function emit(ws,packet){
 if(ws.readyState!==WebSocket.OPEN||ws.bufferedAmount>65536)return false;
 ws.send(JSON.stringify(packet));return true;
}
function push(ws,r,p){
 if(emit(ws,{type:'snapshot',state:snapshot(r,p)}))ws.lastSnapshot=performance.now();
}
function reject(ws,message){
 emit(ws,{type:'error',error:message});ws.close(1008,'invalid session');
}
wss.on('connection',ws=>{
 let r=null,p=null,count=0,windowStart=Date.now();
 const authTimeout=setTimeout(()=>{if(!p)ws.close(1008,'auth required')},5000);
 ws.on('error',()=>ws.terminate());
 ws.on('close',()=>{
   clearTimeout(authTimeout);
   if(p&&connections.get(p.token)===ws){
     connections.delete(p.token);p.dx=p.dy=0;
   }
 });
 ws.on('message',(raw,isBinary)=>{
   if(isBinary){ws.close(1003,'text only');return}
   const now=Date.now();
   if(now-windowStart>=1000){windowStart=now;count=0}
   if(++count>120){ws.close(1008,'rate limit');return}
   let b;try{b=JSON.parse(raw.toString())}catch{ws.close(1007,'invalid JSON');return}
   if(!b||typeof b!=='object'||Array.isArray(b)){ws.close(1007,'invalid message');return}
   if(!p){
     if(b.type!=='auth'){reject(ws,'需要房间凭证');return}
     r=rooms.get(b.code);p=r?.players.find(v=>v.token===b.token);
     if(!p){reject(ws,'房间不存在或重连凭证无效');return}
     clearTimeout(authTimeout);
     const previous=connections.get(p.token);
     connections.set(p.token,ws);
     if(previous&&previous!==ws)previous.close(4001,'session replaced');
     ws.room=r;ws.player=p;p.seen=now;p.dx=p.dy=0;
     push(ws,r,p);return;
   }
   if(connections.get(p.token)!==ws){ws.close(4001,'session replaced');return}
   if(rooms.get(r.code)!==r){reject(ws,'房间已过期');return}
   if(b.type!=='input')return;
   p.seen=now;
   p.dx=Number.isFinite(b.dx)?Math.max(-1,Math.min(1,b.dx)):0;
   p.dy=Number.isFinite(b.dy)?Math.max(-1,Math.min(1,b.dy)):0;
   action(r,p,b.action);
   if(Number.isFinite(b.ping))emit(ws,{type:'pong',ping:b.ping});
 });
});
// 20 Hz in combat, 5 Hz in lobby/refit. Never wait for an input request.
setInterval(()=>{
 const now=performance.now();
 for(const ws of connections.values()){
   const r=ws.room,p=ws.player;
   if(rooms.get(r.code)!==r){reject(ws,'房间已过期');continue}
   if(Date.now()-p.seen>10000){ws.terminate();continue}
   const period=r.phase==='fight'?50:200;
   if(now-(ws.lastSnapshot??0)>=period-2)push(ws,r,p);
 }
},10);
server.listen(Number(process.env.COOP_PORT||8767),'0.0.0.0',()=>console.log('Local co-op listening'));
