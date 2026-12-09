// Public configuration only. Do not put long-lived TURN passwords here.
// Defaults to free PeerJS Cloud signaling and public STUN. For production
// use a nearby PeerServer and short-lived TURN credentials issued by a backend.
globalThis.ASHEN_P2P_OPTIONS={
  config:{iceServers:[
    {urls:'stun:stun.l.google.com:19302'},
    {urls:'stun:stun.cloudflare.com:3478'},
    // PeerJS's own shared TURN relays. These were accidentally omitted in
    // the first custom ICE config, leaving symmetric-NAT peers STUN-only.
    {
      urls:[
        'turn:eu-0.turn.peerjs.com:3478',
        'turn:us-0.turn.peerjs.com:3478'
      ],
      username:'peerjs',
      credential:'peerjsp'
    }
  ]}
  // host:'signal.example.com',port:443,path:'/peerjs',secure:true
};
