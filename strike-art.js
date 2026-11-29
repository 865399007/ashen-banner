// Weapon accents use the wielder's world-space height so their footprint follows the sprite.
const strikeInks=[
  null,
  {shadow:0x397198,body:0x6cc5ee,light:0xdbf6ff},
  {shadow:0x674781,body:0xc395ef,light:0xf9e2ff},
  {shadow:0xad612b,body:0xffbd51,light:0xfff3c6}
];
function bladeRibbon(g,r,start,end,width,color){
  const points=[];
  for(let i=0;i<=14;i++){
    const t=start+(end-start)*i/14;
    points.push({x:Math.cos(t)*r,y:Math.sin(t)*r});
  }
  for(let i=14;i>=0;i--){
    const t=start+(end-start)*i/14,inner=r-width*Math.sin(Math.PI*i/14);
    points.push({x:Math.cos(t)*inner,y:Math.sin(t)*inner});
  }
  g.fillStyle(color).fillPoints(points,true);
}
function strikeShard(g,x,y,dx,dy,width,color){
  const length=Math.hypot(dx,dy),nx=-dy*width/length,ny=dx*width/length;
  g.fillStyle(color).fillPoints([{x,y},{x:x+dx*.38+nx,y:y+dy*.38+ny},
    {x:x+dx,y:y+dy},{x:x+dx*.38-nx,y:y+dy*.38-ny}],true);
}
function weaponAccent(scene,unit,x,y,angle,body,delay){
  const rank=unit.q,ink=strikeInks[rank],id=unit.id;
  const scale=body/30;
  const drawLayer=(layer)=>{
    const g=scene.add.graphics().setPosition(x,y).setDepth(1001).setRotation(angle);
    const color=layer===0?ink.body:layer===1?ink.light:ink.body;
    if(id===0||id===3||id===7||id===8){
      const radius=[14,0,0,18,0,0,0,10,20][id];
      const direction=layer===1?-1:1;
      g.setRotation(angle+direction*(layer===1?.65:-.35));
      const r=radius+layer*2;
      g.setPosition(x-r*scale*.65*Math.cos(angle),y-r*scale*.65*Math.sin(angle));
      bladeRibbon(g,r,-1.1,1.1,layer===0?4:2,color);
      if(id===7)bladeRibbon(g,r*.72,-1.45,.85,2,ink.light);
      if(id===8)strikeShard(g,-6,0,15,0,1.4,ink.light);
    }else if(id===1||id===9){
      const length=id===9?12:21;
      strikeShard(g,-length,0,length+6,0,2.8,color);
      if(layer>0||id===9)for(const side of [-1,1])strikeShard(g,1,side*2,6,side*5,1.3,color);
    }else if(id===2||id===5){
      const r=id===5?11:8;
      for(const side of [-1,1])strikeShard(g,1,side,-r,side*(4+layer*2),1.6,color);
      strikeShard(g,-6,0,13,0,id===5?2.3:1.3,ink.light);
    }else{
      const r=id===4?9:14;
      for(let i=0;i<(id===4?3:6);i++){
        const t=id===4?(i-1)*.62:i*Math.PI/3;
        strikeShard(g,2*Math.cos(t),2*Math.sin(t),r*Math.cos(t),r*Math.sin(t),2,color);
      }
    }
    if(layer===2){
      // Two engraved half-rings leave the centre open around the target.
      for(const offset of [0,Math.PI]){
        bladeRibbon(g,12,offset+.23,offset+2.6,1.5,ink.body);
      }
      strikeShard(g,0,-8,0,-8,2.3,ink.light);
      for(let i=0;i<5;i++){
        const t=(i+.35)*Math.PI*2/5,c=Math.cos(t),s=Math.sin(t);
        strikeShard(g,6*c,6*s,7*c,7*s,1.6,ink.light);
      }
    }
    const start=g.rotation,sweep=[0,3,7,8].includes(id);
    g.setScale(scale*.75).setAlpha(0);
    scene.tweens.add({targets:g,delay:delay+layer*42,alpha:1,scaleX:scale,scaleY:scale,
      rotation:start+(sweep?.26:0),duration:42,onComplete:()=>{
        scene.tweens.add({targets:g,alpha:0,scaleX:scale*1.16,scaleY:scale*1.16,
          rotation:g.rotation+(sweep?.34:0),duration:100+24*rank,onComplete:()=>g.destroy()});
      }});
  };
  for(let layer=0;layer<rank;layer++)drawLayer(layer);
}

