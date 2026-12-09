'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
test('PeerJS uses its supported raw DataConnection serializer',()=>{
 const source=fs.readFileSync(__dirname+'/coop-p2p.js','utf8');
 assert.match(source,/serialization:'raw'/);
 assert.doesNotMatch(source,/serialization:'none'/);
});
test('P2P route diagnostics use the selected ICE candidate pair and classify TURN relay',()=>{
 const source=fs.readFileSync(__dirname+'/coop-p2p.js','utf8');
 assert.match(source,/selectedCandidatePairId/);
 assert.match(source,/localCandidateId/);
 assert.match(source,/remoteCandidateId/);
 assert.match(source,/localType==='relay'\|\|remoteType==='relay'/);
 assert.match(source,/mode:'checking'/);
});
