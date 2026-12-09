// Public configuration only. Do not put long-lived TURN passwords here.
// Defaults to free PeerJS Cloud signaling and public STUN. For production
// use a nearby PeerServer and short-lived TURN credentials issued by a backend.
globalThis.ASHEN_P2P_OPTIONS={
  config:{iceServers:[
    {urls:'stun:stun.l.google.com:19302'},
    {urls:'stun:stun.cloudflare.com:3478'}
  ]}
  // host:'signal.example.com',port:443,path:'/peerjs',secure:true
};
