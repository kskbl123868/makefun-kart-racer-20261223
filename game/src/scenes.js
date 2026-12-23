'use strict';
// Photo mode sets up reproducible moments, then leaves simulation time parked
// until the first input. Every kart, projection and effect is shared with play.
function setupScene(name) {
  newRace('race');
  demo=true;
  race.clock=2.52;
  const k=race.you,others=race.drivers.filter(d=>d!==k);
  if(name==='grid') {message('GO!');return}
  const finish=name==='finish',corner=name==='race';
  const start=finish?lapLength*3+10:lapLength+(corner?4895:8580);
  race.time=finish?86.37:corner?40.71:49.23;
  const slots=finish?[[0,0],[-121,-169],[-148,168],[-398,-69],[-390,105],[-540,-146],[-753,51],[-1100,-120]]:
    corner?[[0,-54],[303,148],[203,-125],[63,126],[-315,-123],[-325,100],[-446,-98],[-521,50]]:
    [[0,-31],[721,40],[292,37],[-38,-185],[-8,151],[-303,0],[-350,-106],[-517,92]];
  for(const [i,d] of [k,...others].entries()) {
    const [gap,lane]=slots[i];
    placeOnTrack(d,start+gap,lane);
    d.speed=finish?548:520;d.lap=finish?3:2;d.gate=floor(d.progress*12/lapLength)+1;
    d.laps=finish?[29.63,28.4]:[29.99];d.lastSplit=d.laps.reduce((a,b)=>a+b);
  }
  race.camera={x:k.x,y:k.y,angle:k.angle+(corner?-.12:.08),zoom:finish?1.24:1.21,base:finish?403:540};
  if(corner) {
    k.item='boost';k.speed=724;k.boost=.52;
    for(const d of [k,others[0],others[2]]) {
      d.slide=-1;d.charge=.89;d.turn=-.76;d.angle-=.19;
      for(let t=.55;t>0;t-=.025) {
        const p=track.at(d.progress-t*d.speed-27,d.lane+t*78);
        d.marks.push({...p,a:p.angle,time:race.time-t,slip:true,turbo:d.boost});
      }
      burst(d,'spark',12);
    }
    others[0].boost=.3;
    stepEffects(.12);
  } else if(!finish) {
    k.shield=3.7;k.item='acorn';
    others[3].item='acorn';useItem(others[3]);
    for(let i=0;i<19;i++)moveAcorn(race.acorns[0],fpsStep);
    race.slicks.push({...track.at(start+53,-133),life:8,owner:others[1]});
    strike(others[2]);others[2].spin=.58;
    stepEffects(.14);
  } else {
    race.mode='results';race.endClock=race.clock;
    k.finish=race.time;k.laps.push(k.finish-k.lastSplit);k.boost=.26;
    race.camera.angle=0;
  }
  rankDrivers();
  if(corner||finish) race.pass=0;
}
