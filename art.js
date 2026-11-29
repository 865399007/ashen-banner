const TAU = Math.PI * 2;

function paintTexture(scene, key, width, height, paint) {
  const texture = scene.textures.createCanvas(key, width, height);
  const c = texture.context;
  const polygon = (points, color) => {
    c.beginPath();
    points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    c.closePath(); c.fillStyle = color; c.fill();
  };
  paint(c, polygon);
  texture.refresh();
}

function oval(c,x,y,rx,ry,color,rotation=0){
  c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,TAU);c.fillStyle=color;c.fill();
}
function solid(c,x,y,rings,colors){
  const radius=Math.max(...rings.map(([r])=>r));
  const shade=c.createLinearGradient(x-radius,y,x+radius,y);
  colors.forEach((color,i)=>shade.addColorStop(i/(colors.length-1),color));
  const first=rings[0],last=rings[rings.length-1];
  c.beginPath();c.moveTo(x-first[0],y-first[1]);
  c.ellipse(x,y-first[1],first[0],first[0]*.48,0,Math.PI,0,true);
  for(const [r,h] of rings)c.lineTo(x+r,y-h);
  c.ellipse(x,y-last[1],last[0],last[0]*.48,0,0,Math.PI,true);
  for(const [r,h] of rings.slice().reverse())c.lineTo(x-r,y-h);
  c.closePath();c.fillStyle=shade;c.fill();
  oval(c,x,y-last[1],last[0],last[0]*.48,shade);
}
function shadow(c,x,y,size){
  c.save();c.translate(x-size*.58,y+size*.18);c.rotate(-.28);c.scale(1,.31);
  const r=size*1.65,g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,'#40392ab0');g.addColorStop(.65,'#413a2a65');g.addColorStop(1,'#413a2a00');
  oval(c,0,0,r,r,g);c.restore();
}
function tree(c,x,y,s){
  shadow(c,x,y,s);
  solid(c,x,y,[[s*.21,0],[s*.13,s*1.6]],['#493d2e','#907456']);
  const drawCluster=(cx,cy,r)=>{
    const g=c.createRadialGradient(cx+r*.33,cy-r*.45,0,cx,cy,r);
    g.addColorStop(0,'#99a465');g.addColorStop(.42,'#76864e');g.addColorStop(.82,'#52663f');g.addColorStop(1,'#40563a');
    oval(c,cx,cy,r,r*.89,g);
  };
  for(let i=0;i<12;i++){
    const a=i*2.39996,r=s*(.43+.14*Math.cos(i*7+x));
    drawCluster(x+Math.cos(a)*s*.66,y-s*1.4+Math.sin(a)*s*.85,r);
  }
  for(let i=0;i<48;i++){
    const a=i*2.39996,r=s*Math.sqrt(i/48);
    oval(c,x+r*Math.cos(a),y-s*1.45+r*Math.sin(a),s*.09,s*.035,i%3?'#c1c58070':'#364d3d66',-.6);
  }
}
function keep(c,p,x,y,s) {
  c.save();c.translate(x,y);c.scale(s,s);
  const stone=['#61564a','#827968','#aaa28a','#c4b99d'];
  const roof=['#782f28','#973a2d','#b74732','#ce573b'];
  shadow(c,0,0,89);
  function turret(a,b,r,h) {
    solid(c,a,b,[[r*1.13,0],[r*1.13,8],[r,13],[r,h-8],[r*1.12,h-5],[r*1.12,h]],stone);
    c.save();c.lineWidth=.52;c.strokeStyle='#463d384e';
    for(let row=0;row<(h-14)/5;row++){
      const yy=b-h+10+row*5;
      c.beginPath();c.moveTo(a-r,yy);c.quadraticCurveTo(a,yy+r*.55,a+r,yy);c.stroke();
      for(let k=1;k<7;k++){
        const u=(k-.5*(row%2))/7,xx=a-r*Math.cos(u*Math.PI),joint=yy+2*r*.55*u*(1-u);
        c.beginPath();c.moveTo(xx,joint);c.lineTo(xx+.35,joint+4);c.stroke();
      }
    }
    c.restore();
    p([[a-3,b-h+12],[a+2,b-h+13],[a+2,b-h+24],[a-3,b-h+23]],'#38382f');
    solid(c,a,b,[[r*1.24,h],[r*1.26,h+3],[r*.08,h+r*1.35]],roof);
    for(let j=1;j<7;j++){
      const t=j/7,w=r*1.21*t,yy=b-h-r*1.35*(1-t);
      c.beginPath();c.moveTo(a-w,yy);c.quadraticCurveTo(a,yy+w*.55,a+w,yy);
      c.strokeStyle='#642d2c85';c.lineWidth=.8;c.stroke();
      for(let tile=-2;tile<=2;tile++){
        const xx=a+w*(tile+(j%2)*.3)/3;
        c.beginPath();c.moveTo(xx,yy+w*.19);c.lineTo(xx+(xx-a)*.1,yy+w*.19+2);
        c.stroke();
      }
    }
    const top=b-h-r*1.35;
    p([[a-1,top],[a+1,top],[a+1,top-20],[a-1,top-20]],'#514335');
    p([[a+1,top-20],[a+26,top-17],[a+15,top-14],[a+1,top-12]],'#a2392a');
  }
  turret(-43,-18,19,63);turret(43,-18,19,60);
  solid(c,0,0,[[56,0],[55,45],[59,48],[59,53]],stone);
  turret(0,-5,31,91);turret(-43,14,18,45);turret(44,14,18,43);
  p([[-9,25],[9,25],[9,10],[4,5],[-4,5],[-9,10]],'#423d32');
  c.restore();
}
function farm(c,p,x,y,s,rand,mill) {
  c.save();c.translate(x,y);c.scale(s,s);
  const field=(a,b,w,h)=>{
    c.fillStyle='#776b48';c.fillRect(a-2,b+2,w+3,h+2);
    c.fillStyle='#cead68';c.fillRect(a,b,w,h);
    for(let row=2;row<h;row+=4){
      c.fillStyle=row%3?'#b5965c':'#e3c178';c.fillRect(a,b+row,w,1);
      for(let col=2;col<w;col+=3){
        const xx=a+col+rand()*2,yy=b+row+rand()*2;
        p([[xx,yy],[xx-.7,yy-2-rand()*2],[xx+1,yy-1]],rand()<.34?'#81683f':'#edd194');
      }
    }
  };
  field(-57,-24,34,28);field(-20,-24,40,28);field(23,-24,32,28);
  field(-57,8,34,30);field(-20,8,40,30);field(23,8,32,30);
  if(mill){
    shadow(c,0,12,18);
    solid(c,0,14,[[14,0],[13,8],[10,37]],['#a88868','#c8ac83','#ecd4a1']);
    solid(c,0,14,[[14,33],[14,35],[3,45]],['#65505b','#806371','#947585']);
    p([[-2,16],[4,15],[4,7],[-2,8]],'#533e35');
    c.save();c.translate(-6,-15);c.rotate(-.48);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);p([[0,0],[1,-28],[-.8,-28],[-1,0]],'#69503b');
      p([[0,-10],[6,-12],[5,-27],[0,-26]],'#d9c49c');
      for(let j=12;j<27;j+=4)p([[0,-j],[5,-j-1],[5,-j],[0,1-j]],'#977d59');
    }c.restore();
  }else{
    p([[-12,9],[8,10],[15,5],[15,-6],[-12,-5]],'#e0bf92');
    p([[-15,-5],[-8,-15],[11,-15],[17,-6],[7,-4]],'#775965');
    c.fillStyle='#644638';c.fillRect(-4,2,4,7);
  }
  c.restore();
}
function meadow(c,p,cover) {
  let seed=6352;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const lawn=c.createLinearGradient(0,0,800,600);
  lawn.addColorStop(0,'#969363');lawn.addColorStop(.6,'#aaa16b');lawn.addColorStop(1,'#918e64');
  c.fillStyle=lawn;c.fillRect(0,0,960,600);
  const road=[[0,440],[150,402],[277,417],[425,362],[560,344],[712,258],[960,227]];
  for(const [offset,width,col] of [[0,34,'#b39775'],[-9,5,'#aa896c'],[9,5,'#aa896c']]){
    c.beginPath();road.forEach(([x,y],i)=>i?c.lineTo(x,y+offset):c.moveTo(x,y+offset));c.lineWidth=width;c.lineJoin='round';c.strokeStyle=col;c.stroke();
  }
  for(let i=0;i<240;i++){const x=rand()*960,y=rand()*600,h=1+rand()*3;
    p([[x,y],[x-1,y-h],[x+2,y-1],[x+4,y-h*.6],[x+3,y+1]],'#737f443e')}
  for(let i=0;i<240;i++){
    const x=rand()*960,y=rand()*600;
    for(let j=0;j<10;j++){
      const xx=x+(rand()-.5)*24,yy=y+(rand()-.5)*10,h=1+rand()*4;
      c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+.3,yy-h*.6,xx+1.6,yy-h);
      c.strokeStyle=j%3?'#74804b50':'#d3c68555';c.lineWidth=.75;c.stroke();
      if(i%21===0&&j%3===0)oval(c,xx+1.5,yy-h,1.3,.85,'#eadead');
    }
  }
  const props=[];
  for(const [cx,cy,n] of [[54,75,6],[355,35,4],[914,90,8],[42,550,6],[800,550,7],[900,400,4],[218,156,3]]){
    for(let j=0;j<n;j++){let x=cx+(rand()-.5)*115,y=cy+(rand()-.5)*65,s=4+rand()*9;
      props.push({y,draw:()=>tree(c,x,y,s)})}
  }
  for(let i=0;i<42;i++){let x=rand()*960,y=rand()*600,r=2+rand()*5;props.push({y,draw:()=>solid(c,x,y,[[r,0],[r*.8,r*.65],[r*.32,r]],['#716f56','#8d8970','#bbb496'],6)})}
  props.push({y:128,draw:()=>farm(c,p,121,121,1.14,rand,true)},{y:495,draw:()=>farm(c,p,884,489,.9,rand,false)});
  if(cover)props.push({y:331,draw:()=>keep(c,p,680,331,1.87)});
  props.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
  if(cover){const fade=c.createLinearGradient(0,560,505,130);fade.addColorStop(0,'#263224e8');fade.addColorStop(.8,'#24302242');fade.addColorStop(1,'#24302200');c.fillStyle=fade;c.fillRect(0,0,960,600)}
}
const WALK_FRAMES=12;
// Support foot rolls from heel to toe before the shorter return arc.
const commanderSteps=[
  [17,0,-.16],[12,0,-.05],[7,0,0],[2,0,0],
  [-4,0,0],[-10,0,.10],[-15,0,.20],[-17,2.5,.24],
  [-11,6,.17],[-1,8,.05],[10,6,-.07],[16,2.5,-.13]
];
const COMMANDER_STRIDE_DISTANCE=40;
const commanderSwingAngles=[-.8,-.52,.15,.98,1.38,1.08,.7];
const COMMANDER_CLOTH_FRAMES=12;
const COMMANDER_BATTLE_SCALE=.34;
// Enemy infantry have shorter source sprites than the commander.
const ELITE_BATTLE_SCALE=.46,BOSS_BATTLE_SCALE=.49;
const commanderForms=[
  {name:'布衣民兵'}, {name:'铜札战甲'}, {name:'银钢明铠'}, {name:'玄甲虎卫'}, {name:'金钢统帅'}
];
function commanderForm(level){return Math.min(4,Math.floor(level/5))}
function commanderIdleTexture(ms,base='man6'){
  return base+'cloth'+(Math.floor(ms/100)%COMMANDER_CLOTH_FRAMES);
}
const bannerUniforms=[
  {cape:'#515264',lining:'#383948',metal:'#a64e39',shade:'#73392d',light:'#bc6046',trim:'#e5c89a'},
  {cape:'#a24b36',lining:'#672e2b',metal:'#b9894c',shade:'#755231',light:'#edc987',trim:'#e9b762'},
  {cape:'#365c78',lining:'#273e53',metal:'#97b1bd',shade:'#506d7d',light:'#e4edf0',trim:'#d9c395'},
  {cape:'#773836',lining:'#4c292f',metal:'#414b54',shade:'#242e37',light:'#77828a',trim:'#dfae5e'},
  {cape:'#703d39',lining:'#402d2d',metal:'#777153',shade:'#41483f',light:'#b0a178',trim:'#ceb177'}
];
function bannerCommander(c,phase,swing=null,clothPhase=phase,rank=0,walking=false,raise=0,mounted=false){
  const u=bannerUniforms[rank],step=Math.sin(phase),wind=Math.sin(clothPhase-.55);
  const torsoX=step*(rank===4?.8:1.3),torsoY=walking?.95*Math.sin(2*phase+.25):-(rank===4?2:3.4)*step*step;
  const clothAmplitude=walking?.7:.17;
  const plumeSwing=walking?Math.sin(phase-1.05):0;
  c.save();c.scale(.21875,.21875);c.lineJoin='round';c.lineCap='round';
  function fill(path,color){c.fillStyle=color;c.fill(new Path2D(path))}
  function line(path,color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))}
  function glaze(top,bottom,y1,y2){
    const g=c.createLinearGradient(0,y1,0,y2);g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
  }
  const gold=glaze('#ffe198','#b77d3d',105,140);
  const helmGold=glaze('#f8d886','#a97636',49,77);
  const skin=glaze('#ffe1b4','#e4af7a',70,152);
  const metal=glaze(u.light,u.metal,94,152);
  const leather='#654431',hair='#3e302e';
  if(!mounted)shadow(c,128,219,32);

  // Pin the collar to the shoulders. The same bend carries through the folds and lining.
  function capePoint(x,y){
    const depth=Math.max(0,(y-110)/92);
    const wave=clothPhase-.45-1.2*depth;
    const sway=12*clothAmplitude*depth*Math.sin(wave);
    const lift=3*clothAmplitude*depth*depth*Math.cos(wave);
    return `${x+sway} ${y+lift}`;
  }
  c.save();c.translate(torsoX,torsoY);
  if(!rank){
    // A short field mantle leaves the belt and footwork visible.
    fill(`M103 96 Q85 99 79 124 L${capePoint(66,157)} L${capePoint(83,151)} L${capePoint(89,158)} L108 126 L147 117 L146 98Z`,'#525a53');
    line(`M93 107 Q82 130 ${capePoint(73,151)}`,'#808778',3);
  }else{
  fill(`M107 96 Q117 91 147 98 Q${capePoint(152,122)} ${capePoint(155,146)}
    L${capePoint(163,194)} Q${capePoint(146,189)} ${capePoint(132,195)}
    Q${capePoint(111,204)} ${capePoint(91,198)} Q${capePoint(76,191)} ${capePoint(52,201)}
    Q${capePoint(73,167)} ${capePoint(79,134)} Q85 107 107 96Z`,glaze(u.cape,u.lining,99,204));
  fill(`M106 99 Q${capePoint(96,142)} ${capePoint(76,194)} L${capePoint(55,200)}
    Q${capePoint(73,162)} ${capePoint(80,129)} Q87 107 106 99Z`,u.cape);
  fill(`M141 101 Q${capePoint(146,149)} ${capePoint(157,192)} L${capePoint(147,191)}
    Q${capePoint(137,149)} ${capePoint(133,112)}Z`,u.lining);
  }
  c.restore();

  for(const [x,side] of [[rank===4?151:145,1],[rank===4?100:105,-1]]){
    const stride=walking&&!mounted?commanderSteps[(Math.round(phase*WALK_FRAMES/TAU)+(side>0?0:6))%WALK_FRAMES]:null;
    c.save();c.translate(stride?125+side*11:x+step*side*6,stride?0:side*step*3);
    if(mounted){c.translate(0,174);c.rotate(-.48*side);c.scale(1,.72);c.translate(0,-174)}
    if(stride){
      const [travel,lift,pitch]=stride,pivot=pitch>0?14:-9;
      // Solve from the boot cuff so the greave stays attached as the sole rolls.
      const ankle=travel+pivot*(1-Math.cos(pitch))+13*Math.sin(pitch);
      const ankleY=218-lift-pivot*Math.sin(pitch)-13*Math.cos(pitch);
      const hipY=171+torsoY,dx=ankle-torsoX,dy=ankleY-hipY,d=Math.hypot(dx,dy);
      const bend=Math.sqrt(Math.max(0,19*19-d*d/4));
      const knee=torsoX+dx/2+bend*dy/d,kneeY=hipY+dy/2-bend*dx/d;
      fill(`M${torsoX-9} ${hipY} L${torsoX+9} ${hipY} L${knee+8} ${kneeY} Q${knee+5} ${kneeY+6} ${knee-8} ${kneeY+3}Z`,'#514237');
      c.save();c.translate(ankle,ankleY);c.rotate(Math.atan2(knee-ankle,ankleY-kneeY));
      c.translate(0,-205);
    }else fill('M-9 172 L10 173 L9 197 L7 207 L-8 207 L-12 189Z','#514237');
    fill('M-9 188 L9 186 L7 205 L-7 205Z',rank?u.metal:'#b19a79');
    line('M-7 193 L7 197 M-7 200 L7 195',rank?u.shade:'#806b54',1.6);
    if(rank)fill('M-9 190 L10 187 L10 192 L-9 195Z',u.trim);
    if(stride){
      c.restore();
      const [ankle,lift,pitch]=stride;
      const pivot=pitch>0?14:-9;
      c.translate(ankle+pivot,218-lift);c.rotate(pitch);c.translate(-pivot,-218);
    }
    fill('M-8 202 Q0 199 8 201 L10 210 Q17 212 17 217 Q5 220 -12 218 Q-13 211 -8 202Z',rank===2||rank===3?'#303840':'#503c32');
    fill('M-12 215 Q2 217 16 214 L17 218 Q5 221 -12 219Z','#322a26');
    c.restore();
  }

  // Shift weight over the planted foot without pitching the spine.
  c.translate(torsoX,torsoY);
  const hem=walking?Math.sin(phase-.55)*(rank?.65:1):0;
  const leftLift=Math.max(0,hem)*5,rightLift=Math.max(0,-hem)*5;
  fill(`M99 135 L147 135 L${158+3*hem} ${182-rightLift} Q146 ${187-rightLift} 134 186 L130 176 L127 187 L${86+4*hem} ${186-leftLift} Q90 165 99 135Z`,glaze(rank?u.metal:'#797548',rank?u.shade:'#504e35',142,188));
  if(rank){
    const skirt=rank===4?'#494c46':u.shade;
    for(const [x,dir] of [[94,1],[139,-1]]){
      c.save();c.translate(x,148);c.rotate(-hem*.075);c.transform(1,0,-dir*.15,1,0,0);
      fill('M0 0 L14 0 L15 30 L-2 33Z',u.trim);
      fill('M2 2 L12 1 L13 27 L1 29Z',skirt);
      line('M4 7 L12 6 M3 13 L12 12',u.metal,1.8);c.restore();
    }
    fill('M112 145 L137 144 L139 180 L126 190 L111 181Z',u.trim);
    fill('M115 147 L134 146 L136 179 L126 186 L114 179Z',rank===2?'#507389':rank===4?'#a44e39':u.shade);
    fill('M115 165 L126 174 L136 162 L135 169 L126 180 L115 171Z',rank===2?'#f0f2ed':u.trim);
  }else{
    line(`M102 150 L${97+2*hem} ${175-leftLift*.6} M141 149 L${145+2*hem} ${175-rightLift*.6}`,'#484833',2);
  }

  // The free arm swings from the shoulder and settles beside the belt.
  c.save();c.translate(151,111);c.rotate(step*.14);c.translate(-151,-111);
  fill('M146 104 Q157 102 162 116 L166 137 L154 140 L148 123Z',rank?u.shade:'#696744');
  fill('M154 134 L166 132 L167 148 L156 150Z',rank?metal:'#ddbf95');
  line('M155 146 L166 144',rank?u.trim:leather,3);
  fill('M156 149 L166 147 Q170 151 168 156 L166 161 Q163 164 159 161 L156 157 Q153 156 153 153Z',skin);
  line('M164 154 L163 159','#b98059',1.4);
  c.restore();

  // Chest, gorget and belt sit under the weapon arm, keeping the blade in front.
  fill('M97 101 Q105 94 121 97 L144 94 Q155 98 158 118 L152 144 Q124 150 90 144 L91 118Z',rank?u.shade:glaze('#95905f','#676642',101,147));
  if(!rank){
    fill('M142 99 L150 104 L110 145 L99 144Z','#624633');
    line('M145 104 L105 143','#b39970',2);
    fill('M125 117 L132 109 L139 114 L132 122Z','#d2b282');
    line('M99 104 L124 124','#753c30',1.6);
  }else{
    const faceMetal=rank===4?'#777761':u.light;
    const midMetal=rank===4?'#494e48':u.metal;
    fill('M102 105 Q109 101 118 105 L130 112 L126 125 L116 129 L101 122 L97 115Z',glaze(faceMetal,midMetal,105,126));
    fill('M133 113 L147 101 Q154 100 155 111 L152 121 L137 127 L130 123Z',glaze(faceMetal,midMetal,102,129));
    fill('M98 124 L115 131 L127 127 L137 131 L151 123 L149 136 L130 144 L119 140 L103 139Z',glaze(faceMetal,midMetal,126,145));
    fill('M102 122 L115 126 L124 123 L122 126 L116 129Z M136 126 L151 119 L149 123 L137 129Z',u.shade);
    fill('M101 114 L107 106 L118 107 L125 112 L113 110Z M134 114 L145 104 L150 104 L144 108Z',rank===4?'#ad9b70':u.light);
    fill('M104 126 L113 132 L123 130 L118 138 L109 136Z',midMetal);
    line('M106 139 L118 141 L126 140 M136 139 L148 135',u.shade,1.4);
    line('M108 101 Q119 105 129 111 L148 99',u.trim,2.8);
    fill('M124 108 L132 101 L139 109 L135 118 L130 122 L123 115Z',gold);
    fill('M127 109 L132 105 L135 110 L131 116Z',rank===3?'#63859a':'#fff0bb');
  }
  fill('M91 140 Q121 145 153 138 L154 146 Q120 152 90 148Z',leather);
  if(!rank){
    fill('M121 142 L134 141 L135 146 L122 148Z','#b58953');
    fill('M124 143 L132 142 L132 145 L125 146Z','#806041');
  }else{
    fill('M119 143 L129 137 L139 142 L137 150 L129 155 L120 150Z',gold);
    fill('M124 144 L129 140 L134 144 L129 150Z',rank===4?'#ecd280':u.metal);
  }

  // Resting blade drops toward the forward boot. Hand, guard and blade share the wrist.
  c.save();c.translate(94,111);c.rotate(raise*1.45+(swing===null?step*.09:swing-1.22));
  fill('M-8 -3 Q2 -8 9 0 L6 13 L-1 25 L-16 22Z',rank?u.shade:'#757449');
  fill('M-13 15 Q-8 13 2 20 L-3 36 L-17 38 L-20 33Z',glaze('#fae5bf','#cfb48b',14,40));
  if(rank){
    fill('M-17 22 Q-11 18 -1 23 L-4 37 L-19 36Z',glaze(rank===4?'#767564':u.light,rank===4?'#494d46':u.metal,20,39));
  }
  fill('M-20 33 Q-13 31 -3 36 L-4 42 L-20 39Z',rank===4?gold:rank?u.shade:'#91402c');
  c.save();c.translate(-13,41);c.rotate(.77-3.69*raise);
  line('M-4 0 L14 0','#825830',4.8);
  fill('M10 -3 L84 -4 L102 0 L87 5 L10 4Z','#7f9099');
  fill('M10 -3 L84 -4 L102 0 L14 .6Z',glaze('#f8fcf9','#cfdae0',-4,2));
  fill('M14 .6 L102 0 L87 5 L16 3Z','#aab9c2');
  line('M12 -10 Q16 -3 11 5 L10 12','#af7936',4.5);
  line('M12 -10 Q15 -3 11 4 L10 10','#f8ce70',2.8);
  oval(c,12,-10,2.8,3,'#efc165');oval(c,10,12,2.8,3,'#d9a14c');
  c.restore();
  fill('M-20 38 Q-16 35 -11 37 L-7 39 Q-5 41 -7 45 L-10 48 Q-13 49 -16 46 Q-20 47 -22 43Z',skin);
  line('M-17 44 L-17 41 M-14 46 L-13 42','#c28f67',1);c.restore();

  if(!rank){
    fill('M88 107 Q94 94 111 91 Q126 98 143 92 Q150 94 155 108 Q143 118 130 117 Q108 113 100 110 L84 118Z',glaze('#7d8374','#505a52',95,118));
    line('M97 102 Q116 110 132 111 L148 104','#acaf98',2.3);
  }else{
    for(const far of [true,false]){
      c.save();
      if(far){c.translate(205,19);c.scale(-.50,.80)}
      fill('M78 113 Q82 99 94 94 Q109 91 119 103 L118 110 Q107 119 98 120 L76 124Z',u.shade);
      fill('M81 110 Q87 99 96 97 Q105 95 115 104 L111 110 L100 114Z',glaze(rank===4?'#89836a':u.light,rank===4?'#4d524b':u.metal,96,116));
      fill('M77 113 Q91 118 100 116 L116 106 L117 111 L102 121 Q89 123 75 118Z',gold);
      line('M82 110 Q88 100 97 99 L108 101',rank===4?'#c0ae80':u.light,1.5);
      line('M103 120 L114 113',u.shade,1.2);
      line('M78 123 Q89 126 99 123',u.metal,2);
      c.restore();
    }
  }

  if(rank===4){
      fill('M87 110 Q91 98 103 97 L115 103 L113 113 L99 119 L78 122Z',glaze('#a5946b','#53574b',97,121));
      line('M81 118 L99 115 L112 109',u.trim,2);
  }
  if(walking){
    // Let the head settle after each footfall while keeping the eye line level.
    c.translate(0,-torsoY*.65+.20*Math.sin(2*phase-.6));
  }
  if(!rank){
    fill('M109 68 Q111 53 131 53 Q151 53 155 69 L154 84 Q153 91 147 95 C143 98 139 101 134 101 C128 101 121 97.5 115 94 Q108 90 107 84 Q106 77 109 68Z',skin);
    oval(c,111,82,4.2,5.5,'#d9a57c');
    // Keep the arch at the tie still. The bend travels down the loose hair.
    const middle=6*clothAmplitude*Math.sin(clothPhase-.55);
    const lower=10*clothAmplitude*Math.sin(clothPhase-1.1);
    const tip=15*clothAmplitude*Math.sin(clothPhase-1.65);
    const lift=3*clothAmplitude*Math.cos(clothPhase-1.65);
    c.save();c.translate(115,34);c.rotate(.14);
    fill(`M4 2 C-4 -15 -16 -17 -23 -8
      C-30 1 -30 10 ${-29+middle} 23
      C${-28+middle} 37 ${-35+lower} 47 ${-44+tip} ${54+lift}
      Q${-37+tip} ${57+lift} ${-30+lower} 50
      Q${-34+lower} 59 ${-43+tip} ${63+lift}
      C${-29+tip} ${61+lift} ${-21+lower} 55 ${-16+lower} 46
      C${-9+middle} 32 ${-17+middle} 22 -15 11
      Q-14 5 -9 2 Q-2 -2 3 9Z`,glaze('#55423e','#302827',-14,62));
    fill('M-25 9 Q-25 -7 -16 -10 Q-10 -11 -6 -5 Q-19 -9 -25 9Z','#70534b');
    c.restore();
    // A raised crown flows into the high tie, with a swept fringe above the eyes.
    fill('M99 73 Q92 59 99 47 Q104 37 118 34 L114 31 Q128 28 138 36 Q145 36 152 45 Q159 52 158 65 L156 76 Q152 74 148 67 Q146 72 141 74 L141 68 Q134 72 124 74 L126 69 Q119 74 117 81 L117 89 Q111 86 110 79 L109 73 L103 77Z',glaze('#59453e',hair,32,82));
    fill('M103 56 Q109 39 121 37 Q130 34 139 41 Q130 38 122 42 Q111 47 103 56Z','#70554a');
    fill('M122 61 Q133 46 144 46 Q151 47 154 55 Q147 49 141 52 Q134 53 122 61Z','#624b42');
    fill('M99 60 Q126 50 156 57 L157 65 Q129 59 100 69Z','#545e56');
    line('M101 61 Q130 53 154 59','#a5ab93',2);
    line('M110 35 Q112 30 116 28','#a23a30',4.6);line('M110 33 Q112 30 115 29','#dc7050',1.6);
  }else{
    fill('M103 67 Q102 49 125 48 Q151 46 158 66 L156 84 Q155 91 148 96 C143 99 139 102 134 102 C127 102 119 98 113 94 Q106 90 106 84Z',skin);
    oval(c,107,84,5.4,6.5,'#d9a57c');
    const plume=rank===2?'#fffdf6':'#bc4937';
    c.save();c.translate(119,48);c.rotate(wind*.025+plumeSwing*.14);c.translate(-119,-48);
    const end=rank===2?54:77;
    fill(`M122 49 Q116 20 99 19 Q91 18 87 23 L90 23 Q80 28 77 36 Q71 45 ${end} 47 Q${end+5} 53 86 47 Q81 53 75 54 Q92 58 101 44 Q110 33 119 51Z`,glaze(plume,rank===2?'#b9b8b8':'#973b30',19,54));
    line('M116 37 Q110 22 98 23 Q91 24 88 28',rank===2?'#fffdf8':'#ca5840',1.9);
    c.restore();
    fill('M99 72 Q96 55 110 45 Q119 38 127 40 Q145 42 153 60 L157 72 L150 75 L145 69 L133 65 L111 75 L107 91 L98 91Z',glaze(u.light,u.metal,40,80));
    fill('M103 65 Q103 51 117 45 Q112 51 111 59 L106 65Z',glaze(u.light,u.metal,43,67));
    line('M102 67 Q101 52 116 45',u.shade,1.15);
    fill('M99 66 L111 71 L113 80 L109 93 L98 97 L90 92 L97 86Z',glaze(u.metal,u.shade,66,96));
    fill('M149 66 L155 65 Q160 75 161 86 L159 94 L156 91 L155 76Z',u.shade);
    fill('M98 77 Q101 72 106 72 L109 81 L105 88 L96 90 L100 84Z',u.metal);
    line('M94 90 L102 92 L108 88',u.trim,1.8);
    fill('M99 68 L114 66 L132 55 L150 61 L156 69 L153 72 L147 66 L134 64 L114 72 L103 76Z',rank===2?'#b29b6a':helmGold);
    fill('M113 46 L121 40 L125 39 L134 56 L128 59Z',glaze(u.light,u.shade,39,59));
    if(rank>=2&&rank!==4){
      fill('M123 43 L130 27 L139 39 L146 57 L139 66 L134 57Z',glaze(rank===4?'#fff29c':u.light,u.metal,29,63));
      fill('M130 29 L138 40 L143 58 L139 57Z',u.shade);
      line('M123 44 L134 57 L139 64',u.trim,2.1);
    }
    if(rank===4){
      fill('M106 63 Q113 42 127 39 Q140 40 151 59 L144 56 Q136 47 128 46 Q117 48 111 63Z',u.trim);
    }
    if(rank===3){
      fill('M108 70 L97 63 L88 45 L103 55 L110 61 L108 49 L120 62 L117 70Z',helmGold);
      fill('M143 61 L150 42 L155 58 L155 69 L151 64Z',helmGold);
    }
    fill('M132 61 L140 52 L147 61 L140 72Z',helmGold);
    fill('M137 61 L140 56 L143 61 L140 66Z',rank===2?'#a0e0f0':'#fff0ba');
    oval(c,118,42,4,3,u.trim);line('M116 41 L120 40',u.shade,1.3);
  }
  // At battlefield scale each eye needs its own clear patch of skin.
  const eyeCenters=rank?[125,145]:[126,144];
  // The far brow is shorter to follow the three-quarter view.
  const [near,far]=eyeCenters;
  c.save();c.translate(near,75);
  fill('M-5.9 0 Q-3.6 -2.2 -1.2 -1.7 L4.4 -.4 Q4.8 .6 3.8 1 L-1.7 .2 Q-3.6 -.2 -5.9 0Z','#604234');
  c.translate(far-near,0);
  fill('M-3.7 0 Q-.4 -1.8 1.3 -1.9 Q3.3 -1.9 4.1 -.5 Q2.4 -.8 1.2 -.1 L-2.8 1 Q-3.8 1 -3.7 0Z','#604234');
  c.restore();
  for(const x of eyeCenters){
    fill(`M${x-3.4} 81.4 a3.4 3.4 0 0 1 6.8 0 v${rank?5.2:4.2} a3.4 3.4 0 0 1 -6.8 0Z`,'#352922');
  }
  c.restore();
}
const mercSkins=[0,1,2,7,17,18,19,20,21,22,24];
function troopSkin(id,q=0){const skin=mercSkins[id];return "merc"+skin+(q?"tier"+q:"")}
// Shared by standing soldiers and riders so that each rank has the same silhouette.
function mercenaryUniform(c,rank,coat,trim,step){
  const fill=(path,color)=>{c.fillStyle=color;c.fill(new Path2D(path))};
  const line=(path,color,width)=>{
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(path));
  };
  const steel=rank===2;
  const guard=rank===3;
  const edge=guard?'#dfb568':'#a7b7af';
  const dark=guard?'#293637':'#485b60';
  const plate=guard?'#435555':'#778b8b';

  if(guard){
    const tail=3+step*1.2;
    fill('M12 14 Q6 14 6 20 L'+tail+' 30 L6 29 L7 32 L12 29 L16 16 Z','#853c35');
    line('M6 29 L7 30 L10 28','#c89c56',.9);
  }
  // Crossed collar, sleeves and split hem remain visible underneath heavier equipment.
  fill('M9 15 Q14 13 20 14 L23 18 L22 23 L20 22 L23 29 L17 30 L15 27 L13 30 L7 29 L10 21 L6 22 L6 18 Z',coat);
  fill('M9 16 L12 16 L13 22 L10 28 L7 28 L10 21 L6 22 L6 19 Z',trim);
  line('M11 15 L15 19 L19 15 M15 19 L12 22','#c6b699',1);
  if(rank===1){
    // Wide vertical wooden slats with two dark lashings.
    fill('M10 15 L20 14 L22 23 L10 24 Z','#493527');
    fill('M10.6 16 L13 16 L13.4 22.6 L11.3 22.8 Z','#bb8955');
    fill('M13.9 16 L16.6 15.7 L17 22.2 L14.5 22.6 Z','#a97445');
    fill('M17.4 15.4 L19.6 15 L21 21.8 L18 22.2 Z','#c79359');
    line('M10.7 17.9 Q16 18.5 20.2 16.8 M11 21 Q16 21.6 21 19.9','#62452f',.85);
    fill('M6 16 L10 14 L13 16 L12 18 L6 20 Z','#926438');
    line('M7 17 L11.5 15.7','#d4ab71',.9);
  }
  if(steel||guard){
    fill('M9 15 Q15 17 21 14 L22 22 L17 24 L10 23 Z',dark);
    fill('M10 16 Q15 18 20.5 15 L21 20.8 Q16.5 23.2 10.6 21.8 Z',plate);
    fill('M9 23 L15.5 24 L14 30.5 L7.5 29 Z M16.5 24 L21 22.8 L23.5 28.8 L17 30 Z',dark);
    line('M10.5 18.5 Q16 20.2 20.6 17.6 M11 21 Q17 22.4 21 20 M9.8 26 L14 27 M17.6 26.5 L21.1 25.3',edge,.8);
    fill('M5.2 16.2 L9.8 13.4 L14 15.4 L13.3 18.9 L5.4 20 Z',dark);
    fill('M6.4 16.5 L10 14.6 L13 15.9 L12.4 17.2 L6.3 18.5 Z',plate);
    line('M6 19 L13 17.8',edge,1);
    if(guard){
      fill('M13.5 16 L16 17.1 L14.7 20.6 L12.3 19.8 Z M17.1 17 L20 15.5 L20.5 19.2 L17.8 20.2 Z','#d6a554');
      fill('M13.3 23 L17 23 L17.7 29.2 L15.3 31.8 L12.9 29.4 Z','#a34337');
      line('M14.4 25 L15.2 29.4 L16.2 27.3','#e4bb70',.8);
    }
  }
  fill('M9.2 22.3 Q15 23.4 21.5 21.5 L22 23.4 Q15 25.3 9 24 Z','#4d3931');
  if(rank)fill('M15 22.8 L17.5 22.5 L17.7 24 L15.2 24.4 Z',guard?'#edc578':'#b5996c');

  fill('M10.8 7 Q14 4.4 21 6.6 L21.4 12.6 C21 14.6 18.9 16 16.6 16 C13.6 16 10.3 15.3 9.7 12.7 Q9.3 10.9 10.8 7Z','#e2b98f');
  if(rank<2){
    fill('M8.7 9.6 Q8 3.8 14.3 3.2 Q20.2 2.6 22 7 L21 8.8 L13 9.6 L11.4 13.5 L8.7 14 Z','#473b34');
    oval(c,14,2.7,2.9,2.2,'#473b34');
    fill('M8.4 7.7 Q14 7.5 21.1 5.9 L22 7.9 L10.8 9.8 L8 13.6 L5 14.8 L7.6 10 Z',rank===1?'#806043':trim);
    line('M12 4 L16 3.8','#b6986c',.7);
  }else{
    fill('M7.3 9 Q7.7 4.1 14.1 2 L16.2 1.5 Q21.6 2.9 22.4 6.9 L24 8.5 L14.2 10 L12.1 14.7 L7.4 16 Z',dark);
    fill('M9.1 7.4 Q10.2 3.7 15.6 2.8 Q19.8 3.4 21.5 6.7 L14 7.1 Z',plate);
    line('M8.3 8.9 Q15.4 7.2 22.6 7.7 M8.7 12.1 L12 11.4',edge,1);
    if(guard){
      fill('M17.7 3.7 Q15 .1 10.9 .4 Q5.4 .3 2.4 6.5 L6.2 5.4 L3.2 10.2 Q9.1 8.7 11.8 4.8 Q14.4 3.6 17.7 4.6 Z','#ae493d');
      line('M6.1 4.1 Q10.9 .5 15.2 2.8','#d78758',.85);
      fill('M15 4.1 L17 2.9 L18 6.6 L16.1 8 Z','#dfb568');
    }
  }
  fill('M16.6 10.8 L17.8 10.6 L17.8 12.6 L16.6 12.8 Z M20.1 10.4 L21.1 10.2 L21.1 12 L20.1 12.2 Z','#332a23');
}
function goldenWeaponEdge(c,path,outlineWidth=1.8){
  const silhouette=new Path2D(path);
  c.save();
  c.shadowColor='#ffbd42';c.shadowBlur=2;
  c.strokeStyle='rgba(255,192,72,.42)';c.lineWidth=outlineWidth+1;c.stroke(silhouette);
  c.shadowBlur=0;c.strokeStyle='#383431';c.lineWidth=outlineWidth;c.stroke(silhouette);
  c.restore();
}
function mountedLancer(c,phase,ally,q,ink,pose,enemyCloth){
  const step=Math.sin(phase);
  const fill=(path,color)=>{c.fillStyle=color;c.fill(new Path2D(path))};
  shadow(c,23,40,13);
  for(const [x,side] of [[12,-1],[31,1],[16,1],[28,-1]]){
    c.save();c.translate(x,29);c.rotate(side*step*.33);
    fill('M-2 0 L2 0 L1 7 L3 10 L2 12 L-1 12 L-2 8 Z',side<0?'#50372c':'#79503a');
    c.restore();
  }
  c.translate(0,-Math.abs(step)*1.2);
  fill('M10 22 Q5 20 3 26 L1 34 Q6 33 9 28 Z','#48332c');
  fill('M8 23 Q14 18 25 22 Q30 21 32 14 L35 11 L36 7 L39 11 L41 9 L41 14 L46 20 Q45 24 41 23 L36 20 Q36 29 31 32 Q24 35 13 32 Q6 32 8 23 Z','#98683f');
  fill('M28 23 Q31 13 35 11 L38 12 L34 17 L32 26 Z','#49342c');
  fill('M13 21 L26 21 L25 31 L16 29 L12 30 Z',ally?'#416879':enemyCloth.base);
  fill('M14 27 L24 29 L24 31 L14 29 Z','#d4aa6c');
  if(ally){
    fill('M17 20 L25 21 L22 27 L21 30 L17 30 L18 25 Z','#49382f');
    c.save();c.translate(8.2,1.4);c.scale(.85,.83);
    mercenaryUniform(c,q,'#537775','#395554',step);
    c.restore();
  }else{
    fill('M17 12 Q21 9 25 13 L27 22 L17 24 L14 21 Z',enemyCloth.base);
    fill('M18 21 L25 21 L22 27 L21 30 L17 30 L18 25 Z','#49382f');
    fill('M17 8 Q17.2 4 22 4 Q26 4.2 26 9 C26 12.7 24.5 14.5 22.3 14.5 Q20.6 14.5 19.3 13.6 Q16.8 13 16.8 10.2Z','#e2bb90');
    fill('M16 9 Q16 2 21 2 Q26 2 27 7 L26 9 L19 9 L18 12 L16 12 Z','#a59b90');
    fill('M16 7 Q17 1 22 2 Q26 3 27 7 L29 8 L18 9 L18 13 L14 14 Z','#6a554d');
    fill('M18 3 Q15 0 11 2 L7 4 Q12 4 14 3 L19 5 Z',enemyCloth.base);
    fill('M16 15 L24 13 L26 19 L17 21 Z','#74786c');
    fill('M16 17 L25 15 L25 16 L17 18 Z M17 20 L26 18 L26 19 L17 21 Z','#43483f');
  }
  fill('M35 12 L40 13 L44 19 L41 20 L36 16 Z',ally?'#b39864':'#a07854');
  fill('M12 23 L15 24 L14 29 L11 28 Z M24 23 L27 22 L26 29 L23 30 Z','#715741');
  if(!ally){
    // Overlapping neck plates and a forked lance pennon identify the hostile cavalry.
    fill('M28 21 L34 14 L38 16 L35 21 L32 25 L27 27 Z','#424647');
    fill('M30 21 L34 17 L37 17 L34 19 Z M28 24 L32 20 L35 20 L32 23 Z','#918779');
    fill('M12 22 L24 24 L22 34 L18 31 L15 33 L13 30 Z',enemyCloth.base);
    fill('M17 24 L21 25 L18 28 L15 26 Z','#dbac6b');
    fill('M14 14 L19 12 L23 15 L20 19 L12 20 Z','#383f42');
    fill('M13 16 L20 14 L22 15 L13 18 Z','#af9980');
    fill('M16 6 L27 5 L29 7 L21 8 L18 12 L15 12 Z','#343b3c');
    fill('M39 9 L45 5 L42 10 L37 14 L38 11 L34 13 Z',enemyCloth.base);
  }
  c.save();c.translate(21,20);c.rotate(pose*.55);c.translate(-21,-20);
  if(q===3){
    goldenWeaponEdge(c,'M21 20 L45 5',2.6);
    goldenWeaponEdge(c,'M42 6 L49 2 L46 7 L42 9 Z');
  }
  else if(q){c.strokeStyle=ink;c.lineWidth=3.4;c.stroke(new Path2D('M21 20 L49 2'))}
  c.strokeStyle='#68472d';c.lineWidth=1.35;c.beginPath();c.moveTo(21,20);c.lineTo(45,5);c.stroke();
  fill('M42 6 L49 2 L46 7 L42 9 Z','#cac4ad');
  c.restore();oval(c,25,17,2,1.8,'#dbb18a');oval(c,40,15,1,.85,'#392820');
}
function miniature(c,p,id,phase=0,q=0,weaponInk,pose=0,variant='',enemyCloth=campaigns.border.colors){
  const mercenary=variant==='mercenary';
  const physician=mercenary&&id===24;
  if(id===8||id===22){mountedLancer(c,phase,id===22,q,weaponInk,pose,enemyCloth);return}
  const recruit=id>=17&&id<=22;
  const recruitSkin=id;
  if(id===23)id=5;
  if(recruit)id=({17:10,18:2,19:14,20:9,21:11})[id];
  if(id===6){bannerCommander(c,phase);return}
  const weapon=id%3,enemy=(id>=3&&id<=5)||id>=9,step=Math.sin(phase);
  const allied=recruit||!enemy;
  const coat=physician?'#c6cbb1':recruit?'#506975':allied?({0:'#615175',1:'#923e32',2:'#787044',7:'#875039'})[id]:enemyCloth.base;
  const trim=physician?'#518178':recruit?'#384957':allied?({0:'#40354f',1:'#662d28',2:'#514f34',7:'#603727'})[id]:enemyCloth.shadow;
  const paint=(path,color)=>{c.fillStyle=color;c.fill(new Path2D(path))};
  const stroke=(path,color,width)=>{
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(path));
  };
  function wash(x,end,dark,light){
    const g=c.createLinearGradient(x,0,end,4);g.addColorStop(0,dark);g.addColorStop(1,light);return g;
  }
  shadow(c,15,34,7);
  for(const side of [-1,1]){
    c.save();c.translate(15+side*3.4+side*step*2.1,side*step*2);
    paint('M-2.7 25 Q0 24 2.4 26 L2.9 33.6 Q.8 35 -2.7 34.3 Z',wash(-3,3,'#382b26','#624c3b'));c.restore();
  }
  c.translate(step*.65,-Math.abs(step)*1.1);
  if(weapon===2&&id<9){
    stroke('M8 22 L3 12 M9 20 L5 10 M10 18 L8 10','#654627',1);
    paint('M3 14 L9 12 L13 22 Q10 25 8 24 Z','#5b412f');
  }
  if(mercenary){
    mercenaryUniform(c,q,coat,trim,step);
  }else{
    if(q>=2){
      const hem=3+step*1.4;
      paint('M12 14 Q7 15 7 19 L'+hem+' 31 Q7 33 11 30 L15 17 Z',q===3?'#913e30':'#685381');
      stroke('M7 20 L'+hem+' 31 L7 31',q===3?'#ebb767':'#ad92bd',1);
    }
    paint('M10 15 Q15 13 20 15 L23 28 Q17 30.5 7 28.7 Z',wash(7,23,trim,coat));
    paint('M8.7 22 Q16 23 21.3 21 L21.9 23.1 Q16 25 8.4 24.1 Z','#493328');
    paint('M8.7 15.8 Q13 12.8 20 14.6 L21.7 17.4 L17 19.8 L12 17.6 L8 18.8 Z',trim);
    if(q){
      const plate=['',['#405960','#a6c2bf'],['#41445f','#a69ab7'],['#85552f','#e8ba6e']][q];
      paint('M11 15 Q16 17 20 14 L22 21 Q17 25 10 22 Z',wash(10,22,...plate));
      if(q===1)stroke('M11 16 L19 22','#dbc8a0',2.2);
      if(q>=2){
        paint('M11 23 L20 22 L22 29 L17 28 L14 31 L10 29 Z',q===2?'#47375b':'#8a332d');
        stroke('M14 24 L15 28 L18 24',plate[1],1.5);
      }
    }
    paint('M11 7 Q14 4.2 21 6.8 L21 13.5 C20.5 15.1 18.5 16 16.4 16 C13.5 16 10.3 15.2 9.6 12.9 Q9.4 10.1 11 7Z',wash(11,21,'#ba9167','#ebc79a'));
    // Cloth wraps and tied hair give light troops a different silhouette from armored ranks.
    const lightTroop=[0,2,3,5,9,12,16].includes(id);
    const binding=allied?'#476b6a':enemyCloth.base;
    const brass=q===3?'#ebc789':'#bc9b66';
    if(lightTroop){
      paint('M9 10 Q8 4 14 3 Q20 2 22 7 L21 9 L14 9 L12 13 L9 14 Z',wash(8,22,'#3a302d','#625048'));
      oval(c,13.6,2.8,3.1,2.3,'#443631');
      stroke('M11 4 L16 3.8',brass,.85);
      paint('M8 8 Q14 7 21 6 L22 8 L11 10 L8 14 L4 16 L7 10 Z',binding);
    }else{
      paint('M8 9 Q9 3.5 15 2 L16 .6 L18 2.6 Q22 4 22 7 L24 8 L14 10 L12 15 L7 16 Z',wash(7,24,'#454c4c','#92998c'));
      stroke('M8.5 9 Q15 7 22 7.4',brass,1);
      stroke('M8.8 12 L12 11.4 M8.5 14 L11.5 13.5','#b1a082',.65);
    }
    if(lightTroop){
      paint('M10 15 L14 15 L20 20 L18 21 Z',brass);
      stroke('M19 15 L12 22',allied?'#c8be9e':'#c39278',1.35);
      paint('M10 24 L14 24 L13 30 L10 29 Z',binding);
    }else{
      paint('M10 16 Q15 18 21 15 L22 22 Q17 24 10 22 Z',wash(9,22,'#454c49','#838877'));
      stroke('M10.5 18.5 Q16 20 21 17.8 M11 21 Q16 22 21.5 20','#b9ab88',.68);
      paint('M10 24 L15 25 L14 30 L8 29 Z M16 25 L21 24 L23 29 L16 30 Z',trim);
    }
    if([10,13,14].includes(id)){
      for(const x of [13,18.4]){
        oval(c,x,18.9,2.3,2.6,'#514635');
        oval(c,x+.15,18.5,1.8,1.95,brass);
      }
    }
    if(!allied){
      // The iron shoulder silhouette and ochre waist tab read even on the smallest sprites.
      paint('M5.5 15.4 L10.5 12.6 L15.4 15 L13.3 19.3 L5 20.4 Z',wash(5,15,'#343839','#646966'));
      stroke('M6.5 16.1 L10.6 14.3 L14 15.8','#b9ab8e',1.05);
      paint('M8 23 L22 21.6 L22.5 24 L17 25 L15.7 31.5 L12.4 29.7 L10.8 31 L11 25 L7.6 25 Z',enemyCloth.light);
      paint('M13.3 22.7 L16.8 22.1 L17 24 L13.5 24.7 Z','#d0ad70');
      if(lightTroop){
        paint('M8 8.5 Q13 6 22 6 L22.8 8.8 L11.8 10.5 L7.5 14.5 L3 16 L5.6 12.8 L2 13.2 Z',enemyCloth.light);
        paint('M10.5 7.8 L19 6.4 L21 8.1 L12.5 9.6 Z','#535956');
        paint('M11 12 L16.2 13.2 L21.4 12 L20.8 15.2 C19.6 16.5 18 17.1 16.4 17.1 C14.1 17.1 12 16.4 10.8 14.8Z','#483e3a');
        stroke('M12 17 L21 20.4 M12.7 19.5 L20.8 22','#666763',1.4);
      }else{
        paint('M7.4 9 Q8 3.4 15.4 2 L18 2.5 Q22 4 23 7 L25 8.7 L15 9.8 L13.5 15 L8 16.2 Z',wash(7,23,'#343a3d','#717875'));
        paint('M13.3 4 Q9 1 4 3 L1.6 5.7 L6 4.9 L3 8.4 Q10 7.8 15 4.7 Z',enemyCloth.light);
        stroke('M9 9 Q15 7 22.8 7.8','#c7a572',1);
        paint('M10 24.8 L14 25.2 L12.5 30.4 L7.2 29 Z M17.3 25 L21.7 24 L24 28.7 L17 30 Z','#464746');
      }
    }
    if(recruitSkin===23){
      paint('M10 7 L12 2 L15 1 L18 4 L17 7 Z','#6e4435');
      stroke('M10 5 L18 4',brass,.9);
    }
    paint('M16.5 10.9 L17.7 10.7 L17.7 12.8 L16.5 13 Z M20 10.4 L21 10.1 L21 12.1 L20 12.4 Z','#30271f');
    if(q){
      const metal=q===3?['#a2733d','#f0cc83']:['#536979','#bbccd1'];
      paint('M7 18 Q8 12 13 14 L15 17 L12 20 Z',wash(7,15,...metal));
      stroke('M10 10 Q16 11 21 9',metal[1],1.3);
      if(q===2){
        paint('M18 5 Q13 1 8 3 Q5 4 3 11 L8 9 L7 12 Q12 10 14 6 Z',wash(3,18,'#514568','#b29abd'));
      }
      if(q===3){
        paint('M19 5 Q16 0 10 1 Q5 1 2 8 L6 7 L2 14 Q9 12 12 7 Q15 5 19 6 Z',wash(2,19,'#92352e','#ed9758'));
        stroke('M9 9 Q15 7 22 7',brass,1.45);
        stroke('M10 26 Q16 28 21 25','#eac279',1.5);
      }
    }
  }
  c.save();
  c.translate(20,21);if(id===1)c.translate(5*pose,0);
  const swing=recruit?(recruitSkin===18?.18:1.05):id===1?1.02:id===7?1.8:id===0?.96:0;
  c.rotate(step*.10+pose*swing);c.translate(-20,-21);
  const lightEdge=q===3&&!recruit?({
    0:'M23 19 L33 6',
    1:'M28 7 L31.5 1.5',
    2:'M25.5 9 Q36.5 17 26.6 28',
    [mercenary?-1:7]:'M31 12 Q30 15 34 15 Q33 19 28 20'
  })[id]:null;
  if(recruitSkin===18&&q){
    const outline={17:'M18 12 L32 10 L33 29 L25 34 L17 30 Z',18:'M18 25 L33 14 M22 12 Q33 14 35 25',20:'M3 14 L7 21 M23 20 L32 12'};
    c.save();
    if(q===3){
      goldenWeaponEdge(c,'M16 25 L32 15',4);
      goldenWeaponEdge(c,'M20 12 Q32 14 35 25',3);
    }
    else stroke(outline[recruitSkin],weaponInk,3.1);c.restore();
  }
  if(lightEdge){
    c.save();
    c.shadowColor='#ffbd42';c.shadowBlur=6;
    stroke(lightEdge,'rgba(255,192,72,.7)',4.8);
    c.restore();
  }
  if(q>0&&!recruit){
    if(id===1){
      stroke('M20.3 34 L29 5',weaponInk,4);
      stroke('M27.3 7.6 L29.4 2.5 L32 .5 L31.5 6.3 L29 8.8 Z',weaponInk,2.6);
    }else if(id===2){
      stroke('M25.5 9 Q36.5 17 26.6 28',weaponInk,4.4);
    }else if(id===7&&!mercenary){
      stroke('M21 29 L28 10',weaponInk,4);
      stroke('M27 10 L31 11 Q30 15 35 15 Q33 22 27 20 L25 15 Z',weaponInk,2.6);
    }
  }
  function forged(path,face){
    c.save();
    if(q===3)goldenWeaponEdge(c,path);
    else if(q)stroke(path,weaponInk,2.4);
    c.restore();if(q!==3)stroke(path,'#42464a',1);paint(path,face);
  }
  if(recruitSkin===20){
    // Opposed grips keep the two short blades readable on either side of the torso.
    for(const [x,y,angle] of [[7,22,-.65],[23,22,.72]]){
      c.save();c.translate(x,y);c.rotate(angle);
      stroke('M0 4 L0 -2','#684533',2.2);
      forged('M-1.4 -2 L-2.4 -6 L.7 -13 Q2.1 -8 1.7 -4 L1 -2Z','#82979c');
      paint('M.7 -13 L.3 -4 L1 -2 Q2.7 -7 .7 -13Z','#edf0da');
      stroke('M-2.4 -1.7 Q0 -1 2.5 -2.2','#c19858',1.4);
      oval(c,0,1.3,1.6,1.5,'#dcaf84');c.restore();
    }
  }else if(recruitSkin===17){
    const shield='M15 14 Q19 11 25 10 L32 13 L32 24 Q31 29 25 34 Q18 32 15 27Z';
    forged(shield,'#ad9468');
    paint('M17 15 L25 12 L30 14 L30 24 Q29 28 25 31 L18 27Z','#506572');
    paint('M25 12 L30 14 L30 24 Q29 28 25 31Z','#344b58');
    stroke('M25 13 L25 30','#c1a373',1);
    oval(c,24,21,3.3,3,'#51493f');oval(c,23.6,20.4,2.4,2.1,'#d4b47c');
    for(const [x,y] of [[18,16],[29,16],[18,26],[28,27]])oval(c,x,y,.75,.75,'#e1c595');
  }else if(mercenary&&id===7){
    c.save();c.translate(25,13);c.rotate(.28);
    stroke('M0 18 L0 -6','#563e30',2.8);stroke('M.3 16 L.3 -5','#a3784d',1);
    forged('M-3 -5 L1 -5 Q5 -4 7 -9 Q12 -1 8 7 Q5 3 1 3 L-3 3Z','#75878a');
    paint('M7 -9 Q12 -1 8 7 L6 4 Q8 0 7 -9Z','#e4e7d9');
    stroke('M-2 -4 L-2 2','#c6a365',1.3);oval(c,0,9,1.6,1.4,'#d8af86');c.restore();
  }else if(physician){
    stroke('M9 15 L19 26','#ab8860',1.5);
    // Pivot the bottle at the hand so its mouth tips towards the patient.
    stroke('M18 20 Q20 23 23.7 20.5',trim,3.3);
    c.save();c.translate(24,20);c.rotate(.18+pose*1.05);
    const bottle='M-1.5 -6.7 L1.5 -6.7 L1.4 -4.9 Q5 -3.5 3.4 -.8 Q2.9 .3 1.9 1 Q2.1 1.9 4.1 2.9 C8 5.5 7 11.2 2.7 12.1 Q-.7 13.2 -3.8 11.6 C-8.2 9.2 -6.5 4.3 -3.5 2.6 Q-1.8 1.5 -1.9 .9 Q-5 -1 -3.5 -3.4 Q-2.8 -4.5 -1.4 -5Z';
    if(q===3)goldenWeaponEdge(c,bottle);
    else stroke(bottle,'#63462c',1.1);
    paint(bottle,wash(-5.7,5.8,'#ffe2a0','#b8833d'));
    stroke('M-3.6 5.2 Q-5.2 7 -4 8.8','#f9dfa3',.9);
    oval(c,0,-6.7,2.1,.85,'#795239');
    oval(c,0,-6.8,1.1,.40,'#45392d');
    stroke('M-2.1 -4.9 Q0 -4.2 2.1 -4.9','#a03d32',1.25);
    paint('M1.7 -4.8 Q6 -6 6.1 -2.3 Q4 -1.2 2.2 -3.8 Q6.7 -2.6 7 1.6 L5.2 .8 L4.8 2.6 Q4.1 -.9 1.7 -4.8Z','#aa4435');
    c.restore();
    oval(c,23,20,1.5,1.35,'#ddb58d');
  }else if(recruitSkin===18||recruitSkin===23){
    stroke('M16 25 L32 15','#68492f',3);
    stroke('M20 12 Q32 14 35 25','#847465',2);
    stroke('M20 12 L20 22 L35 25','#c7b69a',.7);
    stroke('M19 23 L34 14','#cfb997',1);
  }else if(recruitSkin===19){
    c.save();c.translate(26,12);c.rotate(.32);
    stroke('M0 19 L0 -4','#533e30',3);
    stroke('M.4 17 L.4 2','#a47548',1.2);
    const head='M-8 -4 L-6 -6 L-4 -6 L-3 -4 L3 -4 L4 -6 L6 -6 L8 -4 L8 3 L6 5 L4 5 L3 3 L-3 3 L-4 5 L-6 5 L-8 3Z';
    if(q===3)goldenWeaponEdge(c,head,1.95);
    else if(q)stroke(head,weaponInk,2);
    paint(head,q===3?wash(-8,8,'#929fa0','#758387'):'#40474a');
    paint('M-7 -4 L-5 -5 L-4 -4 L-4 3 L-6 4 L-7 3Z','#92a2a5');
    paint('M4 -4 L6 -5 L7 -3 L7 2 L5 4 L4 3Z','#c4cdcb');
    paint('M-3 -3 L3 -3 L3 2 L-3 2Z','#67767a');
    if(q===3)stroke('M-3.7 -4.6 L-3.7 3.6 M3.7 -4.6 L3.7 3.6','#302d29',.85);
    stroke('M0 -3 L0 2',q===3?'#ebc27b':'#aa9270',1.4);
    c.restore();
  }else if(id===13){ // Two-handed greatsword
    stroke('M18 27 L24 17','#61402b',2.3);
    paint('M20 20 L29 5 L35 1 L33 8 L24 22 Z',wash(20,34,'#88878d','#e9dfcc'));
    stroke('M18 18 L26 23','#caa369',1.8);
    oval(c,19,25,2,1.6,'#dab38a');
  }else if(id===14){ // War pick
    stroke('M18 31 L28 8','#715033',2.2);
    paint('M17 8 Q25 6 29 8 Q34 11 35 18 Q29 13 26 12 L19 12 Z',wash(17,35,'#827773','#d1c7b6'));
    paint('M4 16 L9 15 L10 24 L4 25 Z','#8a623b');
  }else if(id===15){ // Flail
    stroke('M20 24 L24 8','#744e31',2);
    const sway=Math.sin(phase)*2;
    stroke('M24 8 Q'+(31+sway)+' 6 '+(31+sway)+' 18','#645951',1);
    c.save();c.translate(31+sway,20);
    paint('M0 -6 L2 -3 L5 -4 L4 -1 L6 1 L3 2 L2 5 L0 3 L-3 5 L-3 2 L-5 0 L-3 -2 L-4 -4 L-1 -3 Z','#817776');
    oval(c,0,-.5,2.3,2.3,'#c3b6aa');c.restore();
  }else if(id===16){ // Torch raider
    paint('M11 8 Q8 12 3 11 L6 14 L3 16 Q9 15 12 10 Z','#a35d42');
    stroke('M23 25 L28 11','#694331',2.3);
    paint('M25 13 Q20 9 25 4 L26 7 Q30 5 29 1 Q36 8 30 13 Z','#da7035');
    paint('M26 12 Q24 9 28 7 L29 5 Q31 10 29 12 Z','#ffdc80');
    paint('M5 25 L11 22 L14 23 L8 27 Z','#c9bbab');
  }else if(id===9){
    stroke('M7 25 L2 13 M22 24 L32 11','#59402f',2);
    paint('M3 19 L1 10 L4 13 L7 21 Z M23 20 L33 7 L32 13 L26 22 Z',wash(1,32,'#ada3aa','#f4dfbe'));
  }else if(id===10){
    paint('M18 12 L32 10 L33 29 L25 34 L17 30 Z','#aea097');
    paint('M20 14 L30 13 L30 28 L25 31 L20 28 Z',recruit?'#496477':enemyCloth.shadow);
    stroke('M21 20 Q21 17 24 18 Q28 20 28 16 M22 25 Q26 26 28 22','#e3bf86',1.3);
  }else if(recruitSkin===21){
    c.save();c.translate(22,22);c.rotate(.24);
    stroke('M0 15 L0 -10','#5d4533',2);
    stroke('M0 -6 L0 -11','#9ca6a1',1.7);
    forged('M0 -21 L1.45 -15 L.7 -13 L.65 -8.7 L-.65 -8.7 L-.8 -13 L-1.5 -14.8Z','#c9d5cf');
    forged('M-.5 -10 Q-5.3 -9.6 -5.5 -3.3 Q-3.9 -6.8 -.4 -7.8Z','#aebbb8');
    stroke('M-1 -6.4 L1 -6.4','#695a47',1);
    oval(c,0,.6,1.8,1.45,'#d8b18a');c.restore();
  }else if(id===11){
    c.save();c.translate(22,22);c.rotate(.15);
    const spike='M0 -20.5 L2 -14.6 L1 -9 L-1.2 -9 L-2 -14 Z';
    const crescent='M7.8 -16.4 Q10.7 -10.2 7.2 -5.1 Q4.7 -2.6 .3 -3.3 L.2 -5.8 Q4.5 -5.8 5.6 -8.6 Q7.6 -12 7.8 -16.4 Z';
    stroke('M0 12.5 L0 -11','#503b30',2.5);
    stroke('M.25 12 L.25 -11','#98704b',1.1);
    // Leave open sky between the point and the crescent, even at battle scale.
    if(q){
      c.save();
      if(q===3){c.shadowColor=weaponInk;c.shadowBlur=4}
      stroke(spike,weaponInk,2);stroke(crescent,weaponInk,2);c.restore();
    }
    stroke('M0 -10 L7 -9','#574536',1.8);
    stroke('M0 -10 L7 -9','#d5ad66',.9);
    for(const blade of [spike,crescent]){
      stroke(blade,'#414249',1.1);paint(blade,'#8499a0');
    }
    paint('M0 -20.5 L2 -14.6 L1 -9 L.1 -10 Z','#f1ebd7');
    paint('M7.8 -16.4 Q10.7 -10.2 7.2 -5.1 Q5.4 -3.2 2.7 -3.2 Q8.7 -7.2 7.8 -16.4 Z','#f4e8ce');
    paint('M-.7 -3.8 Q-4.1 -3.7 -5.7 1.7 L-3.5 .4 L-3.7 2.8 Q-.8 .7 .5 -2.3Z','#a84132');
    stroke('M-1.1 -3 L1.2 -3','#d6ae68',1.5);
    oval(c,0,.6,1.9,1.55,'#d8b18a');c.restore();
  }else if(id===12){
    paint('M9 7 L21 6 L22 8 L10 10 L4 13 L6 10 L3 10 Z','#514956');
    paint('M10 15 Q6 20 2 27 L7 25 L5 29 L14 23 Z','#776272');
    stroke('M18 24 L25 20','#5e4331',2);
    paint('M23 20 L32 14 L29 20 L25 23 Z','#d4c9b2');
  }else if(id===7){
    stroke('M21 29 L28 10','#704a31',1.8);
    paint('M27 10 L31 11 Q30 15 35 15 Q33 22 27 20 L25 15 Z',wash(25,34,'#767374','#d5c9b5'));
  }else if(weapon===0){
    if(enemy){
      paint('M21 22 L29 16 L33 15 L30 19.3 L22 24 Z',wash(21,33,'#918882','#ded5c5'));
      stroke('M19 25 L23 21','#5a4030',1.8);
      paint('M18 18 L21 18.5 L23 21.4 L20.3 23 L17.8 21 Z','#cfaa80');
    }else{
      const blade='M22.5 19.7 L29.5 8.8 L34 5 L32.4 11.2 L25 21.5 Z';
      if(q)stroke(blade,weaponInk,2.2);
      paint(blade,wash(22,34,'#859399','#e5dfcc'));
      stroke('M24 19.5 L32.5 7.5','#e4e8db',.8);
      stroke('M20.2 25.4 L24 20.1','#594033',1.9);
      stroke('M21.4 18.8 L26.6 22',q>=2?'#e1b774':'#ab885c',1.6);
      paint('M16.7 18.4 Q18.2 17.6 19.7 19 L20.8 21.5 Q22.8 20.4 23.6 22.1 L22.4 24.2 Q19.6 24.8 18.4 22.8 Z','#cea780');
    }
  }else if(weapon===1){
    stroke('M20.3 34 L29 5','#694831',1.65);
    paint('M27.3 7.6 L29.4 2.5 L32 .5 L31.5 6.3 L29 8.8 Z',wash(27,32,'#887d78','#dfd2bd'));
    paint('M18.4 17.6 Q20 16.6 21.7 18.4 L23.9 19 L25 17.3 Q27.6 16.8 27.1 20 L25 22.4 L20 21.3 Z','#d8b78b');
  }else{
    stroke('M25.5 9 Q36.5 17 26.6 28','#694527',1.5);
    const nock=21.4-6*pose;
    stroke('M25.5 9 L'+nock+' 18 L26.6 28','#b9a483',.48);
    paint('M15 17.3 L24 17.8 L28.8 16.7 L29.5 19 L25.6 20.5 L16 20.2 Z',wash(15,29,'#987455','#e3be91'));
    c.save();c.translate(-6*pose,0);
    stroke('M16 18 L33 17.1','#63482b',.72);
    p([[32,16.2],[35,17],[32,18.1]],'#776953');c.restore();
  }
  if(q && id===1){
    paint('M28 8 Q24 8 22 7 L'+(23-q*3)+' '+(10+q*2)+' Q22 13 27 12 Z',['','#527371','#695477','#a84c34'][q]);
  }else if(q && id===2&&!recruit){
    stroke('M26 9 Q32 11 32 16 M32 22 Q31 26 27 28',['','#adc8bd','#b8a1c4','#efc47a'][q],1.8);
    if(q>=2)paint('M25 9 L22 5 L29 8 L30 12 Z M27 27 L24 32 L30 29 L31 24 Z',q===3?'#ddb16c':'#a59bb0');
  }else if(q && id===7){
    paint('M27 11 Q23 12 21 9 Q19 15 23 18 L27 16 Z',['','#859d9b','#958ba7','#d4a368'][q]);
    if(q>=2)stroke('M29 18 Q32 18 34 15',q===3?'#ffe0a0':'#e0cfe5',1.6);
  }
  if(lightEdge)stroke(lightEdge,'#fff1ac',1.25);
  c.restore();
  if(weapon!==2){
    paint('M9 17 Q11.3 16.7 12.5 19 L10.3 23.1 L6.4 22 Z','#ceae89');
    paint('M6.4 21.6 L10.5 22.5 L9.6 25.7 L5.8 25 Z','#614836');
    if(physician){
      c.save();c.translate(12,25.8);c.rotate(.14);
      paint('M-4.7 -2 Q-4.4 -3.5 -2.8 -3.3 L4.4 -3 Q5.7 -2.8 5.7 -1 L5.3 3.7 L-2.9 4 Q-4.8 3.8 -4.8 2Z','#51493b');
      paint('M-3 -2.5 L4.6 -2.2 L4 2.8 L-3.4 3Z','#719185');
      paint('M-.5 -2.7 L1 -2.6 L.6 3.1 L-1.1 3.2Z','#d9ae68');
      oval(c,-3.7,.2,1.45,2.8,'#dbc59a');
      stroke('M-4 .9 Q-4.5 -1.8 -3.4 -1.3 Q-2.7 -.7 -3.4 .3','#927956',.55);
      c.restore();
    }
  }
}
function campaignGeneral(c,stageKey,phase){
  if(stageKey==='ossuary'){skeletonSoldier(c,13,phase,true);return}
  const cloth=campaigns[stageKey].colors,step=Math.sin(phase);
  const fill=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))};
  const line=(d,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))};
  c.lineJoin='round';c.lineCap='round';
  const priest=stageKey==='border';
  const helmet=['keep','xiapi','tongguan','dingjun','fancheng','changban','shiting','jieqiao','chencang','xiangping'].includes(stageKey);
  const armored=helmet||['camp','bailang','jiange'].includes(stageKey);
  shadow(c,16,34,8);
  for(const side of [-1,1]){
    c.save();c.translate(side*(3+step*1.6),side*step);
    fill('M13 25 L18 25 L18 32 L20 33 L20 34 L13 34Z','#41332e');c.restore();
  }
  c.translate(step*.32,-Math.abs(step)*.65);
  fill('M11 15 Q6 16 6 22 L2 30 Q7 29 11 31 L17 18Z',cloth.shadow);
  fill('M11 14 Q16 13 21 15 L23 20 L21 23 L24 30 L18 31 L16 28 L14 31 L7 30 L10 21 L7 21Z',cloth.base);
  fill('M10 17 L13 16 L15 24 L11 30 L8 29Z',cloth.shadow);
  line('M12 15 L16 19 L21 15 M16 19 L13 24',priest?'#f8df87':'#e3c7a1',1.25);
  if(armored){
    fill('M10 16 Q15 19 21 16 L21 22 L16 24 L10 22Z','#52565a');
    line('M11 18 Q16 20 20 18 M11 21 Q16 23 20 20','#c3ae87',.9);
    fill('M7 17 Q10 13 13 16 L13 18 L7 20Z',cloth.light);
  }
  fill('M10 22 Q15 23 21 21.8 L21.5 24 Q16 25 10 24Z','#513c32');
  fill('M15 22.5 L18 22.3 L18 24 L15 24.3Z','#e1b56c');
  fill('M11 8 Q14 4 20 6 L22 9 L21.8 12.5 Q21 15.3 17 15.6 Q12 16 10.6 12.2Z','#e8bf96');
  fill('M16 10 L17.2 10 L17.2 12.1 L16 12.2Z M20 9.7 L21 9.6 L21 11.8 L20 12Z','#352a23');
  if(priest){
    fill('M9 8 Q9 3 13 3 L15 0.8 L18 3 Q22 3 22.5 7 L12 10 L10 14 L7 14Z','#b77e2c');
    fill('M9 7 L22 5.5 L23 7.8 L12 9.4 L8 14 L4 15 L7.5 10 L4 11Z','#f4c34d');
    fill('M12 12 L15 14 L19 13.5 L21 12.4 L20 16 L16 20 L15 17 L13 17Z','#6d5740');
  }else if(helmet){
    const silver=stageKey==='tongguan'||stageKey==='jieqiao';
    fill('M8 9 Q8 4 14 3 L16 1 L19 3 Q23 4 23 7 L24 8 L14 9 L12 14 L8 15Z',silver?'#bfcbd0':'#444d52');
    if(stageKey==='xiapi'){
      line('M14 5 Q9 -2 4 2 L1 7 M16 4 Q15 0 9 .8 Q6 1 4 5','#da7353',1.6);
      fill('M11 6 L13 2 L15 5 L18 2 L20 5 L22 4 L21 7 L13 8Z','#e4b669');
    }else if(stageKey==='fancheng'){
      fill('M8 8 L12 9 L11 15 L7 15Z M20 7 L23 7 L24 13 L22 13Z','#68798b');
      line('M14 3 L17 2 L19 6','#c5ab72',1.3);
    }else if(stageKey==='xiangping'){
      fill('M9 7 L12 1 L15 4 L18 0 L21 5 L22 7Z','#a48c62');
    }else if(stageKey==='chencang'){
      fill('M10 6 Q8 2 3 2 L1 5 Q6 4 10 8Z',cloth.light);
    }else if(stageKey==='changban'){
      fill('M10 5 L8 1 L13 3 L18 2 L20 .8 L21 6Z','#a78456');
    }else if(stageKey==='shiting'){
      fill('M15 4 Q12 -1 8 0 L6 4 L9 3 L7 6Z',cloth.light);
    }else if(stageKey==='dingjun'){
      fill('M9 6 Q5 6 3 11 L7 10 L5 14 Q11 11 12 7Z',cloth.light);
    }else{
      fill('M15 3 Q10 -1 5 2 L2 6 L6 5 L4 8 Q11 7 15 3Z',silver?'#f4efe3':'#b75844');
    }
    line('M10 8 L22 6.5',silver?'#f1dec2':'#d4ad64',1);
  }else{
    fill('M10 9 Q9 5 13 4 L19 3 L22 6 L22 8 L14 8 L12 13 L10 13Z','#3e3432');
    if(stageKey==='camp'){
      fill('M11 6 L12.5 2 Q13.5 .3 15 .5 L19 1.4 L20.5 5.6Z','#ba9057');
      line('M14 2 L13.3 5 M16.8 2 L16 5 M9.5 5.3 L22.3 4.6','#efcb88',.8);
      line('M11 6 L21 5.5','#ffe09b',1.2);
    }else if(stageKey==='bailang'){
      fill('M8 8 Q8 2 15 2 Q19 1 22 5 L23 8 Q15 6 8 10Z','#b69876');
      fill('M12 4 Q6 3 4 0 Q10 0 14 3Z','#5b4939');
    }else if(stageKey==='jiange'){
      fill('M10 7 L10 2 L15 3 L17 0 L20 1 L22 6Z','#414857');
      line('M11 6 L21 5 M16 1.5 L17 5','#d3bd8b',1);
    }else if(stageKey==='jingxian'){
      fill('M8 7 L13 4 L21 5 L22 7 L13 7 L9 9 L5 13 L6 8Z',cloth.base);
    }else if(stageKey==='nanzhong'){
      fill('M8 7 Q10 2 15 3 L21 4 L23 7 L15 7 L10 9Z','#9b713f');
      line('M10 6 L13 5 L15 6 L17 4 L20 5','#e4c788',1);
    }else if(stageKey==='jieting'){
      fill('M9 7 Q9 2 13 2 L20 3 L22 6 L14 6 L8 10 L5 9Z',cloth.base);
    }else if(stageKey==='wuzhang'){
      fill('M9 7 L10 2 L13 3 L14 .5 L20 1 L22 7Z','#35313e');
      line('M10 6 L21 5 M15 2 L15 5','#aa9c99',.8);
    }else if(stageKey==='pass'){
      fill('M10 6 L10 3 L13 3 L13 1 L18 1 L21 4 L21 6Z','#38383c');
      line('M10 6 L21 5.5','#c4a16d',1);
    }else{
      fill('M9 6 L10 2 Q15 -.5 20 2 L21 6 L17 5 L13 7Z','#655144');
      line('M10 3 Q15 2 19 3','#e8c99e',1);
    }
    if(stageKey!=='pursuit')fill('M14 13.2 Q17 15.3 21 13 L20 15.6 L17 18 L15 16Z','#493931');
  }
  c.save();c.translate(22,21);c.rotate(step*.05);
  if(priest){
    line('M1 10 L4 -16 L7 -18','#69462b',1.8);
    oval(c,6,-18,1.6,1.6,'#ebc270');
    fill('M4 -14 L8 -13 L7 -7 L3.5 -8Z','#f4d67b');
    line('M5 -12 L6.5 -11 L5 -9','#a44b37',.7);
  }else if(stageKey==='xiapi'){
    line('M-4 13 L9 -16','#734c37',1.6);
    fill('M7 -12 L11 -20 L10 -13 L8 -10Z M7 -10 Q12 -11 11 -16 Q16 -11 8 -8Z','#d7dfd8');
    line('M6 -9 L10 -8','#d6ab62',1);
  }else if(['tongguan','changban','jieqiao'].includes(stageKey)){
    line('M-4 13 L8 -14','#695047',1.5);
    fill('M6 -12 L8 -17 L11 -20 L10 -14 L8 -11Z','#f0eeea');
    fill('M7 -12 Q4 -10 3 -6 L6 -8 L5 -5 L9 -11Z','#b75644');
  }else if(['dingjun','shiting','bailang','chencang','xiangping'].includes(stageKey)){
    line('M1 -11 Q13 -2 7 10','#ad804a',1.8);
    line('M1 -11 L2 -1 L7 10','#e4ceab',.65);
    line('M-1 1 L11 -3','#d8cbb3',.9);
  }else if(stageKey==='nanzhong'){
    line('M-3 9 L8 -13','#694b34',2.1);
    fill('M4 -13 L7 -17 L11 -17 L14 -14 L12 -10 L8 -9Z','#a89576');
    line('M6 -14 L8 -15.5 L11 -15.5','#d8c3a1',1);
  }else if(stageKey==='jingxian'){
    fill('M0 1 L5 -10 L10 -14 Q11 -8 7 -5 L3 0Z','#bfc9b9');
    line('M-1 -1 L4 1','#a38754',1.4);
  }else if(stageKey==='fancheng'){
    fill('M0 -7 L9 -8 L12 -5 L10 3 L6 7 L0 3 L-2 -3Z','#b79a65');
    fill('M1 -5 L8 -6 L10 -4 L8 2 L6 4 L2 2Z','#455773');
    line('M4 -4 L7 1 M7 -4 L4 1','#b9bbc0',.9);
  }else if(stageKey==='jieting'){
    fill('M-1 -2 L6 -9 L9 -6 L2 1Z','#d3b887');
    line('M1 -3 L6 -7 M2 -2 L7 -6','#896848',.7);
  }else if(stageKey==='wuzhang'){
    line('M0 2 L5 -6','#78593c',1.3);
    fill('M4 -4 Q0 -8 2 -12 L5 -10 Q5 -15 8 -16 L9 -12 L12 -14 Q13 -8 6 -4Z','#d9d6c7');
    line('M5 -5 L8 -12','#969589',.8);
  }else if(stageKey==='keep'){
    line('M-3 11 L8 -14','#6e513d',1.5);
    fill('M7 -11 L8 -19 L10 -16 L9 -13 L13 -15 Q12 -9 7 -9Z','#d5d8c9');
  }else{
    fill('M1 -1 L11 -13 L12 -16 L12 -11 L3 .8Z','#d3d9d4');
    line('M-.5 -2 L4 1','#d5ad61',1.5);
  }
  c.restore();
  fill('M17 17 L20 16.5 L21.5 19.5 L24.5 19 L25 21.5 Q21 23 18.5 21Z',cloth.light);
  oval(c,24.7,20.2,1.7,1.5,'#e7bd93');
}

