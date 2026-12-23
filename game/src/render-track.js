'use strict';
// Cull whole runs of the spline once for all the painted layers of road.
function visibleSections(route) {
  const sections=[];
  for(let i=0;i<route.n;i+=10) {
    const end=min(i+10,route.n),a=route.line[floor((i+end)/2)];
    if(!inView(project(a.x,a.y),388))continue;
    const last=sections[sections.length-1];
    if(last&&last[1]===i)last[1]=end;
    else sections.push([i,end]);
  }
  return sections;
}
function ribbon(route,left,right,color,start,end) {
  if(start===undefined) {
    for(const [a,b] of route.visible) ribbon(route,left,right,color,a,b);
    return;
  }
  g.beginPath();
  for(const [a,b,d,offset] of [[start,end,1,left],[end,start,-1,right]]) {
    for(let i=a;d>0?i<=b:i>=b;i+=d) {
      const p=route.line[i],q=project(p.x+offset*cos(p.angle),p.y-offset*sin(p.angle));
      g.lineTo(q.x,q.y);
    }
  }
  g.closePath();paint(color);
}
function roadMark(route,s,points,color,border,w=1) {
  const poly=[];
  for(let i=0;i<points.length;i+=2) {
    const a=route.at(s+points[i+1],points[i]),p=project(a.x,a.y);
    poly.push(p.x,p.y);
  }
  path(poly,color,border,w);
}
const flecks=makeFlecks();
function makeFlecks() {
  const rand=randomStream(8205),out=[];
  for(let i=0;i<1550;i++) {
    const dirt=i<240;
    const p=dirt?shortcut.at(rand()*shortcut.length,(rand()-.5)*200):track.at(rand()*lapLength,(rand()-.5)*460);
    out.push({...p,r:rand()*3.3+1,color:dirt?'#ac592856':rand()<.65?'#bec3cf36':'#32314326',dirt});
  }
  return out;
}
function drawFlecks(dirt) {
  for(const f of flecks) {
    if(f.dirt!==dirt) continue;
    const p=project(f.x,f.y);
    if(inView(p,5)) oval(p.x,p.y,p.s*f.r,p.s*f.r*.52,f.color);
  }
}
function drawRoad() {
  track.visible=visibleSections(track);shortcut.visible=visibleSections(shortcut);
  ribbon(shortcut,-108,108,'#997337');
  ribbon(shortcut,-104,104,'#dd904a');
  ribbon(shortcut,-96,96,'#f9b861');
  for(const i of [-1,1])ribbon(shortcut,42*i,62*i,'#f1a650');
  drawFlecks(true);
  ribbon(track,-282,282,'#61983d');
  ribbon(track,-277,277,'#fbcc76');
  ribbon(track,-270,270,'#66444a');
  ribbon(track,-266,266,'#ff574c');
  ribbon(track,-245,245,'#393346');
  ribbon(track,-240,240,'#62637a');
  ribbon(track,-229,229,'#71738a');
  ribbon(track,-207,207,'#76788d');
  const n=track.n;
  for(let i=0;i<n;i+=4) {
    const t=track.line[i];
    if(!inView(project(t.x,t.y),350)) continue;
    const j=min(i+4,n);
    for(const side of [-1,1]){
      if(i%8===0) ribbon(track,side*245,side*266,cream,i,j);
      ribbon(track,side*259,side*266,'#91304445',i,j);
    }
  }
  for(const side of [-1,1]) {
    ribbon(track,side*222,side*229,'#ffdf7c');
    ribbon(track,side*214,side*217,'#fff5cd');
  }
  drawFlecks(false);
  // Split line and stencilled grid boxes.
  for(let s=120;s<lapLength-590;s+=127) {
    const p=track.at(s);
    if(inView(project(p.x,p.y),70)) roadMark(track,s,[-4,-32,4,-32,4,32,-4,32],'#fff6d29e');
  }
  for(let i=0;i<8;i++) {
    const lane=[-158,0,158,-96,96,-158,0,158][i];
    const s=i<3?-157:i<5?-310:-462;
    const l=lane-56,r=lane+56;
    roadMark(track,s,[l,-20,l,59,r,59,r,-20,r-5,-20,r-5,52,l+5,52,l+5,-20],'#fff7dca8');
    roadMark(track,s,[l,-37,r,-37,r,-42,l,-42],'#fff7dc7a');
  }
  // A real stripe across the road stays flat even from the reverse view.
  roadMark(track,0,[-242,-37,242,-37,242,37,-242,37],ink);
  for(let j=0;j<3;j++) for(let i=0;i<21;i++) if((i+j)%2===0) {
    const x=i*23-241.5,y=j*23-34.5;
    roadMark(track,0,[x,y,x+23,y,x+23,y+23,x,y+23],cream);
  }
  for(const pad of zipPads) {
    if(!inView(project(pad.x,pad.y))) continue;
    const s=pad.s,o=track.closest(pad.x,pad.y).offset;
    roadMark(track,s,[o-62,-53,o+62,-53,o+62,53,o-62,53],'#ff782b',ink,3);
    for(let i=-1;i<=1;i++){
      let y=i*31;
      roadMark(track,s,[o-56,y-22,o,y,o+56,y-22,o+56,y-5,o,y+17,o-56,y-5],i===0?white:'#ffe92c');
    }
  }
}
function drawMarks(k) {
  for(let i=1;i<k.marks.length;i++) {
    const m=k.marks[i],a=k.marks[i-1];
    if(m.time-a.time>.07) continue;
    const age=clamp(1-(race.time-m.time)/.86,0,1);
    for(const side of [-1,1]) {
      const off=side*(m.turbo?19:29);
      const u=project(a.x+cos(a.a)*off,a.y-sin(a.a)*off),v=project(m.x+cos(m.a)*off,m.y-sin(m.a)*off);
      g.globalAlpha=age*(m.turbo?.74:.56);
      line([u.x,u.y,v.x,v.y],m.turbo?'#ff9136':'#292139',u.s*(m.turbo?17:12));
      if(m.turbo) line([u.x,u.y,v.x,v.y],'#ffe66b',u.s*6);
      g.globalAlpha=1;
    }
  }
}
function pickupBox(b,p) {
  const beat=sin(race.clock*4+b.lane*.016+b.s);
  shadow(2,5,31,12);
  move(0,-34+beat*4,1+.04*beat,.12*beat);
  box(-27,-24,54,55,10,'#00488a',ink,3.6);
  box(-27,-28,54,51,10,'#24dfe8',ink,3.3);
  box(-23,-24,46,41,7,'#149bf5','#a7fffa',2.8);
  path([-21,5,5,-22,18,-22,-18,16,-21,15],'#47cfff');
  path([-5,16,20,-9,20,2,6,16],'#47cfff');
  pop('?',0,-1,42,'#fff45d',2.5,.08,'center',2);
  star(-22,-22,10,white,null,0,4,.31);
  if(beat>0)star(29,9,7*beat,white,null,0,4,.27);
  restore();
}
function finishArch() {
  const l=project(-292,35),r=project(292,35),mid=project(0,35);
  if(!inView(mid,510)||mid.y>eye.base+29) return;
  // The beam is lifted out of view as the camera passes under it.
  const fade=clamp((eye.base-mid.y-36)/138,0,1);
  g.globalAlpha=fade;
  for(const [p,d] of [[l,-1],[r,1]]) {
    move(p.x,p.y,p.s);
    shadow(8,4,33,14);
    box(-15,-151,30,152,4,'#b65331',ink,5);
    box(-12,-150,10,148,2,'#f49949');
    box(-25,-28,50,35,7,'#f44845',ink,4);
    box(-24,-19,48,11,1,cream);
    box(-23,-105,46,15,3,'#ffce54',ink,4);
    line([0,-130,d*26,-209],ink,6);
    path([d*26,-209,d*85,-202,d*57,-182,d*70,-169,d*16,-172],peachRed,ink,4);
    star(d*43,-190,11,cream,null);
    restore();
  }
  const beam=hypot(r.x-l.x,r.y-l.y);
  move(mid.x,mid.y,mid.s,atan2(r.y-l.y,r.x-l.x));
  g.scale(beam/(584*mid.s),1);
  box(-320,-179,640,77,17,'#82394b',ink,6);
  box(-318,-183,636,71,14,'#f27a38',ink,5);
  box(-311,-177,622,56,10,'#ffbe49','#ffe490',4);
  for(const i of [-1,1]) {
    box(i*269-36,-169,72,41,3,ink);
    checkers(i*269-34,-167,68,36,6,3);
  }
  titleBadge(0,-149,.96);
  if(race.mode==='countdown'||race.toast==='GO!'&&race.toastTime>0) {
    box(-89,-104,178,42,18,ink,ink,5);
    for(let i=-1;i<=1;i++) {
      const color=race.mode==='race'?'#72f679':race.count<=2-i?'#ff4941':'#59435c';
      dot(i*55,-84,16,color,'#100f26',4);
      oval(i*55-4,-90,7,3,'#ffffff80');
    }
  }
  restore();g.globalAlpha=1;
}
function titleBadge(x,y,scale) {
  move(x,y,scale);
  pop('PEACH PIT',-50,0,42,cream,4,.15);
  pop('RALLY',153,0,41,gold,4,.15);
  drawPeach(-209,0,1.2,true);
  restore();
}
function renderWorld() {
  eye=race.camera;hx=sin(eye.angle);hy=cos(eye.angle);drawList=[];
  g.fillStyle='#98d953';g.fillRect(0,0,1280,720);
  drawGrass();
  drawRoad();
  orchardSprites();
  for(const k of race.drivers) drawMarks(k);
  for(const s of race.slicks) drawSlick(s);
  for(const b of race.boxes) if(!b.wait)sprite(b,pickupBox);
  for(const k of race.drivers) {
    if(k.finish&&!k.player)continue;
    sprite(k,drawKart,176,2);
  }
  for(const a of race.acorns) sprite(a,drawAcorn,160,4);
  drawList.sort((a,b)=>a.p.y-b.p.y+a.priority-b.priority);
  for(const {obj,p,fn} of drawList) {
    move(p.x,p.y,p.s);
    fn(obj,p);
    restore();
  }
  if(race.mode!=='menu') finishArch();
  drawEffects();
}