// Colours and silhouettes follow the general's signature weapon.
const soulStrikes={
  liubei:    {form:'swords',color:0x53c99b},
  zhaoyun:   {form:'spear',color:0x72c8f0},
  huangzhong:{form:'arrow',color:0xeaa248},
  xuhuang:   {form:'axe',color:0x79accd},
  caoren:    {form:'shield',color:0x749fe0},
  zhugeliang:{form:'bolts',color:0x74cdb6},
  wuanguo:   {form:'hammer',color:0xe79a67},
  dianwei:   {form:'twinJi',color:0xc38ae1},
  lvbu:      {form:'halberd',color:0xf27152},
  guanyu:    {form:'crescent',color:0x58c798},
  huatuo:     {form:'poisonNeedle',color:0xa1be65}
};

function drawSoulWeapon(g,form,color){
  const light=0xfff2ce;
  switch(form){
    case 'poisonNeedle':
      g.fillStyle(0x553e61).fillTriangle(-11,-1.5,7,0,-11,1.5);
      g.fillStyle(color).fillTriangle(-8,-1.2,9,0,-8,.9);
      g.lineStyle(2.6,0x735474).lineBetween(-14,0,-9,0);
      g.lineStyle(.9,light).lineBetween(-6,-.5,5,0);
      g.fillStyle(0xbbe277,.75).fillCircle(-15,1,1.4);
      break;
    case 'arrow':
    case 'bolts':{
      const lanes=form==='arrow'?[0]:[-6,0,6];
      for(const y of lanes){
        const x=y===0?0:-5,length=form==='arrow'?29:17;
        strikeShard(g,x-length,y,length,0,2,color);
        g.fillStyle(light).fillTriangle(x+4,y,x-3,y-2,x-3,y+2);
        g.lineStyle(1,color).lineBetween(x-length+4,y,x-length,y-2.5).lineBetween(x-length+4,y,x-length,y+2.5);
      }
      break;
    }
    case 'spear':
      strikeShard(g,-31,0,36,0,3.4,color);
      strikeShard(g,-21,0,27,0,1.1,light);
      g.lineStyle(1.2,light).lineBetween(-24,-4,-10,-3).lineBetween(-29,4,-14,3);
      break;
    case 'halberd':
      g.lineStyle(2.3,0x806146).lineBetween(-30,0,0,0);
      g.save().translateCanvas(5.5,0).scaleCanvas(.71,.65);
      strikeShard(g,-9,0,18,0,2,light);
      for(const side of [-1,1]){
        g.lineStyle(1.4,0xe7bc72).lineBetween(-7,0,-7,side*5).lineBetween(0,0,0,side*5);
        const crescent=[];
        for(let i=0;i<=12;i++){
          const t=i/12;
          crescent.push({x:-15+22*t,y:side*(9-12*t*(1-t))});
        }
        const rim=crescent.slice();
        for(let i=11;i>0;i--){
          const t=i/12;
          crescent.push({x:-15+22*t,y:side*(9-23*t*(1-t))});
        }
        g.fillStyle(0xb7bab0).fillPoints(crescent,true);
        g.lineStyle(1,light).strokePoints(rim,false);
      }
      g.fillStyle(0xc34330).fillTriangle(-13,0,-17,4,-24,5);
      g.lineStyle(2.6,0xb99053).lineBetween(-13,0,4,0);
      g.lineStyle(1.6,0xe7bc72).lineBetween(-13,-2,-13,2).lineBetween(-9,-2,-9,2);
      g.restore();
      break;
    case 'shield':
    case 'hammer':{
      if(form==='shield'){
        g.lineStyle(2,color).strokePoints([{x:-9,y:-10},{x:2,y:-9},{x:6,y:-4},{x:5,y:4},{x:-1,y:10},{x:-8,y:5}],true);
        strikeShard(g,-10,0,14,0,2,light);
      }else{
        g.save().rotateCanvas(.46);
        g.lineStyle(2.6,color).lineBetween(0,12,0,-4);
        g.fillStyle(color).fillRect(-5,-7,10,6).fillRect(-8,-9,4,10).fillRect(4,-9,4,10);
        g.lineStyle(1.3,light).lineBetween(-7,-8,-5,-8).lineBetween(7,-8,7,-1);
        g.restore();
      }
      break;
    }
    default:{
      const broad=form==='crescent'||form==='axe',r=broad?23:18;
      g.save().translateCanvas(-r,0);
      bladeRibbon(g,r,-1.28,1.18,form==='axe'?9:5,color);
      bladeRibbon(g,r+1,-1.12,.94,1.6,light);
      if(form==='swords'||form==='twinJi'){
        g.translateCanvas(-4,form==='swords'?5:-6).rotateCanvas(form==='swords'?.46:-.6);
        bladeRibbon(g,r-2,-1.25,.97,3,color);
        if(form==='twinJi')strikeShard(g,r-7,-4,11,1,1.5,light);
      }else if(form==='crescent'){
        bladeRibbon(g,r-7,-1.47,.65,2.1,light);
      }
      g.restore();
    }
  }
}

