'use strict';
const orchard=[],meadow=[];
const ponds=[[-722,275,330,390],[1100,100,428,481],[2750,-1030,346,194],[-735,-1540,334,480]];
function atPond(x,y,margin=0) {
  return ponds.some(([a,b,w,h])=>((x-a)/(w+margin))**2+((y-b)/(h+margin))**2<1);
}
function plantOrchard() {
  const rand=randomStream(25791);
  for(let x=-1510;x<5020;x+=63) for(let y=-3420;y<3280;y+=64) {
    const a=x+rand()*53,b=y+rand()*51;
    const road=track.closest(a,b);
    if(road.dist<278||(b>620&&shortcut.closest(a,b).dist<110)||atPond(a,b,15)) continue;
    const seed=rand();
    meadow.push({x:a,y:b,seed});
    if(road.dist<384 || (abs(a)<510 && abs(b)<740)) continue;
    if(rand()>.80) orchard.push({x:a,y:b,size:.7+rand()*.56,
      style:seed<.09?2:seed<.29?1:0,fn:drawTree});
    else if(rand()<.14) orchard.push({x:a,y:b,size:.6+rand()*.95,fn:drawShrub});
  }
  // Fences, route boards, and the peach fans lining the start straight.
  for(let s=0;s<lapLength;s+=110) for(const side of [-1,1]) {
    const p=track.at(s,320*side),p2=track.at(s+110,320*side);
    if(shortcut.closest(p.x,p.y).dist<166) continue;
    const bend=angleDiff(track.at(s+230).angle-track.at(s-170).angle);
    const turn=abs(bend)>.44 && bend*side<0;
    const grid=s<445||lapLength-s<851;
    if(grid || turn || sin(s*.005+side)>.45) {
      orchard.push({...p,to:p2,fn:fence});
      if(grid) {
        const flag=floor(s/110)%2===0;
        if(flag) orchard.push({...track.at(s,328*side),side,fn:raceFlag});
        for(let i=0;i<2;i++) orchard.push({...track.at(s+26+i*51,366*side),mood:rand(),fn:spectator});
      } else if(turn && s%330===0) orchard.push({...p,side:-side,fn:directionBoard});
    }
  }
  for(const [x,y,size,style] of [[-475,-88,1.04,0],[-465,-345,1.1,0],[-453,-550,1,1],
    [485,-202,1.16,0],[491,46,1.17,0],[486,-474,.96,1],[664,140,1,0],[-390,470,.84,0]]) {
    orchard.push({x,y,size,style,fn:drawTree});
  }
  for(const [x,y] of [[1516,1386]]) orchard.push({x,y,fn:shortcutBoard});
}
function drawGrass() {
  for(const v of meadow) {
    const p=project(v.x,v.y);
    if(!inView(p,34))continue;
    const {x,y,s}=p,r=v.seed;
    if(r>.8) oval(x,y,(16+r*10)*s,16*s,'#a8e15a');
    else if(r<.25)oval(x,y,18*s,11*s,'#87cd46');
    if(r>.68) {
      move(x,y,s);
      path([-9,4,-13,-6,-4,1,-4,-10,1,-1,9,-7,6,4],'#62b544');
      restore();
    } else if(r<.18) {
      move(x,y,s*(.65+r*4));
      for(let j=0;j<3;j++){
        let a=j*2.09+r*45,fx=cos(a)*14,fy=sin(a)*10;
        oval(fx+2,fy+4,7,4,'#67b947');
        dot(fx,fy,5,j===1?'#ff724f':cream);dot(fx,fy,2.4,gold);
      }
      restore();
    }
  }
  for(const [x,y,w,h] of ponds) {
    if(!inView(project(x,y),w+h)) continue;
    for(const [o,c] of [[22,'#58ac52'],[15,'#ffe285'],[2,'#317f87'],[-5,'#6ae2cd'],[-24,'#36bcdc']]) {
      const shape=[];
      for(let i=0;i<84;i++) {
        const a=i*TAU/84,rad=o+sin(a*6)*10;
        const p=project(x+(w+rad)*sin(a),y+(h+rad)*cos(a));
        shape.push(p.x,p.y);
      }
      path(shape,c);
    }
    for(let i=0;i<40;i++) {
      const a=i*13.46,r=(i*37%40)*.023;
      const p=project(x+w*r*sin(a),y+h*r*cos(a));
      if(!inView(p,40)) continue;
      move(p.x,p.y,p.s);
      if(i%5===0) {
        oval(0,0,23,12,'#268876');oval(0,-3,23,12,'#72d85c');
        path([0,-3,23,-7,19,4],'#36bcdc');
        if(i%2===0) {oval(-4,-11,11,7,'#ff95ba');dot(-4,-14,5,cream)}
      }else line([-18,2,-4,2,2,-1,15,-1],'#8cebf2',4);
      restore();
    }
  }
}
function puff(x,y,r,colors) {
  const [dark,base,bright]=colors;
  dot(x,y,r,dark);
  dot(x-1,y-r*.19,r*.84,base);
  oval(x-r*.29,y-r*.6,r*.43,r*.23,bright,null,0,-.48);
}
// Cache only static artwork at double resolution. Depth, scale and shadows
// are placed in the scene every frame, like the animated kart sprites.
const foliageCache=[];
function foliage(style,art) {
  if(!foliageCache[style]) {
    const sheet=document.createElement('canvas'),old=g;
    sheet.width=400;sheet.height=432;
    g=sheet.getContext('2d');
    g.lineJoin=g.lineCap='round';
    move(200,360,2);
    art(style);restore();
    g=old;
    foliageCache[style]=sheet;
  }
  g.drawImage(foliageCache[style],-100,-180,200,216);
}
function drawTree(t,p) {
  if(p.y>eye.base-10 && abs(p.x-640)<153*p.s) g.globalAlpha=.32;
  g.scale(t.size,t.size);
  foliage(t.style,treeArt);
}
function treeArt(style) {
  const colors=[['#218755','#46bb50','#91dc45'],['#ca5365','#ff8591','#ffbd98'],['#cb7536','#ffb54b','#ffde68']][style];
  oval(10,0,79,32,'#337a4173');
  path([-28,2,-14,-16,-19,-79,19,-79,14,-18,28,2,14,7,4,2,-5,10,-13,4],'#854133','#502f3a',4);
  path([-14,1,-8,-14,-11,-48,2,-49,-3,-15,-1,2],'#d3743c');
  const clumps=[[0,-80,55],[-42,-67,32],[38,-68,38],[-36,-103,31],[24,-109,40],[0,-128,30]];
  for(const [x,y,r] of clumps) dot(x,y,r+3,'#285443');
  for(const [x,y,r] of clumps) dot(x,y,r,colors[0]);
  for(const [x,y,r] of clumps) puff(x,y-5,r*.92,colors);
  for(const [x,y] of [[44,-78],[-38,-66],[-16,-113],[11,-51],[20,-135]]) {
    if(!style) drawPeach(x,y,.54);
    else {
      dot(x,y,6,'#ffe6bc');
      dot(x+6,y-7,4,'#fff2bb');
    }
  }
}
function drawShrub(t) {
  g.scale(t.size,t.size);
  foliage(3,shrubArt);
}
function shrubArt() {
  oval(4,0,35,14,'#31844880');
  for(const [x,y,r] of [[-19,-14,15],[19,-12,17],[1,-20,24]]) puff(x,y,r,['#24744c','#37aa56','#a2db45']);
  for(let i=0;i<3;i++) dot(i*14-14,-16-sin(i*23)*6,4,i?cream:'#ff6b78');
}
function fence(t,p) {
  const q=project(t.to.x,t.to.y),dx=(q.x-p.x)/p.s,dy=(q.y-p.y)/p.s;
  if(hypot(dx,dy)>275) return;
  for(const y of [-13,-30]) {
    const points=[0,y,dx,y+dy];
    line(points,'#774137',13);
    line(points,'#d47a37',9);line([0,y-3,dx,dy+y-3],'#ffd266',3);
  }
  box(-7,-45,14,50,3,'#ad582c','#69363c',3);
  box(-7,-45,14,8,3,'#ffd767');dot(0,-29,2.8,'#633039');
}
function raceFlag(t) {
  move(0,0,1,t.side*.025);
  g.scale(t.side,1);
  line([0,0,0,-124],ink,8);line([-1,0,-1,-121],cream,4);
  dot(0,-126,6,gold,ink,2.4);
  path([0,-120,58,-111,45,-89,54,-70,0,-79],'#f34450',ink,3);
  drawPeach(25,-93,.59,true);
  restore();
}
function spectator(t) {
  const c=['#ff9157','#fff799','#ffa194','#ff724b'][floor(t.mood*4)];
  const wave=sin(5*race.clock+t.mood*22)*10;
  shadow(0,0,22,10);
  for(const i of [-1,1]){
    dot(i*20,-23+i*wave,7,cream,ink,2);
    oval(i*8,-3,9,6,'#743140',ink,2);
  }
  dot(0,-25,20,c,ink,2.8);
  oval(7,-46,11,5,'#8acf39',ink,2.2,-.53);
  oval(-6,-45,7.5,4,'#69bf49',ink,2.2,.45);
  for(const i of [-1,1]){oval(i*7,-27,2.2,4,ink);oval(i*13,-21,3.5,2.6,'#ef5758')}
  oval(0,-20,3,4,ink);
}
function directionBoard(t) {
  box(-6,-66,12,67,4,'#b86236',ink,3);
  box(-43,-91,86,55,6,gold,ink,4);
  g.scale(t.side,1);
  for(const i of [-18,14])path([i-14,-83,i+3,-83,i+18,-64,i+3,-45,i-14,-45,i+1,-64],ink);
}
function shortcutBoard() {
  box(-6,-64,12,65,4,'#a85039',ink,3);
  path([-54,-93,38,-93,62,-68,38,-42,-54,-42],'#f7ba5d',ink,4);
  pop('CUT',-4,-67,28,cream,2,0,'center',2);
}
function orchardSprites() {
  for(const o of orchard) sprite(o,o.fn,193);
}
plantOrchard();
