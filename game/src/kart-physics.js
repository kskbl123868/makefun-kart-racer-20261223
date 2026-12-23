'use strict';
// Drivers are ordered by grid slot. The coloured shells are also used on the map.
const roster=[
  ['Bean','frog','#3dd786','#07896a'], ['Pip','chick','#ffcd27','#dd7c19'],
  ['Mochi','bunny','#fc76b9','#c33577'], ['Cobalt','panda','#5198ff','#305bc8'],
  ['Bram','bat','#ac89ff','#6938a2'], ['Maple','bear','#ff9232','#d04421'],
  ['Fizz','fox','#ff4846','#be2044'], ['Skye','cat','#38e5eb','#087eb4']
];
function makeDriver(id) {
  const [name,animal,color,shade]=roster[id], row=floor((id+(id>=3?1:0))/3);
  const k={id,name,animal,color,shade,player:id===6,speed:0,turn:0,slide:0,charge:0,
    boost:0,spin:0,immune:0,shield:0,impactX:0,impactY:0,blink:0,pad:0,hop:0,
    item:null,useAfter:0,lap:1,gate:1,finish:0,laps:[],lastSplit:0,offRoad:false,dirt:false,
    rank:id+1,marks:[],dust:0,wrong:0,driftLock:0,targetLane:0};
  placeOnTrack(k,[-157,-310,-462][row]-([0,1,2,0,1,0,1,2][id])*2,[-158,0,158,-96,96,-158,0,158][id]);
  return k;
}
function giveBoost(k,amount) {
  k.boost=max(k.boost,amount);
  if(k.player) playSound('boost');
  burst(k,'spark',9);
}
function endDrift(k,boost) {
  if(boost && k.charge>=.45) giveBoost(k,k.charge>=1?.99:.55);
  k.slide=0;k.charge=0;
}
function driveKart(k,input,dt) {
  const {road,path,dirt,grass}=groundAt(k.x,k.y);
  k.offRoad=grass;k.dirt=dirt;
  for(const timer of ['boost','immune','shield','spin','pad','hop','blink','driftLock']) k[timer]=max(0,k[timer]-dt);
  const spinning=k.spin>0,steer=spinning?0:input.turn;
  const forward=input.gas&&!spinning,brake=input.brake&&!spinning;
  k.turn=mix(k.turn,steer,1-Math.exp(-dt*11));
  const slip=abs(k.speed)/550;
  if(!k.slide && !k.driftLock && input.drift && abs(steer)>.22 && k.speed>205 && !grass && !brake) {
    k.slide=Math.sign(steer);
    k.hop=.23;
  }
  if(k.slide) {
    if(!input.drift || k.speed<155 || grass || brake) {
      endDrift(k,!grass&&!brake);
      k.driftLock=.16;
    } else {
      const before=k.charge;
      k.charge=min(1.25,k.charge+dt*(.76+.31*abs(k.turn)));
      if(k.player&&((before<.45&&k.charge>=.45)||(before<1&&k.charge>=1))) playSound('charge');
    }
  }

  const turbo=k.boost>0;
  const cap=spinning?180:grass?(turbo?516:212):turbo?787:(dirt?507:(k.player?578:555))*(input.pace||1);
  if(spinning) k.speed*=Math.exp(-dt*2.6);
  else if(brake) k.speed=max(-191,k.speed-dt*(k.speed>0?615:245));
  else if(turbo || forward) k.speed=min(max(k.speed,cap),k.speed+dt*(turbo?910:385-120*slip));
  else k.speed=Math.sign(k.speed)*max(0,abs(k.speed)-dt*(92+70*slip));
  if(k.speed>cap) k.speed=max(cap,k.speed-(grass?1040:510)*dt);

  const turnRate=(k.slide?k.turn*1.58+k.slide*.94:k.turn*1.97)*(1.16-.18*slip);
  k.angle+=turnRate*dt*clamp(k.speed/99,-1,1);
  // Mild steering assistance when the stick is released. The kart can still
  // reverse, take the dirt lane or turn all the way round.
  let guidance=dirt?path:road;
  if(!spinning && !k.slide && k.speed>15 && abs(k.turn)<.19) {
    const d=angleDiff(guidance.angle-k.angle);
    if(abs(d)<.52) k.angle+=d*dt*(dirt?1.1:2.25);
  }
  k.heading+=angleDiff(k.angle-k.heading)*(1-Math.exp(-dt*(dirt?3.3:k.slide?5.6:12)));
  k.x+=(sin(k.heading)*k.speed+k.impactX)*dt;
  k.y+=(cos(k.heading)*k.speed+k.impactY)*dt;
  k.impactX*=Math.exp(-dt*4.7);k.impactY*=Math.exp(-dt*4.7);

  // A soft bank at the outside of the run-off keeps the orchard navigable.
  if(grass) {
    const edge=path&&path.dist-dirtWidth<road.dist-roadWidth?path:road;
    const limit=edge===road?roadWidth+103:dirtWidth+92;
    if(edge.dist>limit) {
      const f=clamp((edge.dist-limit)/edge.dist,0,.4);
      k.x=mix(k.x,edge.x,f);k.y=mix(k.y,edge.y,f);
      const correction=angleDiff(edge.angle-k.angle);
      if(abs(correction)<1.95) k.angle+=correction*dt*4.8;
    }
  }
  if(!spinning && !k.pad) for(const p of zipPads) {
    if(distance(k,p)<63) {giveBoost(k,.67);k.pad=1.2;break}
  }
  k.wrong=cos(k.heading-guidance.angle)*Math.sign(k.speed)<-.3 && abs(k.speed)>70?k.wrong+dt:0;
  if(k.slide||spinning||turbo||((grass||dirt)&&slip>.27)) {
    k.dust-=dt;
    if(k.dust<=0) {
      k.dust=.034;
      k.marks.push({x:k.x-24*sin(k.heading),y:k.y-24*cos(k.heading),a:k.heading,
        time:race.time,turbo,slip:k.slide||spinning});
      burst(k,grass||dirt?'dirt':spinning||k.charge<.45&&!turbo?'smoke':'spark',2);
    }
  }
  while(k.marks.length && k.marks[0].time<race.time-.86) k.marks.shift();
}
function bumpKarts(drivers) {
  for(let i=0;i<drivers.length;i++) for(let j=0;j<i;j++) {
    const a=drivers[i],b=drivers[j],d=distance(a,b);
    if(d>=76||a.finish||b.finish) continue;
    const nx=d?(a.x-b.x)/d:1,ny=d?(a.y-b.y)/d:0,push=(76-d)*.51;
    a.x+=nx*push;a.y+=ny*push;b.x-=nx*push;b.y-=ny*push;
    const closing=(b.speed*sin(b.heading)-a.speed*sin(a.heading))*nx+
      (b.speed*cos(b.heading)-a.speed*cos(a.heading))*ny;
    if(closing>20 && !a.blink && !b.blink) {
      const impulse=clamp(closing*.64,61,250);
      a.impactX+=nx*impulse;a.impactY+=ny*impulse;
      b.impactX-=nx*impulse;b.impactY-=ny*impulse;
      a.blink=b.blink=.19;
      if(a.player||b.player) playSound('bump');
    }
  }
}