function drawPoisonCircle(scene,center,radius,level){
  const g=scene.add.graphics().setPosition(center.x,center.y).setDepth(1);
  g.fillStyle(0x6d8250,.24).fillCircle(0,0,radius);
  g.lineStyle(1.6,0xa6cb69,.85).strokeCircle(0,0,radius);
  g.lineStyle(1,0x765483,.7).strokeCircle(0,0,radius-2.5);
  for(let i=0;i<6+level;i++){
    const angle=i*2.4,r=radius*(i%2?.65:.82),x=Math.cos(angle)*r,y=Math.sin(angle)*r;
    g.lineStyle(1,0xb3d890,.8).strokeEllipse(x,y,4,2.6);
    g.fillStyle(0x90709e,.8).fillCircle(x+2,y-2,1.15);
  }
  return g;
}

function updatePoisonBubbles(scene,enemy){
  if(!enemy.poison){
    enemy.poisonBubbles?.destroy();
    enemy.poisonBubbles=null;
    return;
  }
  const sprite=enemy.s;
  if(!enemy.poisonBubbles){
    enemy.poisonBubbles=scene.add.graphics();
    enemy.bubbleOffset=Math.random();
  }
  const g=enemy.poisonBubbles.clear().setPosition(sprite.x,sprite.y).setDepth(sprite.depth+.15);
  const height=sprite.height*(enemy.hit?enemy.hitBase:sprite.scaleY);
  const count=Math.min(5,2+enemy.poison.doses.length);
  for(let i=0;i<count;i++){
    const t=(scene.elapsed*1.18+enemy.bubbleOffset+i*.37)%1;
    const side=i%2?1:-1;
    const x=side*(height*(.19+.08*t)+2*Math.sin(t*5+i));
    const y=-height*(.35+.42*t)-7*t;
    const r=(1.68+i%3*.44)*(.70+.46*t);
    if(t>.86){
      const pop=(t-.86)/.14;
      g.lineStyle(.72,0xc5ff81,1-pop).strokeCircle(x,y,r*(1+pop*.55));
    }else{
      g.fillStyle(0x315629).fillCircle(x,y,r+.56);
      g.fillStyle(0x86dc40).fillCircle(x,y,r);
      g.fillStyle(0xf0ffc4).fillCircle(x-r*.31,y-r*.34,r*.34);
    }
  }
}

function showPoisonDamage(scene,sprite,damage){
  const amount=Number(damage.toFixed(1));
  const text=amount?'−'+amount:'<0.1';
  const top=sprite.y-sprite.displayHeight*sprite.originY-(sprite.bossName?11:0);
  const label=scene.add.text(sprite.x+5,top,text,{
    resolution:Phaser.Math.Clamp(Math.ceil(scene.cameras.main.zoom),1,4),
    fontFamily:gameFontFamily,fontSize:'13px',fontStyle:'bold',
    color:'#c0ff79',stroke:'#284829',strokeThickness:3
  }).setOrigin(.5,1).setDepth(1100);
  scene.poisonNumbers.add(label);
  scene.tweens.add({targets:label,x:label.x+6,y:top-19,duration:640,ease:'Sine.Out',
    alpha:{from:1,to:0,delay:290,duration:350},onComplete:()=>label.destroy()});
}

