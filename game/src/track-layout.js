'use strict';
const PI = Math.PI, TAU = PI*2;
const {sin, cos, atan2, hypot, abs, min, max, floor, sqrt} = Math;
const clamp = (x,a,b) => max(a,min(b,x));
const mix = (a,b,t) => a+(b-a)*t;
const mod = (x,n) => ((x%n)+n)%n;
const angleDiff = a => mod(a+PI,TAU)-PI;
const distance = (a,b) => hypot(a.x-b.x,a.y-b.y);
function randomStream(seed) {
  return () => ((seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}

const bends = [
  [0,0],[0,440],[285,900],[980,1140],[1460,1710],[2060,1790],
  [2490,1410],[2480,900],[1890,220],[1930,-210],[2350,-470],
  [3090,-440],[3470,-850],[3250,-1470],[2450,-1670],[1700,-1500],
  [1050,-1970],[430,-1770],[0,-1200],[0,-650]
];
const roadWidth = 248; // distance from the centre to the rumble strip
const dirtWidth = 103;
function catmull(points, u, loop) {
  const i = floor(u), t=u-i;
  const value = (j,axis) => points[loop?mod(i+j,points.length):clamp(i+j,0,points.length-1)][axis];
  function coord(axis) {
    let a=value(-1,axis), b=value(0,axis), c=value(1,axis), d=value(2,axis);
    return b+t*0.5*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
  }
  return {x:coord(0),y:coord(1)};
}

// Build a table indexed by distance, so that racing progress and lookahead
// remain in world units even around tight, unevenly spaced bends.
function buildRoute(points,loop) {
  const raw=[], count=(points.length-(loop?0:1))*100;
  let length=0;
  for(let i=0;i<=count;i++) {
    const p=catmull(points,i/100,loop);
    if(i) length+=distance(p,raw[i-1]);
    raw.push({...p,s:length});
  }
  const n=Math.round(length/16), step=length/n, line=[];
  for(let i=0,j=0;i<=n;i++) {
    const s=i*step;
    while(j<count-1 && raw[j+1].s<s) j++;
    const a=raw[j], b=raw[j+1], t=(s-a.s)/(b.s-a.s);
    line.push({s,x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
  }
  for(let i=0;i<=n;i++) {
    let a=line[i===0?(loop?n-1:0):i-1], b=line[i===n?(loop?1:n):i+1];
    line[i].angle=atan2(b.x-a.x,b.y-a.y);
  }
  function at(s,offset=0) {
    let f=(loop?mod(s,length):clamp(s,0,length))/step;
    let i=min(floor(f),n-1), a=line[i], b=line[i+1], t=f-i;
    let angle=a.angle+angleDiff(b.angle-a.angle)*t;
    return {x:mix(a.x,b.x,t)+offset*cos(angle),y:mix(a.y,b.y,t)-offset*sin(angle),angle,s};
  }
  function closest(x,y) {
    let index=0,best=Infinity;
    for(let i=0;i<=n;i++) {
      const p=line[i],d=(p.x-x)**2+(p.y-y)**2;
      if(d<best) {best=d;index=i}
    }
    let p=line[index], ds=(x-p.x)*sin(p.angle)+(y-p.y)*cos(p.angle);
    let s=loop?mod(p.s+ds,length):clamp(p.s+ds,0,length);
    let q=at(s);
    return {...q,offset:(x-q.x)*cos(q.angle)-(y-q.y)*sin(q.angle),dist:hypot(x-q.x,y-q.y)};
  }
  return {line,length,step,n,at,closest};
}
const track=buildRoute(bends,true), lapLength=track.length;
const shortcut=buildRoute([[545,1014],[1000,1140],[1440,1210],[1960,1280],[2320,1180],[2450,950],[2320,670]],false);
const cutIn=track.closest(1000,1140).s,cutOut=track.closest(2450,950).s;
const zipPads=[[0.183,120],[0.451,-125],[0.733,110],[0.904,-120]].map(([t,lane])=>track.at(t*lapLength,lane));
function groundAt(x,y) {
  const road=track.closest(x,y);
  const path=y>500&&x>250 ? shortcut.closest(x,y):null;
  const dirt=road.dist>roadWidth && path && path.dist<=dirtWidth+6;
  const grass=road.dist>roadWidth+14 && !dirt;
  return {road,path,grass,dirt:!!dirt};
}
function courseDelta(s,prev) {
  return mod(s-prev+lapLength/2,lapLength)-lapLength/2;
}
function placeOnTrack(k,s,lane) {
  const p=track.at(s,lane);
  Object.assign(k,{x:p.x,y:p.y,angle:p.angle,heading:p.angle,progress:s,course:mod(s,lapLength),lane});
}
