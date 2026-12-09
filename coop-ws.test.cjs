'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const net=require('node:net');
const {once}=require('node:events');
const {setTimeout:sleep}=require('node:timers/promises');
const {WebSocket}=require('ws');
async function freePort(){
 const s=net.createServer();s.listen(0,'127.0.0.1');await once(s,'listening');
 const p=s.address().port;await new Promise(resolve=>s.close(resolve));return p;
}
async function waitFor(fn,timeout=5000){
 const until=Date.now()+timeout;
 while(Date.now()<until){const v=fn();if(v)return v;await sleep(15)}
 throw Error('Timed out waiting for expected state');
}
test('WebSocket co-op: auth, server push, movement, RTT, reconnect',async t=>{
 const port=await freePort(),base='http://127.0.0.1:'+port;
 const child=spawn(process.execPath,['coop-server.cjs'],{cwd:__dirname,env:{...process.env,COOP_PORT:String(port)},stdio:['ignore','pipe','pipe']});
 let output='';child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>output+=d);
 const sockets=[];
 t.after(()=>{for(const ws of sockets)ws.terminate();child.kill()});
 await waitFor(()=>output.includes('Local co-op listening'));
 async function api(body){
   const response=await fetch(base+'/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
   assert.equal(response.status,200);return response.json();
 }
 async function open(session){
   const ws=new WebSocket('ws://127.0.0.1:'+port+'/coop-ws',{origin:base});
   sockets.push(ws);const packets=[];
   ws.on('message',d=>packets.push(JSON.parse(d)));
   ws.on('error',()=>{});
   await once(ws,'open');ws.send(JSON.stringify({type:'auth',code:session.code,token:session.token}));
   return {ws,packets,latest:()=>packets.filter(p=>p.type==='snapshot').at(-1)?.state,
     input:(body={})=>ws.send(JSON.stringify({type:'input',dx:0,dy:0,...body}))};
 }
 const a=await api({op:'create',hero:'banner'}),b=await api({op:'join',code:a.code,hero:'banner'});
 const x=await open(a),y=await open(b);
 await waitFor(()=>x.latest()&&y.latest());
 const invalid=await open({code:a.code,token:'invalid'});
 await waitFor(()=>invalid.packets.some(p=>p.type==='error'));
 const n=x.packets.length;await waitFor(()=>x.packets.length>n); // no input needed
 x.input({action:{type:'ready',seq:1,rev:0}});y.input({action:{type:'ready',seq:1,rev:0}});
 await waitFor(()=>x.latest()?.phase==='fight'&&y.latest()?.phase==='fight');
 const before=x.latest().players[0].x;
 x.input({dx:1,ping:123});
 await waitFor(()=>x.packets.some(p=>p.type==='pong'&&p.ping===123));
 await waitFor(()=>y.latest().players[0].x>before+8);
 x.input();const closed=once(x.ws,'close');x.ws.close();await closed;
 const z=await open(a);await waitFor(()=>z.latest()?.phase==='fight');
 assert.equal(z.latest().you,0);
 assert.equal(z.latest().seq,1);
});
