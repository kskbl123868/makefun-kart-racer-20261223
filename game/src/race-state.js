'use strict';
let race, demo=false;
const keys=new Set(), fpsStep=1/120;
function newRace(mode='countdown') {
  const drivers=roster.map((_,i)=>makeDriver(i));
  race={drivers,you:drivers[6],order:drivers.slice(),mode,time:0,count:3.05,
    clock:0,toast:'',toastTime:0,shake:0,pass:0,boxes:placeBoxes(),slicks:[],acorns:[],
    particles:[],random:randomStream(79211),fx:randomStream(639),
    camera:{x:0,y:-462,angle:0,zoom:1.36,base:630}};
  demo=false;
  keys.clear();
}
function message(text,duration=1) {
  race.toast=text;race.toastTime=duration;
}
function burst(k,type,n) {
  const rand=race.fx;
  for(let i=0;i<n;i++) {
    const a=rand()*TAU, v=55+rand()*135;
    const rear=type==='smoke'||type==='dirt'||type==='spark';
    const side=rand()<.5?-26:26;
    race.particles.push({x:k.x+(rear?cos(k.angle)*side-sin(k.angle)*36:0),
      y:k.y-(rear?sin(k.angle)*side+cos(k.angle)*36:0),
      type,dx:v*sin(a),dy:v*cos(a),z:rear?4:24,dz:rear?40:185+rand()*163,
      size:rand()*7+4,life:rear?.36:.67});
  }
}
function stepEffects(dt) {
  race.shake=max(0,race.shake-dt);
  race.pass=max(0,race.pass-dt);
  race.toastTime=max(0,race.toastTime-dt);
  for(const p of race.particles) {
    p.x+=p.dx*dt;p.y+=p.dy*dt;p.z+=p.dz*dt;p.dz-=528*dt;p.life-=dt;
  }
  race.particles=race.particles.filter(p=>p.life>0);
}
function humanInput() {
  return {gas:keys.has('ArrowUp')||keys.has('KeyW'),
    brake:keys.has('ArrowDown')||keys.has('KeyS'),
    turn:Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')),
    drift:keys.has('ShiftLeft')||keys.has('ShiftRight')};
}
const gatesPerLap=12;
function scoreProgress(k) {
  if(k.finish) return;
  const pos=track.closest(k.x,k.y);
  const travel=courseDelta(pos.s,k.course);
  k.course=pos.s;k.lane=pos.offset;
  k.progress+=travel;
  // Only accept gates in order. Backing up and recrossing the stripe can't
  // increase progress, and the first grid crossing counts as lap one's start.
  if(k.progress<k.gate*lapLength/gatesPerLap || travel<=0) return;
  if(k.gate%gatesPerLap===0) {
    k.laps.push(race.time-k.lastSplit);
    k.lastSplit=race.time;
    if(k.lap===3) k.finish=race.time;
    else {
      k.lap++;
      if(k.player) {message(k.lap===3?'FINAL LAP':'LAP 2',1.6);playSound('lap')}
    }
  }
  k.gate++;
}
function rankDrivers() {
  race.order.sort((a,b)=>a.finish&&b.finish?a.finish-b.finish:a.finish?-1:b.finish?1:b.progress-a.progress||a.id-b.id);
  race.order.forEach((k,i)=>{
    if(k.player && k.rank>i+1 && race.time>2) race.pass=1.05;
    k.rank=i+1;
  });
}
function updateCamera(dt) {
  const k=race.you,c=race.camera;
  const release=clamp(race.time/1.2,0,1),ease=release*release*(3-2*release);
  const chase=mix(k.heading,k.heading+angleDiff(k.angle-k.heading),.28);
  c.angle+=angleDiff(chase-c.angle)*(1-Math.exp(-dt*6));
  c.x=k.x;c.y=k.y;
  c.base=mix(630,553,ease);
  c.zoom=mix(c.zoom,mix(1.36,1.13-clamp(k.speed/800,0,1)*.18,ease),1-Math.exp(-dt*4));
}
function stepRace(dt) {
  if(race.mode==='paused'||demo) return;
  race.clock+=dt;
  if(race.mode==='menu'||race.mode==='results') return;
  stepEffects(dt);
  if(race.mode==='countdown') {
    const prev=Math.ceil(race.count);
    race.count-=dt;
    if(race.count<=0) {
      race.mode='race';message('GO!',.93);playSound('go');
    } else if(Math.ceil(race.count)!==prev) playSound('tick');
    return;
  }
  race.time+=dt;
  for(const k of race.drivers) {
    if(!k.finish) driveKart(k,k.player?humanInput():cpuInput(k),dt);
    else k.speed=0;
  }
  bumpKarts(race.drivers);
  for(const k of race.drivers) scoreProgress(k);
  rankDrivers();
  tickItems(dt);
  updateCamera(dt);
  if(race.you.finish) {
    race.mode='results';race.endClock=race.clock;
    playSound('finish');
  }
}