function paintPredator(c,id,phase,pose){
  const step=Math.sin(phase),tiger=id==='tiger',aim=pose==='aim',leap=pose==='leap';
  const fill=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))};
  const line=(d,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.stroke(new Path2D(d))};
  c.save();c.lineCap='round';c.lineJoin='round';
  oval(c,18,33,leap?10:14,1.8,'rgba(58,45,32,.2)');
  c.translate(0,leap?-4:-Math.abs(step)*.9);
  if(tiger){
    if(aim){c.translate(0,7);c.scale(1,.80)}
    c.save();c.translate(9,22);c.rotate(step*.12+(leap?.26:0));
    line('M1 1 Q-6 1 -6 -5 Q-5 -10 -8 -11','#58402f',2.8);
    line('M1 1 Q-5 1 -6 -4','#bb773f',2);c.restore();
  }
  const paws=tiger?[10,23,13,26]:[7,20,11,25];
  for(const [i,x] of paws.entries()){
    if(!tiger&&aim&&i===3)continue;
    c.save();c.translate(x,24);
    const front=i%2===1;
    const angle=leap?(front?-.93:.9):((i===1||i===2)?1:-1)*step*.36;
    c.rotate(angle);
    fill(tiger?'M-2 -1 L2 -1 L1.5 4 L.5 6 L3.5 7.2 L4 8.7 L-.8 9 L-2 7 L-1.2 3Z':'M-3 -2 L2.4 -1 L2 5 L3.8 7 L3.7 9 L-2.6 9 L-3.2 7 L-2.5 4Z',tiger?(i<2?'#975831':'#c0874b'):(i<2?'#392e2a':'#52433b'));
    if(tiger)line('M-1 2 L1.2 2.8','#5c4232',1.15);
    c.restore();
  }
  if(tiger){
    fill('M6 22 Q7 16 13 17 L19 18 Q22 15 27 16 L30 20 L29 26 L24 29 L20 26 Q16 28 11 26 L8 29 Q5 27 6 22Z','#ca8747');
    fill('M11 24 Q15 26 20 24 L24 25 L25 28 L20 26 Q15 28 11 26Z','#e9c598');
    fill('M10 18 L12 18 L12 22Z M15 17.6 L17.5 18 L16.3 23Z M21 17 L23 16.5 L21.2 21.5Z','#554033');
    oval(c,25,14.9,2.35,2.5,'#4b392e');oval(c,30,15.1,1.8,2.1,'#544034');
    fill('M23 17 Q24 14 28 14.7 Q32 15 32.7 18.6 L35 20 L35 22.5 L32 24 L29 23.8 L27 27 L24 25 L23 26 L22 22Z','#da9954');
    fill('M24.2 21 L27.4 22 L29 20.5 L32 20.5 L34.8 21.3 L33 23.4 L29.8 23.8 L27 26 L25.6 24.5Z','#f1dbb3');
    fill('M25 16 L29 16.8 L26 17.6Z M23 18.6 L26.6 19.6 L24 20.5Z M28 18.2 L31.4 18.2 L30 19.5Z','#4f392b');
    oval(c,31,19.6,.75,.68,'#302921');oval(c,34.1,20.9,1.2,.8,'#54392b');
  }else{
    fill('M3 22 Q4 16 11 16 Q15 11 20 12 Q25 12 28 17 L30 22 L26 27 Q22 30 17 27 Q10 29 6 27 L3 26Z','#493d39');
    fill('M5 21 Q8 15 13 16 Q17 11 21 13 L23 15 L20 14.8 L19 17 L16 16 L12 19 L9 18Z','#63534a');
    oval(c,23.6,13,2.9,2.8,'#322c2a');oval(c,24,13,1.35,1.4,'#857269');
    oval(c,29.6,13.2,2.3,2.5,'#392f2c');
    fill('M21 17 Q22 12.5 27 13.3 Q32 13 33 18 L35 20 L34.6 22.5 L32 24.2 L29 23.6 L26 27 L23 26Z','#52443c');
    fill('M28 20 Q30 18.5 32 19 L35 20 L34.5 22.6 L31 23 L28 22Z','#ad8b6c');
    fill('M20 23 Q23 25 25 23 L27 21 L26 25.5 L23.5 27Z','#ccb699');
    oval(c,30.7,17.9,.88,.73,'#242222');oval(c,34.2,20.2,1.35,1,'#2c2724');
    if(aim){
      fill('M21 24 Q22 22 25 21 L26.5 16 Q27.8 14.3 30 15.7 L31 18 L29 23 L25 26 L22 26Z','#6c594c');
      line('M27 16 L27.2 14.5 M28.7 15.7 L29 14.3 M30 16.2 L30.6 15','#dcc5a3',.72);
    }
  }
  c.restore();
}