function soulStrikeArea(general,source,target){
  const {form}=soulStrikes[general];
  const dx=target.x-source.x,dy=target.y-source.y,angle=Math.atan2(dy,dx);
  const reach=Math.hypot(dx,dy);
  if(form==='shield'||form==='hammer'){
    return {shape:'circle',x:target.x,y:target.y,angle:0,radius:form==='hammer'?34:25};
  }
  if(['spear','halberd','arrow','bolts','poisonNeedle'].includes(form)){
    const halfWidth={spear:9,halberd:13,arrow:6,bolts:12,poisonNeedle:5}[form];
    return {shape:'line',x:source.x,y:source.y,angle,length:reach+28,halfWidth};
  }
  const halfAngle={swords:.8,axe:.95,twinJi:.72,crescent:1.05}[form];
  return {shape:'sector',x:source.x,y:source.y,angle,radius:reach+14,halfAngle};
}
function soulStrikeContains(area,point){
  const dx=point.x-area.x,dy=point.y-area.y;
  if(area.shape==='circle')return Math.hypot(dx,dy)<=area.radius;
  const cos=Math.cos(area.angle),sin=Math.sin(area.angle);
  const forward=dx*cos+dy*sin,side=dy*cos-dx*sin;
  if(area.shape==='line')return forward>=0&&forward<=area.length&&Math.abs(side)<=area.halfWidth;
  return Math.hypot(dx,dy)<=area.radius&&Math.abs(Math.atan2(side,forward))<=area.halfAngle;
}
function drawSoulStrikeArea(g,area,color){
  g.setPosition(area.x,area.y).setRotation(area.angle).fillStyle(color,.25).lineStyle(1,color,.8);
  if(area.shape==='circle'){
    g.fillCircle(0,0,area.radius).strokeCircle(0,0,area.radius);
  }else if(area.shape==='line'){
    g.fillRect(0,-area.halfWidth,area.length,2*area.halfWidth);
    g.strokeRect(0,-area.halfWidth,area.length,2*area.halfWidth);
  }else{
    const points=[{x:0,y:0}];
    for(let i=0;i<=24;i++){
      const a=area.halfAngle*(i/12-1);
      points.push({x:area.radius*Math.cos(a),y:area.radius*Math.sin(a)});
    }
    g.fillPoints(points,true).strokePoints(points,true);
  }
}

// Local x follows the weapon from the spirit's hand towards the target.
function drawSoulWake(g,level,form,rim,front,travel,t){
  const tail=Math.min(front,[0,15,32,36,48][level]);
  if(tail<1)return;
  const back=front-tail;
  switch(level){
    case 1:
      strikeShard(g,back,0,tail,0,1.4,rim);
      break;
    case 2:
      for(const sign of [-1,1]){
        const points=[];
        for(let i=0;i<=16;i++){
          const u=i/16;
          points.push({x:back+u*tail,y:sign*7*Math.sin(u*Math.PI*2)*Math.sin(u*Math.PI)});
        }
        g.lineStyle(2,sign===1?rim:0xbfefff).strokePoints(points);
      }
      break;
    case 3:
      for(let i=2;i>=1;i--){
        const scale=1-i*.16;
        g.save().translateCanvas(front-tail*i/2,-i*4*travel).rotateCanvas(-i*.24).scaleCanvas(scale,scale);
        drawSoulWeapon(g,form,i===2?0x9159c5:rim);
        g.restore();
      }
      break;
    case 4:
      for(const sign of [-1,1]){
        const points=[{x:front,y:0}];
        for(let i=1;i<=8;i++){
          const u=i/8,edge=(i%2?13:5)*(1-u)*Math.min(1,tail/16);
          points.push({x:front-tail*u,y:sign*edge*(.9+.15*Math.sin(17*t+i))});
        }
        g.fillStyle(rim,.9).fillPoints(points,true);
      }
      strikeShard(g,back,0,tail,0,4,0xffc559);
      for(let i=1;i<=3;i++){
        const u=i/4,y=(i%2?1:-1)*(4+3*i)*travel;
        strikeShard(g,front-u*tail,y,-3-u*6,y*.3,1.3,0xffdb73);
      }
      break;
  }
}

function drawSoulImpact(g,level,rim,burst,heavy){
  const radius=(heavy?26:21)*(1-(1-burst)**2)+3;
  switch(level){
    case 1:{
      const size=4+5*(1-burst);
      strikeShard(g,-size,-size,size*2,size*2,1.6,rim);
      strikeShard(g,-size*.55,size*.55,size*1.1,-size*1.1,1,rim);
      break;
    }
    case 2:
      for(const sign of [-1,1]){
        g.save().translateCanvas(0,sign*burst*4).rotateCanvas(sign===1?0:Math.PI);
        bladeRibbon(g,radius,-1.24+burst*.6,1.24+burst*.6,3.5,rim);
        bladeRibbon(g,radius-2,-.85+burst*.6,.92+burst*.6,1,0xd7f4ff);
        g.restore();
      }
      break;
    case 3:
      for(let i=0;i<3;i++){
        const a=i*Math.PI*2/3+burst*.85;
        g.save().rotateCanvas(a);
        bladeRibbon(g,radius+2,-.74,.77,3,rim);
        strikeShard(g,radius-3,0,10,0,2.6,0xedd3ff);
        g.restore();
      }
      break;
    case 4:{
      const outer=radius*1.27;
      for(let i=0;i<8;i++){
        g.save().rotateCanvas(i*Math.PI/4+.14);
        const ray=(i%2?7:13)*(1-burst*.55);
        strikeShard(g,outer-3,0,ray,0,i%2?2:3,i%2?rim:0xffdc75);
        bladeRibbon(g,outer,-.33,.29,3.6,rim);
        g.restore();
      }
      if(burst>.22){
        const inner=(burst-.22)*radius;
        g.lineStyle(2,0xffcf60).strokeCircle(0,0,inner);
      }
      break;
    }
  }
}

