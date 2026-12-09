'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const browser=vm.createContext({crypto});
vm.runInContext(fs.readFileSync(__dirname+'/rules.js','utf8')+'\n'+fs.readFileSync(__dirname+'/coop-core.js','utf8'),browser);
for(const [label,core] of [['node',require('./coop-room.cjs')],['browser',browser.AshenCoopCore]]){
 test(label+' shared authority: ready, movement, snapshots, duplicate action',()=>{
   const r=core.room('123456'),a=core.player('banner',0),b=core.player('banner',1);r.players.push(a,b);
   core.action(r,a,{type:'ready',seq:1,rev:0});core.action(r,b,{type:'ready',seq:1,rev:0});
   assert.equal(r.phase,'fight');const before=a.x;a.dx=1;
   for(let i=0;i<30;i++)core.tick(r,1/30,Date.now());
   assert.ok(a.x>before);assert.equal(core.snapshot(r,b).you,1);
   assert.equal(core.snapshot(r,b).players[0].token,undefined);
   core.action(r,a,{type:'leave',seq:1,rev:a.revision});assert.equal(r.phase,'fight');
 });
}

for(const [label,core] of [['node',require('./coop-room.cjs')]]){
 test(label+' combat emits renderable hero attack events',()=>{
   const r=core.room('654321'),p=core.player('banner',0);
   r.players.push(p);r.phase='fight';r.time=20;r.spawn=20;r.eliteArrivals=[];r.wildlifeArrivals=[];
   r.enemies.push({id:9001,skin:0,x:p.x+25,y:p.y,hp:200,max:200,boss:false,elite:false});
   core.tick(r,1/30,Date.now());
   const event=r.effects.find(e=>e.type==='attack');
   assert.ok(event,'attack event should be generated when the commander hits');
   assert.equal(event.attackerType,'hero');assert.equal(event.attackerKey,'p0');
   assert.equal(event.weapon,0);assert.equal(event.targetId,9001);
   assert.ok(Number.isFinite(event.fromX)&&Number.isFinite(event.x));
   assert.ok(core.snapshot(r,p).effects.some(e=>e.id===event.id));
 });
}
test('co-op renderer handles attack poses and weapon-specific effects',()=>{
 const source=fs.readFileSync(__dirname+'/coop-client.js','utf8');
 assert.match(source,/swingUntil/);assert.match(source,/attackUntil/);
 assert.match(source,/scene\.weaponEffect\(\{id:f\.weapon,q:f\.q,hero:f\.attackerType==='hero'/);
});