function paintWildBeast(c,id,phase){
  if(id==='tiger'||id==='bear'){paintPredator(c,id,phase);return}
  const stride=Math.sin(phase);
  const fill=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))};
  c.save();c.lineJoin='round';c.lineCap='round';
  oval(c,18,33,13,2,'rgba(58,45,32,.19)');
  if(id==='snake'){
    const spine=new Path2D();
    // Taper the tail and widen the middle; a travelling bend runs from neck to tip.
    const flank=[];
    for(let i=0;i<=28;i++){
      const t=i/28,x=2+28*t,y=30-4*t+Math.sin(t*8-phase)*3.3*(1-t*.55);
      const r=.22+1.85*Math.sin(Math.PI*t*.88);
      if(!i)spine.moveTo(x,y-r);else spine.lineTo(x,y-r);
      flank.push([x,y+r]);
    }
    for(const [x,y] of flank.reverse())spine.lineTo(x,y);
    spine.closePath();c.fillStyle='#68754c';c.fill(spine);c.strokeStyle='#424b37';c.lineWidth=.75;c.stroke(spine);
    for(const t of [.36,.57,.74]){
      const y=30-4*t+Math.sin(t*8-phase)*3.3*(1-t*.55);
      oval(c,2+28*t,y-.4,1.05,.78,'#b9aa73',.48);
    }
    c.translate(0,Math.sin(8-phase)*1.48);
    fill('M27 26 Q27 23 30 23 L34 24 L35 26 L32 27.5 L28 27.3Z','#586747');
    fill('M29 26 L34.8 25.6 L32 27.4 L29 27.1Z','#c0b48a');
    oval(c,32,24.8,.92,.82,'#2c3023');
  }else{
    const boar=id==='boar';
    for(const [i,x] of [10,23,12,25].entries()){
      c.save();c.translate(x,26);c.rotate((i===1||i===2?1:-1)*stride*.46);
      fill('M-2 -2 L2 -2 L1.3 2 L.5 5 L2.5 6.5 L-1 7 L-2 5 L-1 2Z',i<2?'#55463c':boar?'#725749':'#655d52');
      c.restore();
    }
    c.translate(0,-Math.abs(stride)*1.1);
    if(boar){
      fill('M6 21 Q2 20 2 16 Q0 20 2 22 L6 24Z','#594239');
      fill('M4 23 Q4 18 9 17 L11 14 L13 15 L15 12 L17 14 L20 13 L24 16 Q29 16 31 22 L35 23 L35 26 L31 28 L25 27 L23 29 L11 29 Q5 29 4 25Z','#785747');
      fill('M6 21 Q11 16 18 16 L22 18 L21 21 L18 19 L16 21 L13 19 L10 21Z','#a27a5b');
      fill('M23 19 L22 13 L27 16 L27 20Z','#593f35');
      fill('M29 25 L31 26 L33 23 Q33 28.5 29 28Z','#e5d4aa');
      fill('M32 22.5 L35 22.8 L35.5 25 L33.7 26 L31.5 24.6Z','#a77f68');
      oval(c,28.7,21.6,.9,.9,'#29221f');
    }else{
      fill('M11 23 Q6 23 1 17 L1 21 L0 19 Q1 27 8 28 L13 26Z','#685f54');
      fill('M7 23 Q9 19 14 20 L21 20 L23 16 L26 16 L26 12 L29 15 L31 14 L32 19 L35.5 20.8 L34.8 23 L30 24 L28 28 L26 26 L24 28 L23 25 Q18 28 12 26 L9 29 L6 28Z','#827d70');
      fill('M10 22 Q16 19 22 21 L26 18 L27 20 L24 23 L17 23 L13 24Z','#a29d8a');
      fill('M24 24 L27 21 L29 22 L35 21.7 L31 24 L28 24 L27 27Z','#d1c3a4');
      fill('M27 16 L27.3 14 L29 16.2Z','#56493e');
      oval(c,31,19.7,.9,.77,'#312a25');oval(c,35,21.2,.7,.7,'#423a31');
    }
  }
  c.restore();
}