function showSoulStrike(scene,spirit,target,area,onImpact){
  const {image:soul,type,level}=spirit;
  const {form,color}=soulStrikes[type.general];
  const rim=Phaser.Display.Color.HexStringToColor(soulRimColors[level-1]).color;
  // The painted grip is eight drawing units forward and five above the belt anchor.
  const scale=soul.scaleX*2,side=soul.flipX?-1:1;
  const pouring=form==='poisonNeedle';
  const {x,y}=pouring?huatuoSpout(soul):{x:soul.x+side*8*scale,y:soul.y-5*scale};
  const aimX=area.shape==='line'&&!pouring?area.x+Math.cos(area.angle)*area.length:target.x;
  const aimY=area.shape==='line'&&!pouring?area.y+Math.sin(area.angle)*area.length:target.y;
  const dx=aimX-x,dy=aimY-target.displayHeight*.4-y;
  const angle=Math.atan2(dy,dx);
  let reach=Math.hypot(dx,dy);
  const g=scene.add.graphics().setPosition(x,y).setRotation(angle).setDepth(998);
  const footprint=scene.add.graphics().setDepth(1);
  drawSoulStrikeArea(footprint,area,color);
  let landed=false;
  const heavy=form==='hammer'||form==='shield'||form==='axe';
  const sweep=['swords','twinJi','crescent','axe'].includes(form);
  function paint(t){
    if(type.general==='huangzhong'&&!landed&&target.active){
      const tx=target.x-x,ty=target.y-target.displayHeight*.4-y;
      reach=Math.hypot(tx,ty);
      g.setRotation(Math.atan2(ty,tx));
      area.angle=Math.atan2(target.y-area.y,target.x-area.x);
      area.length=Math.hypot(target.x-area.x,target.y-area.y);
      footprint.clear();drawSoulStrikeArea(footprint,area,color);
    }
    g.clear();
    const travel=Phaser.Math.Clamp(pouring?(t-.22)/.31:(t-.12)/.5,0,1);
    const front=reach*(1-(1-travel)**2);
    g.setAlpha(t<=.5?1:1-((t-.5)*2)**2);
    if(level===4&&t<.2){
      const charge=1-t/.2;
      for(let i=0;i<4;i++){
        g.save().rotateCanvas(i*Math.PI/2+t*3);
        strikeShard(g,4+12*charge,0,3+5*charge,0,1.8,0xffd169);
        g.restore();
      }
    }
    if(t<.73&&(!pouring||t>=.22)){
      drawSoulWake(g,level,form,rim,front,travel,t);
      const size=(.55+.45*travel)*Phaser.Math.Clamp((.73-t)/.11,0,1);
      g.save().translateCanvas(front,0).scaleCanvas(size,size);
      if(sweep)g.rotateCanvas(side*(-.75+travel*1.25));
      drawSoulWeapon(g,form,color);
      g.restore();
    }
    if(t>=.5){
      g.save().translateCanvas(reach,0);
      drawSoulImpact(g,level,rim,(t-.5)*2,heavy);
      g.restore();
    }
  }
  paint(0);
  const animation=scene.tweens.addCounter({from:0,to:1,duration:heavy?390:330,
    onUpdate:tween=>{
      const t=tween.getValue();paint(t);
      footprint.setAlpha(t<.5?.45:2*(1-t));
      if(!landed&&t>=.5){landed=true;onImpact()}
    },onComplete:()=>{soul.off('destroy',cancel);footprint.destroy();g.destroy()}});
  function cancel(){animation.remove();footprint.destroy();g.destroy()}
  soul.once('destroy',cancel);
}
