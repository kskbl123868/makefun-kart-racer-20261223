'use strict';
const itemNames={boost:'Rocket',slick:'Jam slick',shield:'Bubble',acorn:'Acorn'};
function placeBoxes() {
  const boxes=[];
  for(const t of [.053,.126,.236,.406,.495,.605,.688,.807,.944]) {
    for(const lane of [-154,0,154]) boxes.push({...track.at(lapLength*t,lane),lane,wait:0});
  }
  return boxes;
}
function rollItem(k) {
  // Leaders mostly defend. Trailing drivers find rockets and guided acorns.
  const choice=k.rank<=2?'sssbha':k.rank<=5?'sabhab':'ahbabb';
  return {s:'slick',a:'acorn',b:'boost',h:'shield'}[choice[floor(race.random()*choice.length)]];
}
function useItem(k) {
  if(!k.item || k.spin || k.finish) return;
  if(k.item==='boost') giveBoost(k,1.81);
  if(k.item==='shield') k.shield=5.8;
  if(k.item==='slick') {
    race.slicks.push({x:k.x-sin(k.angle)*72,y:k.y-cos(k.angle)*72,owner:k,life:11});
  }
  if(k.item==='acorn') {
    const target=race.drivers.filter(o=>o.progress>k.progress && !o.finish)
      .sort((a,b)=>a.progress-b.progress)[0];
    if(!target) {
      if(k.player) message('No target ahead');
      return;
    }
    race.acorns.push({x:k.x,y:k.y,angle:k.angle,target,life:6,progress:k.progress,trail:[]});
  }
  if(k.player && k.item!=='boost') playSound('use');
  k.item=null;
}
const spinTime=.86;
function strike(k) {
  if(k.spin||k.finish||k.immune) return;
  if(k.shield) {
    k.shield=0;k.immune=.78;
    burst(k,'bubble',16);
    if(k.player) {message('Blocked!');playSound('charge')}
    return;
  }
  endDrift(k,false);
  k.boost=0;k.spin=spinTime;k.immune=2.26;k.speed*=.55;
  burst(k,'star',13);
  if(k.player) {playSound('hit');race.shake=.28}
}
function moveAcorn(a,dt) {
  // Chase the road around bends, then lock onto the actual target.
  const gap=a.target.progress-a.progress;
  const aim=gap>370 && distance(a,a.target)>395?track.at(a.progress+213,clamp(a.target.lane,-90,90)):a.target;
  const turn=angleDiff(atan2(aim.x-a.x,aim.y-a.y)-a.angle);
  const homing=distance(a,a.target)<121?24:9;
  a.angle+=clamp(turn,-dt*homing,dt*homing);
  a.trail.push({x:a.x,y:a.y});
  if(a.trail.length>16) a.trail.shift();
  a.x+=sin(a.angle)*dt*947;a.y+=cos(a.angle)*dt*947;
  a.progress+=courseDelta(track.closest(a.x,a.y).s,a.progress);
  a.life-=dt;
  if(distance(a,a.target)<56) {strike(a.target);a.life=0}
  if(a.target.finish) a.life=0;
}
function tickItems(dt) {
  for(const b of race.boxes) {
    b.wait=max(0,b.wait-dt);
    if(!b.wait) for(const k of race.drivers) {
      if(k.item || k.spin || k.finish || distance(b,k)>55) continue;
      k.item=rollItem(k);k.useAfter=race.time+1.4+race.random()*2.8;
      b.wait=3.3;
      burst(k,'box',11);
      if(k.player) playSound('box');
      break;
    }
  }
  for(const s of race.slicks) {
    s.life-=dt;
    for(const k of race.drivers) {
      if(k===s.owner && s.life>9 || k.immune || k.finish || distance(s,k)>63) continue;
      strike(k);s.life=0;break;
    }
  }
  for(const a of race.acorns) moveAcorn(a,dt);
  race.slicks=race.slicks.filter(s=>s.life>0);
  race.acorns=race.acorns.filter(a=>a.life>0);
}
