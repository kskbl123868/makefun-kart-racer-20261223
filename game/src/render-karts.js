'use strict';
function wheel(x,y,front,k) {
  move(x,y,front?.85:1,front?k.turn*.29:0);
  box(-11,-17,22,35,7,'#191b2e',ink,3);
  box(-9,-15,18,25,6,'#454257');
  box(-5,-14,10,26,3,'#302c43');
  for(const t of [-9,-2,5,12])line([-8,t-2,-3,t+1,3,t+1,8,t-2],'#211d31',2.4);
  line([-7,-11,-5,-14,5,-14],'#80788c',2.5);
  restore();
}
function ears(k) {
  const a=k.animal;
  if(a==='chick') {
    path([-9,-21,-15,-36,-4,-32,0,-42,6,-30,16,-34,10,-17],k.shade,ink,3);
  }
  for(const i of [-1,1]) {
    save();g.scale(i,1);
    if(a==='cat'||a==='fox'||a==='bat') {
      const tall=a==='bat'?10:0;
      path([5,-18,27,-38-tall,30,-4],a==='fox'?ink:k.shade,ink,3);
      path([12,-20,25,-31-tall,26,-9],a==='cat'?'#ff909e':cream);
    } else if(a==='bear'||a==='panda') {
      dot(22,-19,12,a==='bear'?k.color:ink,ink,3);
      dot(22,-19,6,a==='bear'?'#ae5234':'#514961');
    } else if(a==='bunny') {
      oval(15,-33,10,23,white,ink,3,i*.02+.25);
      oval(16,-34,5,16,'#ff8dbf',null,0,.25);
    } else if(a==='frog') {
      dot(18,-21,13,k.color,ink,3);dot(17,-24,6,'#b3fc83');
    }
    restore();
  }
}
function racerHelmet(k,facing) {
  ears(k);
  const c=k.animal==='panda'?white:k.color;
  oval(0,1,30,27,k.shade,ink,3.8);
  oval(-1,-3,28,22,c);
  save();
  g.beginPath();g.ellipse(0,1,29,26,0,0,TAU);g.clip();
  if(k.animal!=='frog'&&k.animal!=='panda') {
    path([-6,-28,6,-28,9,25,-9,25],cream);
    if(k.player) {line([-8,-26,-11,24],gold,2);line([8,-26,11,24],gold,2)}
  }
  if(k.animal==='panda') {dot(-21,6,8,ink);dot(21,6,8,ink)}
  box(-34,11,68,7,2,ink);
  box(-35,15,70,2,1,'#594f66');
  oval(-15,-14,9,4,'#fff8dfba',null,0,-.51);
  restore();
  for(const i of [-1,1]){
    dot(i*28,9,6,k.shade,ink,2);
    dot(i*28,8,2.5,cream);
  }
  if(facing) {
    box(-25,-9,50,26,11,ink,ink,2);box(-22,-7,44,12,6,'#56648a');
    for(let i of [-1,1])oval(i*10,3,2.5,6,white);
  } else if(k.player) {
    dot(0,9,10,k.shade,ink,2.4);
    star(0,8,8,gold,null);
  } else {
    box(-8,9,16,9,3,'#524562',ink,2);
    line([-4,13,4,13],cream,2.5);
  }
}
function flame(x,size,hot) {
  move(x,30,size);
  const h=40+sin(race.clock*43+x)*8;
  path([-7,0,-12,13,-9,h*.7,-4,h*.55,1,h+9,6,h*.48,10,h*.64,13,19,7,0],hot?'#ff5921':'#04ccff',hot?'#ee3918':'#227fec',2);
  path([-6,0,-7,14,-1,h,5,21,6,3],hot?gold:'#78ffff');
  path([-4,2,-1,h*.68,4,2],white);
  restore();
}
function kartBody(k,facing) {
  const c=k.color, dark=k.shade;
  box(-34,-32,68,70,16,ink,ink,3);
  for(const side of [-1,1]) {
    wheel(side*31,-24,true,k);
    wheel(side*36,21,false,k);
  }
  box(-34,-46,68,21,9,c,ink,3);
  box(-24,-42,48,58,12,dark,ink,3);
  box(-33,-11,66,39,9,dark,ink,3);
  for(const side of [-1,1]) {
    move(side*29,0,1,-side*.08);
    box(-9,-18,18,34,7,c,ink,3);
    line([-4,-13,-4,4],cream,3);
    restore();
  }
  box(-24,-6,48,31,12,'#373049',ink,3);
  oval(0,-2,20,20,c,ink,3);
  // The painted rear wing has a stripe, lamps and a recessed engine grille.
  box(-32,18,64,23,7,dark,ink,3);
  box(-34,16,68,14,5,c,ink,3);
  box(-9,18,18,10,1,cream);
  if(k.player)box(-2,18,4,10,0,peachRed);
  line([-29,19,-12,19],'#fff9ebad',2);
  box(-15,31,30,11,4,ink);
  for(const y of [34,38])line([-9,y,9,y],'#9894a0',2);
  box(-34,40,68,6,3,'#bbbaca',ink,3);
  for(const side of [-1,1]) {
    box(side*23-6,31,12,6,2,'#ff482f',ink,1.8);
    line([side*23-3,33,side*23+2,33],'#ffec91',2);
    oval(side*21,42,7.3,6,'#d1cfdb',ink,2.5);
    oval(side*21,43,4.6,3.4,ink);
  }
  if(k.boost) for(const side of [-1,1])flame(side*21,1.14,true);
  else if(k.charge>.45) for(const side of [-1,1])flame(side*21,.59,k.charge>=1);
  move(-k.turn*4,-20,1,-k.turn*.13);
  racerHelmet(k,facing);
  restore();
}
function drawKart(k,p) {
  const spin=k.spin?TAU*(1-k.spin/spinTime):0;
  const a=angleDiff(k.angle-eye.angle+k.slide*.4+spin);
  shadow(4,8,50,32);
  if(k.shield) {
    dot(0,-12,70,'#7afaff59','#17c4f3',7);
    dot(0,-12,69,null,'#d1ffff',2.8);
  }
  if(k.immune>0&&!k.spin&&floor(race.clock*15)%2) g.globalAlpha=.68;
  move(0,-9-10*sin(k.hop*PI/.23),1,a);
  kartBody(k,cos(a)<-.6);
  restore();g.globalAlpha=1;
  if(k.shield) {
    g.beginPath();g.arc(0,-12,62,3.55,4.11);paint(null,white,6);
    g.beginPath();g.arc(0,-12,60,.53,1.28);paint(null,'#81fffe',6);
    dot(-19,-69,4,white);star(53,-54,12,white,'#19d8ff',2,4,.3);
  }
  if(k.spin) for(let i=0;i<3;i++) {
    const r=spin+i*TAU/3;
    star(cos(r)*49,-61+sin(r)*16,12,gold,ink,2.6);
  }
}
function drawSlick(s) {
  const p=project(s.x,s.y);
  if(!inView(p,100))return;
  move(p.x,p.y,p.s);
  const drops=[[-29,4,28,19],[6,-13,29,17],[30,1,24,21],[3,10,36,17],[-53,-17,9,5],[45,24,8,6]];
  for(const [x,y,w,h] of drops) oval(x,y,w+3,h+3,ink);
  for(const [x,y,w,h] of drops) oval(x,y,w,h,'#692772');
  oval(5,1,33,16,'#371d52');
  oval(-34,-3,12,4,'#db71df',null,0,-.48);oval(27,13,9,3,'#db71df');
  dot(0,-17,3,'#ffbcfa');restore();
}
function acornIcon() {
  oval(0,4,18,22,'#cd632e',ink,3);
  oval(-3,5,14,18,'#ffae42');
  path([-6,24,0,30,6,24],'#a95532',ink,2.5);
  line([0,-13,4,-28],ink,7);
  oval(11,-25,10,5,'#93d951',ink,2.5,.3);
  box(-22,-18,44,16,8,'#90432c',ink,3.2);
  line([-13,-13,0,-13],'#ed9454',3);
  for(const i of [-1,1]) {
    oval(i*7,8,2.6,5,ink);line([i*12,1,i*3,5],ink,2.7);
  }
}
function drawAcorn(a,p) {
  shadow(0,1,22,12);
  for(let i=0;i<a.trail.length;i++){
    const q=project(a.trail[i].x,a.trail[i].y);
    dot((q.x-p.x)/p.s,(q.y-p.y)/p.s-35,i+2,i%3?'#ff9731':'#ffe25c');
  }
  move(0,-35,1.22,angleDiff(a.angle-eye.angle)*.42);
  acornIcon();restore();
}
function drawEffects() {
  for(const a of race.particles) {
    const p=project(a.x,a.y);
    if(!inView(p,60))continue;
    const y=p.y-a.z*p.s,r=a.size*p.s;
    g.globalAlpha=clamp(a.life*5,0,1);
    if(a.type==='star') star(p.x,y,r*1.4,gold,ink,2);
    if(a.type==='spark'||a.type==='box')star(p.x,y,r,a.type==='box'?white:gold,null,0,4,.26);
    if(a.type==='smoke'||a.type==='dirt')dot(p.x,y,r*1.25,a.type==='dirt'?'#ecbc6cbb':'#fff7e2a1');
    if(a.type==='bubble')dot(p.x,y,r,'#88fbffa3',white,2);
  }
  g.globalAlpha=1;
  if(race.you.boost) {
    for(let i=0;i<23;i++) {
      const a=i*2.4,r=510+((i*77+race.clock*730)%200),
        x=cos(a),y=sin(a)*.68;
      path([640+x*r,316+y*r,640+x*(r+185)+7,316+y*(r+185),640+x*(r+171),316+y*(r+169)+8],'#fff7bf96');
    }
  }
}