function paintWarTransport(c,id,phase,colors){
  const step=Math.sin(phase),elephant=id==='elephant';
  const ink='#493827',brass='#bb9150';
  function shape(d,color){
    const p=new Path2D(d);c.fillStyle=color;c.fill(p);c.strokeStyle=ink;c.lineWidth=.8;c.stroke(p);
  }
  function line(d,color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))}
  function wash(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
  function shaded(top,bottom,y1,y2){
    const g=c.createLinearGradient(0,y1,0,y2);g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
  }
  c.save();c.lineJoin='round';c.lineCap='round';shadow(c,33,41,elephant?20:22);
  for(const [x,side,far] of (elephant?[[19,1,true],[43,-1,true],[15,-1,false],[39,1,false]]:[[40,1,true],[51,-1,true],[37,-1,false],[49,1,false]])){
    const toe=x+side*step*(elephant?2:3.6),floor=41-(far?1.4:0)-Math.max(0,-side*Math.cos(phase))*(elephant?1:2);
    const knee=x+(toe-x)*.48+(elephant?0:side);
    if(elephant){
      shape(`M${x-3} 27 Q${x-3.6} 31 ${knee-2.4} 35 L${toe-2.7} ${floor-1} Q${toe-2} ${floor+1} ${toe+3.5} ${floor} L${toe+3.3} ${floor-2} Q${knee+1.8} 34 ${x+3.5} 28Z`,far?'#665f54':'#968a77');
      if(!far){line(`M${knee-1.5} 35 q1 .7 3 .2`,'#71685b',.65);for(const k of [0,1.8])oval(c,toe+k,floor-.8,.7,.65,'#c0ae8f')}
    }else{
      shape(`M${x-2.3} 28 Q${x+3} 27 ${knee+1.3} 34 L${toe+.5} ${floor-2.2} l1.6 1.1 -2.8 .4 L${knee-1.3} 35Z`,far?'#906d50':'#ca9f72');
      shape(`M${toe-.8} ${floor-2} l2.2 -.2 1.4 2 -3.9 .2Z`,'#564537');
    }
  }
  c.translate(0,-Math.abs(step)*(elephant?.5:.8));
  const riderX=elephant?26:17,riderY=elephant?11:17;
  if(elephant){
    shape('M10 25 Q9 15 19 14 Q32 11 43 16 L49 20 L47 30 Q37 35 23 33 Q13 34 10 28Z',shaded('#b4a893','#797263',15,34));
    line('M11 20 Q8 23 8 33 l-2 3','#685d4e',1.5);
    shape('M18 15 L38 15 L39 28 L35 30 L18 27Z',colors.base);
    line('M19 24 L35 27 L37 25',brass,1.7);
    wash('M20 17 L35 17 L35 25 L21 23Z',colors.shadow);
    shape('M23 19 L26 20 L28 18 L30 21 L33 21 L28 24Z',brass);
    for(const x of [21,25,29,33])line(`M${x} ${27+(x-21)*.16} l-.3 2`,'#c49a57',1);
    shape('M38 17 Q42 12 51 15 Q57 17 57 24 Q56 32 61 33 Q64 33 64 29 Q67 37 60 38 Q53 38 51 27 L43 28Z','#a49a86');
    shape('M40 17 Q48 14 50 19 Q51 24 44 29 Q39 28 38 22Z',shaded('#ac9c86','#776f60',16,28));
    line('M40 20 Q43 16 47 18 M41 24 Q42 26 44 26 M56 28 l-2.4 .9 M57 30 l-2 .8','#756957',.7);
    wash('M43 15 L49 14 L55 17 L55 20 L51 19 L49 21 L47 17Z',colors.base);
    line('M45 15 L50 16 L54 18','#ddbd78',1);
    shape('M53 26 Q56 31 61 27 Q58 33 54 30Z','#cdb68f');
    shape('M50.8 25.4 Q54 30.8 59.3 28.4 Q56 34 52.6 30.4Z','#f0dcb4');
    line('M57.5 32 Q58.5 33 59.5 32.6 M59.2 34.4 Q60.5 35 61.4 34.3','#887964',.65);
    line('M45 15 L54 17 L55 21',brass,1.6);
    oval(c,53,21.2,1,.9,ink);
    shape('M16 12 L38 12 L37 17 L17 17Z','#775334');
    line('M17 13 V5 M37 13 V5',ink,1.2);
  }else{
    shape('M32 28 Q31 23 36 22 Q40 21 45 23 Q48 22 50 18 L52 15 L52 12 L55 15 L58 13 L57.7 17 Q59 18 60 20 L64 22 L63.5 24.6 Q62 26 59.8 24.8 L56 23.6 Q54 25 53 29 Q51 34 46 32 Q42 34 37 32 Q33 33 32 28Z',shaded('#f1cea1','#ae825a',19,34));
    wash('M33 26 Q34 21 40 23 Q35 24 35 28 L36 30 Q33 30 33 26Z','#e1bd91');
    wash('M45 24 Q48 23 52 19 Q51 24 48 26 L46 31 L43 31 Q45 28 45 24Z','#b18661');
    shape('M46 24 L50 17 L53 16 L54 17 L51 20 L50 25Z','#7c6045');
    shape('M34 23 Q30 21 29 26 Q28 30 26 31 Q29 32 31 29 L30 32 Q34 29 34 23Z','#75523b');
    oval(c,57.5,19.7,.85,.85,ink);oval(c,62.4,22.8,.64,.42,ink);
    shape('M37 22 L44 22.5 L45 28 L42 29.5 L37 27Z',colors.base);
    line('M38 26 L42 28 L44 27',brass,.85);
    line('M53 18 L58 22 L61 21 M49 23 L51 29 L48 31','#634732',1.6);
    oval(c,50.4,28.8,1.1,1,brass);
    line('M47 23 L50 30 M59 21 L60 24 L44 29 L23 25','#735138',1);
    line('M15 32 L49 29','#986f43',2);
    line('M11 25 L10 8','#695036',1.4);
    shape('M10 8 L16 9 L14 11 L16 12 L10.3 11.3Z',colors.base);
    oval(c,10,7.5,1.1,1.2,brass);
  }
  c.save();c.translate(riderX,riderY);
  shape('M-3 3 Q0 1 3 3 L5 11 L-5 11Z',colors.base);
  wash('M-3 4 L0 5 L3 4 L3 8 L-3 8Z','#595449');
  line('M-2.6 5.5 L2.5 5.7 M-2.7 7 L2.7 7.3','#a79878',.65);
  shape('M-3 -1 Q-4 -5 1 -5 L4 -3 L4 0 L5 1 L2 3 L-1 3Z','#d7ab77');
  shape('M-4 -2 Q-4 -7 0 -7 Q4 -7 4 -3 L6 -2Z',colors.shadow);
  wash('M-3.5 -3.5 Q-3 -6.4 -.5 -6.3 L-1.3 -3.6Z',colors.light);
  line('M-4 -2.5 L4 -3',brass,.85);oval(c,2.6,-.8,.5,.58,ink);
  line('M1 5 L5 7 L9 6','#b88f65',1.6);
  c.restore();
  if(elephant){
    shape('M13 6 Q19 3 26 1 Q32 2 40 6 L39 7 L14 7Z',shaded(colors.light,colors.shadow,1,7));
    line('M26 2 L20 5.7 M26 2 L32 5.7 M14 6 L39 6',brass,.75);
    line('M17 13 L37 13 M20 13 V10 M33 13 V10',brass,1.2);
  }else{
    line('M26 23 Q41 28 59 22 M25.5 24 Q42 29.2 60 23','#6b4b33',.65);
    shape('M5 25 L26 25 L29 29 L25 35 L7 34Z','#997047');
    wash('M6 27 L25 27 L24 32 L8 32Z','#7c5035');
    line('M7 28 L24 28 M8 30 L24 30','#b38250',.7);
    line('M7 26 L8 32 M23 26 L22 33','#504b41',1.5);
    for(const x of [7,23])oval(c,x,26.6,.65,.65,brass);
    line('M6 25.5 L25 25.5',brass,1.4);oval(c,13,34.5,6.8,6.8,ink);oval(c,13,34.5,5.7,5.7,'#b18958');oval(c,13,34.5,4.6,4.6,'#5e4735');
    c.save();c.translate(13,34.5);c.rotate(phase);
    for(let i=0;i<4;i++){line('M-4.8 0 H4.8','#c29863',1);c.rotate(Math.PI/4)}
    c.restore();oval(c,13,34.5,1.5,1.5,brass);
  }
  c.restore();
}
function unitFrames(scene,id,key,paint){
  const rider=id===8||id===22;
  const transport=id==='chariot'||id==='elephant';
  for(let frame=-1;frame<WALK_FRAMES;frame++){
    paintTexture(scene,frame<0?key:key+'walk'+frame,transport?136:rider?100:72,transport||rider?96:80,(c,p)=>{
      c.scale(2,2);
      paint(c,p,frame<0?0:TAU*frame/WALK_FRAMES,frame);
    });
  }
}

