'use strict';
const skills=[.808,.831,.776,.816,.786,.79,1,.819];
function cpuInput(k) {
  const s=k.course,look=clamp(116+k.speed*.21,119,280);
  const here=track.at(s),ahead=track.at(s+look),far=track.at(s+look*1.9);
  const bend=angleDiff(far.angle-here.angle);
  let desired=sin(s*.0026+2.87*k.id)*92+clamp(bend*104,-86,86);
  // Scout for a free capsule and, on some laps, take the shorter dirt path.
  const attempt=(k.lap+k.id)%4===0 && s>cutIn-185 && s<cutOut+10;
  if(!attempt && !k.item) {
    let best=250;
    for(const b of race.boxes) {
      const gap=courseDelta(b.s,s);
      if(b.wait || gap<0 || gap>390) continue;
      const diff=abs(b.lane-k.lane);
      if(diff<best){desired=b.lane;best=diff}
    }
  }
  for(const other of race.drivers) {
    if(other===k) continue;
    const gap=other.progress-k.progress;
    if(gap>0 && gap<140 && abs(k.lane-other.lane)<85)
      desired+=k.lane>other.lane?76:-76;
  }
  k.targetLane=mix(k.targetLane,clamp(desired,-149,149),.043);
  let goal=track.at(s+look,k.targetLane);
  if(attempt) {
    const cut=shortcut.closest(k.x,k.y);
    goal=shortcut.at(cut.s+look,24*sin(k.id*3));
  }
  const aim=atan2(goal.x-k.x,goal.y-k.y);
  const error=angleDiff(aim-k.angle);
  const turn=clamp(error*2.94+(!attempt?bend*.36:0),-1,1);
  let pace=skills[k.id]+clamp((race.you.progress-k.progress)/6350,-.078,.076);
  pace-=clamp(abs(bend)*.09-.032,0,.155);
  if(k.item && race.time>k.useAfter && !k.spin) {
    const inFront=race.drivers.some(o=>o!==k && o.progress>k.progress && !o.finish);
    if(k.item!=='acorn'||inFront) useItem(k);
  }
  const drift=k.progress<race.you.progress+260 && !attempt && !k.offRoad && abs(bend)>.55 && k.charge<.72 &&
    ((k.slide && k.slide*bend>0)||(!k.slide && turn*bend>0 && k.id%2===1));
  return {turn,gas:true,brake:abs(error)>1.1 && k.speed>277,drift,pace};
}
