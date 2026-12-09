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