// One foot from heel strike through toe-off and recovery. Each row gives
// ankle travel, ankle lift and foot pitch; the opposite foot leads by half a cycle.
const skeletonStride=[
  [3.6,.15,-.24],[2.7,0,-.08],[1.6,0,0],[.4,0,0],[-.8,0,0],[-2,.3,.10],
  [-3.2,.9,.27],[-3.6,2,.42],[-2.4,3.1,.43],[.1,3.5,.22],[2.3,2.6,-.04],[3.5,1.3,-.22]
];
function skeletonSoldier(c,id,phase,boss,rise=1,walkFrame=-1){
  const step=Math.sin(phase),buried=1-rise,ink='#48413a',bone='#e8d9b3';
  const shield=id===10,lance=id===11;
  function path(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
  function stroke(d,color,w){c.lineWidth=w;c.strokeStyle=color;c.stroke(new Path2D(d))}
  // A long bone narrows at the shaft and flares at the joint.
  function shaft(x,y,tx,ty,w,shade){
    c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x));
    const len=Math.hypot(tx-x,ty-y);
    path(`M0 ${-w} Q${len*.4} ${-w*.35} ${len-.8} ${-w} L${len+.35} 0 L${len-.4} ${w} Q${len*.45} ${w*.3} 0 ${w*.8} L-.6 0Z`,shade);
    c.restore();
  }
  c.save();c.lineCap='round';c.lineJoin='round';
  if(buried){
    oval(c,18,34,11,2.2,'#584f43');
    const grip=Math.sin(Math.min(1,rise*2.6)*Math.PI/2)*(1-Math.max(0,rise-.65)/.35);
    for(const x of [7,28]){
      oval(c,x,34-grip,2.6,1.6*grip+.1,bone);
      stroke(`M${x-1} 34 l0 ${-2.6*grip} M${x+1} 34 l0 ${-2*grip}`,'#cbbd9d',1);
    }
    c.beginPath();c.rect(0,0,36,34);c.clip();
  }else shadow(c,18,34,7);
  const walking=walkFrame>=0;
  const weightDrop=walking?-.28+.22*Math.sin(2*phase+.5):0;
  const hipY=walking?21.8:23;
  c.translate(0,buried*30+weightDrop);
  const darkBone='#978c78',midBone='#beb29a',lightBone='#d8ccb3';
  for(const side of [1,-1]){
    const [travel,lift,pitch]=walkFrame<0?[0,0,0]:skeletonStride[(walkFrame+(side===1?6:0))%12];
    const x=18+side*2.7;
    const heel=x+side*(walking?1.6:2.9)+travel*.65;
    const ankle=33-lift*.70-(side===1?.75:0)-weightDrop;
    // Solve the knee forward so the femur and shin fold as the heel lifts.
    const dx=heel-x,dy=ankle-hipY,d=Math.hypot(dx,dy);
    const bend=Math.sqrt(Math.max(0,6.1*6.1-d*d/4));
    const kneeOffset=walking?Math.min(bend,1.25+.84*lift):bend;
    const knee=x+dx*.5+kneeOffset*dy/d,kneeY=hipY+dy*.5-kneeOffset*dx/d;
    const shade=side===1?'#c3b69c':lightBone;
    stroke(`M${x} ${hipY} L${knee} ${kneeY} L${heel} ${ankle}`,'#635e52',2.7);
    shaft(x,hipY,knee,kneeY,1.45,shade);shaft(knee,kneeY,heel,ankle,1.18,shade);
    c.save();c.translate(heel,ankle);c.rotate(pitch);
    path('M-1 -1 L1 -1 l2.5 1.4 -.5 1 -4.2 -.1Z',shade);c.restore();
  }
  if(walking)c.scale(1,hipY/23);
  // Leave dark openings between paired ribs; the sternum turns toward the viewer.
  path('M14 11.8 L18 13 L22 11.8 Q24 14 22 17.6 L19 20 L16 19.5 Q12 17 13 13Z','#544f45');
  shaft(17,10.6,18,22.4,1.05,darkBone);
  for(const [y,w] of [[13.3,4.4],[15.4,4.6],[17.4,3.9],[19.1,2.9]]){
    stroke(`M${18.6-w} ${y-.8} Q${15.4} ${y+1.4} 18.9 ${y+1.1}`,midBone,1.1);
    stroke(`M${19+w} ${y-1} Q22 ${y+.8} 19.1 ${y+1.1}`,lightBone,1);
  }
  shaft(19,13.1,19,18.7,.8,lightBone);
  path('M13.4 20.9 L16.3 21.2 L18.2 23.2 L20.4 21.6 L22.5 21 L22 24.1 L20.2 25.3 L18.6 24.5 L16.4 25.5 L14.5 24.1Z',midBone);
  const hand=22+Math.min(6,buried*18),raised=Math.sin(Math.PI*rise);
  shaft(13.6,12.9,9-raised,18.5,1.3,midBone);shaft(9-raised,18.5,6-raised*2,hand,1,lightBone);
  shaft(22.7,12.5,25,18.3,1.25,darkBone);shaft(25,18.3,29,hand-2,1,midBone);
  path('M12.8 13 Q14 10.8 16.3 11.8 L18.1 13.1 L17.4 14.1 L14 13.5Z',lightBone);
  // Three-quarter skull: broad temple, recessed orbit, projecting cheek and narrow jaw.
  path('M15.1 6.5 Q14.8 3.3 17.4 2.2 Q20.6 .9 23 2.9 L24.2 5.2 L23.8 6.4 L24.8 7.9 L23.5 8.5 L23.4 10.3 L21.4 11.8 L18.6 11.4 L17.6 9.4 L15.8 8.8Z',midBone);
  path('M15.9 5.6 Q16 1.9 20.1 2 Q22.7 2.2 23.3 4.9 L20.4 5.6 L18.6 5.2 L17.4 7.3Z',lightBone);
  path('M17.9 6 L20.8 6.1 L20.2 7.8 L18.6 8.1 L17.8 7.4Z M22 5.8 L23.7 5.5 L23.4 7 L22.3 7.4Z M21.6 7.5 L22.1 8.8 L20.9 8.9Z',ink);
  path('M16.6 8 L18.2 8.6 L20.4 8.2 L19.5 9.3 L18.5 9.5 L19.3 10.6 L22.9 9.8 L21.6 11.3 L19 11.1Z','#887c69');
  if(shield||boss){
    path('M14 6.1 L14.7 3 L17.2 1.1 L21.4 .7 L23.7 2.1 L24.6 4.2 L19.4 4.8 L16 6.6 L15.9 9 L14.4 8Z',boss?'#665844':'#535b58');
    stroke('M14.6 6 Q18.6 3.9 24.3 4',boss?'#b39966':'#92958a',.85);
    path('M2.6 17.3 L7.8 15.6 L12 17.8 L11.2 24.8 L8.1 28.8 L5.4 27.8 L2.3 24Z','#414742');
    stroke('M3.5 18 L7.7 16.8 L10.9 18.5 L10 24.7 L7.8 27.5',boss?'#a58b60':'#847f6d',1);
    path('M7.6 19.2 L9 21.6 L7.7 24.5 L6.1 22.3Z','#8e8d7b');
  }
  if(boss){
    path('M11 12.3 L14.1 10.4 L17.5 12.2 L16.4 15 L12.4 15.3 L10 14.3Z M21.4 12 L24 10.8 L26.9 13.7 L23.1 14.8Z','#675d4e');
    stroke('M11.2 13.7 L14.1 14.5 L16.4 13.8 M23 13.7 L25.8 13.1','#b39a70',.8);
    path('M14.4 20 L21.3 20.4 L21.7 22 L16.1 22 L13 28.9 L12 27.5 L11 28Z','#795443');
  }
  c.translate(29,hand-2);c.rotate(buried*.55+step*.08);
  if(lance){
    stroke('M-2 10 L3 -14','#735e48',1.5);path('M2 -13 L5 -19 L5 -13 L3 -10Z','#c5c7b9');
  }else{
    path(boss?'M0 0 L0 -13 L6 -18 L5 -7 L2 0Z':'M0 0 L1 -9 L5 -13 L4 -5 L2 0Z','#c4c3ac');
    stroke('M-2 0 L3 1','#9d8158',1.5);
  }
  c.restore();
}
const skeletonRiseFrames=12;
function enemyTexture(scene,stageKey,id,boss=false){
  const beast=wildBeasts[id];
  const key=beast?'wild-'+id:'man-'+stageKey+'-'+(boss?'boss':id);
  if(!scene.textures.exists(key)){
    unitFrames(scene,id,key,(c,p,phase,frame)=>{
      if(id==='chariot'||id==='elephant')paintWarTransport(c,id,phase,campaigns[stageKey].colors);
      else if(stageKey==='ossuary')skeletonSoldier(c,id,phase,boss,1,frame);
      else if(beast)paintWildBeast(c,id,phase);
      else if(boss)campaignGeneral(c,stageKey,phase);
      else miniature(c,p,id,phase,0,null,0,'',campaigns[stageKey].colors);
    });
    if(stageKey==='ossuary'){
      for(let i=0;i<skeletonRiseFrames;i++)paintTexture(scene,key+'rise'+i,72,80,c=>{
        c.scale(2,2);skeletonSoldier(c,id,0,boss,i/skeletonRiseFrames);
      });
    }
    if(beast?.move){
      for(const pose of id==='tiger'?['aim','leap']:['aim']){
        paintTexture(scene,key+pose,72,80,c=>{c.scale(2,2);paintPredator(c,id,0,pose)});
      }
    }
  }
  return key;
}

