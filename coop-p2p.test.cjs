'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
test('PeerJS uses its supported raw DataConnection serializer',()=>{
 const source=fs.readFileSync(__dirname+'/coop-p2p.js','utf8');
 assert.match(source,/serialization:'raw'/);
 assert.doesNotMatch(source,/serialization:'none'/);
});
