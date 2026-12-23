'use strict';
let buttons=[],pointer={x:-1,y:-1};
function formatTime(t) {
  const v=floor(t*100+.0001),pad=n=>String(n).padStart(2,'0');
  return pad(floor(v/6000))+':'+pad(floor(v/100)%60)+'.'+pad(v%100);
}
function ordinal(pos) {return pos===1?'st':pos===2?'nd':pos===3?'rd':'th'}
function panel(x,y,w,h,r=18,fill=ink,edge=cream) {
  box(x-2,y+5,w+4,h,r,ink,ink,4);
  box(x,y,w,h,r,fill,edge,3);
}
function hitArea(x,y,w,h,action) {
  const area={x,y,w,h,action};buttons.push(area);return inside(area);
}
function inside(area) {
  return pointer.x>=area.x&&pointer.x<=area.x+area.w&&pointer.y>=area.y&&pointer.y<=area.y+area.h;
}
function racePosition() {
  const k=race.you;
  move(34,65,1,-.035);
  pop(k.rank,33,4,96,gold,6,.17);
  pop(ordinal(k.rank),94,-15,38,gold,4,.17);
  pop('/ 8',104,23,28,white,3,.17);
  restore();
  move(30,125);
  g.transform(1,0,-.11,1,0,0);
  panel(0,0,170,43,13);
  checkers(12,11,32,20,5,3);
  type('LAP',78,24,21,cream,null,0,0);
  type(k.lap+'/3',132,24,27,gold,null,0,0);
  restore();
  if(race.pass>0) {
    move(106,205);
    path([-56,5,-43,-11,-30,5,-38,5,-38,13,-48,13,-48,5],'#7cfa85',ink,3);
    pop('PASS!',11,3,24,'#7cfa85',3);
    restore();
  }
}
function raceClock() {
  panel(974,28,210,52,24);
  dot(1003,54,13,gold);box(998,35,10,4,2,gold);
  line([1003,46,1003,55,1009,58],ink,3.3);
  type(formatTime(race.time),1099,56,31,white,null,0,.09,'center',.035);
  const hover=hitArea(1196,21,65,68,'pause');
  move(1228,53,hover?1.06:1);
  dot(0,4,30,ink,ink,3);dot(0,0,28,gold,ink,4);
  g.beginPath();g.arc(0,0,23,PI*1.09,PI*1.75);paint(null,cream,3);
  for(const i of [-1,1])box(i*5.6-3.6,-11,7.2,22,2.5,ink);
  restore();
}
function miniMap() {
  move(138,583);
  box(-118,-116,236,230,45,'#28233c61');
  function trace(route,lineWidth,color) {
    const points=[];
    for(let i=0;i<=route.n;i+=3)points.push((route.line[i].x-1630)*.052,(-route.line[i].y-83)*.047);
    line(points,color,lineWidth);
  }
  save();g.translate(1,4);trace(track,18,'#1b1833b5');restore();
  trace(shortcut,10,ink);trace(shortcut,5,'#f6a843');
  trace(track,20,ink);trace(track,15,cream);trace(track,10,'#4d4d65');
  checkers(-97,-8,24,10,5);
  const order=race.drivers.filter(k=>!k.player).concat(race.you);
  for(const k of order) {
    const x=(k.x-1630)*.052,y=(-k.y-83)*.047;
    if(k.player) {
      move(x,y,1,k.angle);
      path([0,-16,12,11,0,7,-12,11],white,ink,3);
      path([0,-10,7,7,0,4,-7,7],peachRed);restore();
    } else dot(x,y,6.3,k.color,ink,2.5);
  }
  restore();
}
function powerIcon(id) {
  if(id==='boost') {
    move(0,-3,1.18,.66);
    path([-8,11,-9,28,-4,24,0,36,7,19,9,11],gold,ink,2.6);
    path([-1,-28,-20,10,-18,20,0,12,18,20,20,10],peachRed,ink,3);
    oval(0,-4,12,22,cream,ink,3);
    path([-11,-12,0,-31,11,-12],peachRed,ink,3);
    dot(0,0,6,'#42eaff',ink,2.6);restore();
  } else if(id==='acorn') {move(0,-1,1.28,.19);acornIcon();restore()}
  else if(id==='shield') {
    dot(0,0,29,'#45bfff',cream,3);dot(-2,-4,23,'#39e1ed');
    path([-16,-12,0,-19,16,-12,13,7,0,18,-13,7],cream,'#167fc9',3);
    path([0,-14,11,-9,8,4,0,13],'#6fffff');
    star(19,-18,11,white,null,0,4,.3);
  } else if(id==='slick') {
    oval(0,14,31,13,'#9634bb',ink,3);
    oval(-3,13,18,6,'#e682fb');
    g.beginPath();g.moveTo(0,-33);g.bezierCurveTo(0,-23,-37,9,0,11);
    g.bezierCurveTo(33,10,10,-16,0,-33);paint('#be53cc',ink,3);oval(-5,-5,3,6,white);
  } else type('?',0,3,56,'#848099',null,0,.11);
}
function heldItem() {
  const k=race.you;
  const hover=hitArea(1134,366,122,145,'use');
  move(1195,420,hover?1.06:1);
  panel(-54,-54,108,108,25,k.item?'#f69b2d':'#46445f');
  box(-46,-46,92,92,18,k.item?'#ffe04c':ink,ink,3);
  if(k.item) {
    for(let i=0;i<9;i++){
      move(0,0,1,i*TAU/9);
      path([0,0,0,-42,12,-40],'#fff38a');
      restore();
    }
  }
  powerIcon(k.item);
  box(-43,39,86,28,8,cream,ink,3);
  type('SPACE',0,54,17,ink,null,0,.04);
  if(k.item)pop(itemNames[k.item].toUpperCase(),0,94,20,cream,3);
  restore();
}
function speedometer() {
  const k=race.you,km=Math.round(abs(k.speed)*.242),power=k.boost?1:k.charge;
  pop(String(km).padStart(3,'0'),1121,605,67,k.boost?gold:white,5,.17,'right');
  pop('KM/H',1186,617,27,cream,3);
  move(970,650);
  g.transform(1,0,-.16,1,0,0);
  panel(0,0,269,31,12);
  for(let i=0;i<10;i++) {
    const lit=power*10>i;
    box(33+i*23,6,19,19,3,lit?(power>=1?'#ff9b27':power>=.45?'#47e4ff':gold):'#56546c');
    if(lit)box(34+i*23,7,17,4,2,cream);
  }
  path([7,-9,29,-9,19,9,30,9,1,42,8,20,-2,20],gold,ink,3);
  restore();
  if(k.boost)pop('BOOST!',1101,548,28,gold,3);
  else if(k.slide)pop(k.charge>=.45?'RELEASE!':'DRIFT',1101,548,25,'#5ef6ff',3);
  else if(k.dirt)pop('DIRT CUT',1101,548,24,gold,3);
}
function driverPointer() {
  const k=race.you,p=project(k.x,k.y);
  const y=p.y-p.s*(k.shield?104:84)-sin(race.clock*4)*3;
  move(p.x,y,min(1.12,p.s));
  if(race.time<3||k.spin)pop(k.spin?'OUCH!':'YOU',0,-24,23,gold,3);
  path([-14,-7,14,-7,0,7],gold,ink,3);
  restore();
}
function showFinish() {
  const first=race.you.rank===1;
  const r=randomStream(765);
  for(let i=0;i<95;i++) {
    const x=r()*1280, y=(r()*738+race.clock*118)%740;
    move(x,y,1,r()*TAU+race.clock*4);
    box(-4,-8,8,15,2,[peachRed,cream,gold,'#56dfe7'][i%4]);restore();
  }
  move(640,169,1,-.045);
  path([-240,-18,-337,-18,-311,13,-337,49,-204,48,-204,-18],peachRed,ink,5);
  path([240,-18,337,-18,311,13,337,49,204,48,204,-18],peachRed,ink,5);
  panel(-254,-50,508,105,19);
  checkers(-234,-28,54,56,4,4);
  checkers(180,-28,54,56,4,4);
  pop(first?'1st PLACE!':'FINISH!',0,5,55,gold,4);
  restore();
  pop('SUNBEAM ORCHARD',640,264,26,cream,3);
}
function raceHud() {
  if(race.mode==='results') showFinish();
  racePosition();raceClock();miniMap();heldItem();speedometer();driverPointer();
  if(race.mode==='results')return;
  if(race.mode==='countdown'||race.toastTime&&race.toast==='GO!') {
    const count=race.mode==='countdown'?min(3,Math.ceil(race.count)):'GO!';
    pop(count,640,429,64,gold,6,.17,'center',6);
  } else if(race.toastTime) pop(race.toast,640,135,47,gold,5);
  else if(race.you.wrong>.69)pop('WRONG WAY',640,124,34,gold,4);
  else if(race.acorns.some(a=>a.target.player&&distance(a,race.you)<450))
    pop('ACORN!',640,49,29,'#ff9362',4);
}
function uiButton(x,y,w,h,label,action,primary=false) {
  const hover=hitArea(x-w/2,y-h/2,w,h,action);
  move(x,y,hover?1.045:1);
  panel(-w/2,-h/2,w,h,17,hover?white:primary?gold:cream,ink);
  type(label,0,2,primary?30:23,ink,null,0,.12);
  restore();
}
function menuScreen() {
  g.fillStyle='#21193961';g.fillRect(0,0,1280,720);
  move(640,157,1,-.055);
  drawPeach(-262,5,3.27,true);
  pop('PEACH PIT',64,-27,94,cream,7,.16,'center',9);
  pop('RALLY',62,69,112,gold,7,.16,'center',9);
  restore();
  panel(362,312,556,205,26);
  checkers(392,335,55,32,7,4);
  checkers(833,335,55,32,7,4);
  type('SUNBEAM ORCHARD',640,354,30,gold);
  type('3 laps   •   8 racers   •   1 dirt shortcut',640,392,20,cream,null,0,.05);
  line([400,418,880,418],'#615675',2);
  type('WASD / Arrows',467,448,19,white);
  type('Shift',638,448,20,white);
  type('Space / Enter',801,448,19,white);
  type('Drive & reverse',467,481,17,'#ffcc84',null,0,0);
  type('Drift & release',638,481,17,'#ffcc84',null,0,0);
  type('Use item',801,481,17,'#ffcc84',null,0,0);
  uiButton(640,581,331,74,'START RACE  ►','start',true);
  pop('ENTER to start     •     P pause     •     R restart     •     M sound',640,660,19,cream,2,.04);
}
function pauseScreen() {
  g.fillStyle='#20163783';g.fillRect(0,0,1280,720);
  panel(387,137,506,446,27);
  pop('PAUSED',640,209,58,gold,4);
  type('Hold Shift into a turn. Release for a boost!',640,278,20,cream,null,0,.03);
  uiButton(640,352,352,68,'RESUME','pause',true);
  uiButton(640,436,352,56,'RESTART RACE','start');
  uiButton(640,512,352,56,muted?'SOUND OFF':'SOUND ON','mute');
}
function resultsScreen() {
  g.fillStyle='#2016378a';g.fillRect(0,0,1280,720);
  panel(322,53,636,602,32);
  pop(race.you.rank===1?'VICTORY!':'RESULTS',640,119,64,gold,4);
  type('SUNBEAM ORCHARD    •    3 LAPS',640,179,23,cream);
  for(let i=0;i<8;i++) {
    const k=race.order[i],y=226+39*i;
    box(358,y-18,564,35,10,k.player?gold:'#47435d');
    const color=k.player?ink:cream;
    type((i+1)+ordinal(i+1),403,y+1,21,color);
    dot(459,y,11,k.color,ink,2);
    type(k.name+(k.player?'   (YOU)':''),489,y+1,21,color,null,0,.1,'left');
    const gap=max(1,Math.round((3*lapLength-k.progress)*.19));
    type(k.finish?formatTime(k.finish):gap+' m left',895,y+1,20,color,null,0,.05,'right');
  }
  type('Best lap   '+formatTime(min(...race.you.laps)),640,545,21,gold);
  uiButton(640,601,320,60,'RACE AGAIN','start',true);
}
function render() {
  buttons=[];
  save();
  if(race.shake) g.translate(sin(race.time*131)*race.shake*18,0);
  renderWorld();restore();
  if(race.mode==='menu') menuScreen();
  else if(race.mode==='paused') pauseScreen();
  else if(race.mode==='results'&&race.clock-race.endClock>2.65)resultsScreen();
  else raceHud();
  canvas.style.cursor=buttons.some(inside)?'pointer':'default';
}