function makeArt(scene){
  const theme=getComputedStyle(document.documentElement);
  const rankColors=[0,1,2,3].map(q=>theme.getPropertyValue('--tier-'+q).trim());
  paintTexture(scene,'loot-coffer',28,24,(c,p)=>{
    p([[2,8],[8,3],[25,6],[26,16],[19,21],[2,17]],'#845431');
    p([[2,8],[8,3],[25,6],[19,12]],'#ebbd62');
    p([[2,10],[19,14],[26,9],[26,12],[19,17],[2,13]],'#d69d40');
    c.fillStyle='#ffe4a2';c.fillRect(10,11,4,6);
  });
  paintTexture(scene,'silver-coin',32,26,c=>{
    oval(c,16,21,11,2.7,'rgba(68,45,31,.28)');
    const face=new Path2D('M5 14 Q4 10 8 7 L13 5 Q19 4 24 7 Q28 9 27 13 L25 17 Q22 21 15 21 Q7 20 5 14 Z');
    c.fillStyle='#59564f';c.fill(face);
    c.lineWidth=1.3;c.strokeStyle='#43382e';c.stroke(face);

    const rim=new Path2D('M5 12 Q5 8 9 6 L15 4 Q21 4 25 7 Q28 10 25 14 L21 17 Q16 19 10 17 Q6 16 5 12 Z');
    c.fillStyle='#d6d1c3';c.fill(rim);
    c.strokeStyle='#51463b';c.stroke(rim);
    c.fillStyle='#a6a79c';
    c.fill(new Path2D('M8 12 Q8 8 14 7 Q20 5 24 9 Q24 12 20 15 Q16 17 11 15 Z'));
    c.lineCap='round';c.lineWidth=1;c.strokeStyle='#eee7d6';
    c.stroke(new Path2D('M8 10 Q11 6 17 6'));
    c.strokeStyle='#62635b';
    c.stroke(new Path2D('M13 15 L16 7 M16 8 Q19 9 21 8 L20 11 Q18 12 15 11'));
  });
  paintTexture(scene,'dukang-wine-jar',72,70,c=>{
    c.scale(2,2);
    c.lineJoin='round';c.lineCap='round';
    const fill=(path,color)=>{c.fillStyle=color;c.fill(new Path2D(path))};
    const stroke=(path,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))};
    oval(c,18,31.6,12.5,2.1,'rgba(68,45,31,.3)');
    const body='M12 9 L24 9 L23 12 Q31 15 31 21 Q31 26 26 30 Q23 33 18 33 Q11 33 8 29 Q3 24 5.5 18 Q7 14 13 12 Z';
    const glaze=c.createLinearGradient(5,15,30,24);
    glaze.addColorStop(0,'#e4a566');glaze.addColorStop(.32,'#ad6339');
    glaze.addColorStop(.72,'#804326');glaze.addColorStop(1,'#542d22');
    fill(body,glaze);stroke(body,'#493027',1.4);
    stroke('M7.5 19 Q8 16.7 10.5 15.6','#f4c48b',1.3);
    stroke('M12.5 30 Q18 33 24 29.8','#c38251',1);
    // A red cloth seal and straw binding give the jar its silhouette at pickup size.
    fill('M10 5 Q18 1 25 4.5 L28 10 L24 9.2 L22 11 L17 9 L12 10 L8.3 9 Z','#a73129');
    oval(c,17.7,5.1,7.2,2.2,'#d84e38');
    stroke('M11.9 9.5 Q17.5 11 24.1 9.3','#573527',2.8);
    stroke('M11.9 9.1 Q17.5 10.6 24.1 9','#e4ba6d',1.4);
    fill('M23.1 9.4 Q26 10 28.7 14.5 L26.5 14 L26.6 16 Q24 14 23.1 9.4Z','#c3402e');
    const label='M18.4 13 L26.1 20.5 L18.4 28 L10.5 20.5 Z';
    fill(label,'#9c2c22');stroke(label,'#efbf75',.8);
    c.fillStyle='#ffe4a2';c.font='bold 9px serif';c.textAlign='center';c.textBaseline='middle';
    c.fillText('酒',18.3,20.8);
  });
  paintTexture(scene,'dust-wisp',48,24,c=>{
    const haze=c.createLinearGradient(0,3,0,23);
    haze.addColorStop(0,'rgba(255,237,202,.92)');
    haze.addColorStop(.62,'rgba(233,208,172,.76)');
    haze.addColorStop(1,'rgba(168,139,111,.18)');
    c.fillStyle=haze;c.fill(new Path2D('M2 18 Q9 19 14 14 Q12 9 18 8 Q20 2 26 4 Q32 4 33 10 Q39 7 41 13 Q45 13 46 17 Q42 21 34 19 Q28 23 23 19 Q18 22 15 18 Q8 22 2 18Z'));
  });
  for(const [type,id] of mercSkins.entries()){
    for(let q=0;q<4;q++){
      const key='man'+troopSkin(type,q);
      unitFrames(scene,id,key,(c,p,phase)=>{
        miniature(c,p,id,phase,q,rankColors[q],0,'mercenary');
      });
      if(type===medicId){
        for(const [frame,pose] of [['pour',1],['lower',.48]]){
          paintTexture(scene,key+frame,72,80,(c,p)=>{
            c.scale(2,2);miniature(c,p,id,0,q,rankColors[q],pose,'mercenary');
          });
        }
      }
    }
  }
  commanderTexture(scene,1);
}

// Saddle anchors in the eight independently drawn 160 x 110 atlas cells.
const MOUNT_WALK_FRAMES=8;
const MOUNT_STRIDE_DISTANCE=82;
const mountWalkSeats={
  taotie:[[72.9,53.6],[71.8,52.9],[72.1,52.3],[73.7,51.5],[72.6,53.3],[71.7,52.7],[72.0,52.3],[73.4,51.2]],
  qiongqi:[[80.0,58.1],[80.0,58.1],[80.0,57.1],[80.0,55.1],[80.0,55.6],[79.5,56.1],[79.5,55.1],[80.0,57.6]],
  taowu:[[74,56],[75,57],[73,55],[72,51],[73,51],[73,53],[74,55],[74,57]],
  hundun:[[84,38],[84,42],[84,44],[83,40],[84,38],[84,42],[84,45],[83,41]],
  qinglong:[[72,74],[72,73],[74,69],[68,75],[71,74],[71,72],[73,69],[71,73]],
  baihu:[[78,53],[78,54],[77,48],[76,53],[78,53],[78,54],[77,48],[77,54]],
  zhuque:[[91,71],[92,71],[93,65],[91,61],[93,58],[90,63],[91,68],[92,70]],
  xuanwu:[[61,46],[63,45],[63,46],[63,48],[61,47],[63,45],[63,46],[63,48]],
  bifang:[[78,57],[82,64],[79,59],[77,66],[81,63],[83,65],[79,59],[77,65]],
  jiuwei:[[98,67],[97,67],[97,65],[97,62],[98,63],[98,66],[98,66],[97,67]],
  zhulong:[[68,75],[71,73],[73,72],[71,72],[69,75],[70,72],[70,73],[70,73]],
};
// Cache a promoted uniform only once a commander reaches that level.
function commanderTexture(scene,level,mountId){
  const mount=mountId&&mountRoster.find(entry=>entry.id===mountId);
  const animal=mount&&scene.textures.exists('mount-'+mount.id)?scene.textures.get('mount-'+mount.id).getSourceImage():null;
  const rank=commanderForm(level),base='man'+commanders.banner.skin+(rank?'form'+rank:'')+(animal?'-'+mount.id:'');
  if(scene.textures.exists(base))return base;
  function frame(key,phase,swing=null,cloth=phase,walking=false,raise=0){
    paintTexture(scene,key,animal?164:112,animal?176:112,c=>{
      if(animal){
        const fit=Math.min(131/animal.width,86/animal.height);
        const w=animal.width*fit,h=animal.height*fit;
        const seatX=(164-w)/2+w*mount.x;
        let seatY=176*.85-h+h*mount.y;
        if(walking){
          const i=Math.round(phase*MOUNT_WALK_FRAMES/TAU)%MOUNT_WALK_FRAMES;
          const [sx,sy]=mountWalkSeats[mount.id][i];
          const sheet=scene.textures.get('mount-walk-'+mount.id).getSourceImage();
          let top=176*.85-104;
          if(mount.id==='zhuque'||mount.id==='bifang'){
            // The wing tips can pass below the belly without pushing the bird up.
            top=seatY-sy-2+1.2*Math.cos(phase);
          }
          c.drawImage(sheet,i%4*160,Math.floor(i/4)*110,160,110,seatX-sx,top,160,110);
          seatY=top+sy;
        }else c.drawImage(animal,(164-w)/2,176*.85-h,w,h);
        c.translate(seatX,seatY);
        oval(c,0,1,13,3.4,'#735239');
        c.translate(-56,-77);
      }
      c.scale(2,2);
      const seatedTravel=!!animal&&walking;
      bannerCommander(c,seatedTravel?0:phase,swing,seatedTravel?0:cloth,rank,walking&&!animal,raise,!!animal);
    });
  }
  frame(base,0);
  const frames=animal?MOUNT_WALK_FRAMES:WALK_FRAMES;
  scene.textures.get(base).movingSwing=(step,pose)=>{
    const key=base+'walk'+step+'swing'+pose;
    const phase=TAU*step/frames;
    if(!scene.textures.exists(key))frame(key,phase,commanderSwingAngles[pose],phase,true);
    return key;
  };
  for(let i=0;i<frames;i++){
    const phase=TAU*i/frames;
    frame(base+'walk'+i,phase,null,phase,true);
  }
  for(let i=0;i<COMMANDER_CLOTH_FRAMES;i++)frame(base+'cloth'+i,0,null,TAU*i/COMMANDER_CLOTH_FRAMES);
  for(let i=0;i<=8;i++)frame(base+'summon'+i,0,null,i*.25,false,i/8);
  commanderSwingAngles.forEach((angle,i)=>frame(base+'swing'+i,0,angle,i*.55));
  return base;
}
