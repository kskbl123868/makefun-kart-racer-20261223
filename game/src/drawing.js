'use strict';
const canvas=document.getElementById('race');
let g=canvas.getContext('2d',{alpha:false});
const ink='#28233c', cream='#fff7dc', gold='#ffda41', peachRed='#fa4750', white='#fffefa';
g.lineCap='round';g.lineJoin='round';
const save=()=>g.save(),restore=()=>g.restore();
function move(x,y,s=1,r=0) {save();g.translate(x,y);g.scale(s,s);if(r)g.rotate(r)}
function paint(fill,edge,w=2) {
  if(fill){g.fillStyle=fill;g.fill()}
  if(edge) {g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
}
function oval(x,y,rx,ry,fill,edge,w,r=0) {
  g.beginPath();g.ellipse(x,y,max(.01,rx),max(.01,ry),r,0,TAU);paint(fill,edge,w);
}
function dot(x,y,r,c,line,w) {oval(x,y,r,r,c,line,w)}
function box(x,y,w,h,r,fill,edge,lw) {
  g.beginPath();g.roundRect(x,y,w,h,r);paint(fill,edge,lw);
}
function path(points,fill,edge,w=2,close=true) {
  g.beginPath();g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  if(close)g.closePath();
  paint(fill,edge,w);
}
function line(points,c,w=2) {path(points,null,c,w,false)}
function star(x,y,r,color=gold,stroke=ink,w=2,n=5,inner=.53) {
  const p=[];
  for(let i=0;i<2*n;i++) {
    const a=i*PI/n,rad=i%2?r*inner:r;
    p.push(x+sin(a)*rad,y-cos(a)*rad);
  }
  path(p,color,stroke,w);
}
function type(text,x,y,size,fill=cream,edge=ink,lw=0,tilt=.15,align='center',extra=.055) {
  move(x,y);
  g.transform(1,0,-tilt,1,0,0);
  g.font='900 '+size+'px Arial, sans-serif';
  g.letterSpacing=(size>=38?size*.048:0)+'px';g.textAlign=align;g.textBaseline='middle';
  if(edge&&lw){
    g.strokeStyle=edge;g.lineWidth=lw*2+size*extra;g.strokeText(text,0,0);
  }
  if(extra){g.lineWidth=size*extra;g.strokeStyle=fill;g.strokeText(text,0,0)}
  g.fillStyle=fill;g.fillText(text,0,0);restore();
}
function pop(text,x,y,size,fill=cream,lw=4,slant=.16,align='center',depth=4) {
  type(text,x,y+depth,size,ink,ink,lw,slant,align,.08);
  type(text,x,y,size,fill,ink,lw,slant,align,.08);
}
function drawPeach(x,y,scale,face=false) {
  move(x,y,scale,-.17);
  g.beginPath();g.moveTo(0,-18);g.bezierCurveTo(-33,-32,-34,13,-1,23);
  g.bezierCurveTo(29,17,36,-28,0,-18);paint('#ff9161',ink,3.6);
  g.beginPath();g.moveTo(-22,2);g.quadraticCurveTo(-7,21,22,-3);
  g.quadraticCurveTo(20,15,-1,21);g.quadraticCurveTo(-18,14,-22,2);paint('#ff5350');
  oval(-12,-10,6,3.4,'#ffe69a',null,0,-.62);
  g.beginPath();g.moveTo(0,-15);g.quadraticCurveTo(-4,-36,-23,-31);
  g.quadraticCurveTo(-19,-15,0,-15);paint('#73d74b',ink,3);
  g.beginPath();g.moveTo(0,-15);g.quadraticCurveTo(4,-40,28,-31);
  g.quadraticCurveTo(19,-13,0,-15);paint('#bede45',ink,3);
  if(face){
    for(const i of [-1,1]) {oval(9*i,-1,2.4,4,ink);oval(15*i,5,3.5,2,'#da393e')}
    g.beginPath();g.arc(0,3,4,0,PI);paint(null,ink,2.6);
  }
  restore();
}
function checkers(x,y,w,h,n,rows=2,dark=ink,light=cream) {
  const dx=w/n,dy=h/rows;
  g.fillStyle=light;g.fillRect(x,y,w,h);
  g.fillStyle=dark;
  for(let i=0;i<n;i++) for(let j=0;j<rows;j++) if((i+j)%2===0)g.fillRect(x+i*dx,y+j*dy,dx+.35,dy+.35);
}

// Ray from the follow camera onto the flat orchard floor. Sprites share the
// exact perspective scale of the bit of road they stand on.
let eye, hx, hy, drawList=[];
function project(x,y) {
  const dx=x-eye.x,dy=y-eye.y;
  const z=dx*hx+dy*hy;
  const s=eye.zoom/(1+max(-580,z)*eye.zoom*.00064);
  return {x:640+(dx*hy-dy*hx)*s,y:eye.base-z*s*.85,s};
}
function inView(p,pad=100) {
  return p.x>-pad*p.s && p.x<1280+pad*p.s && p.y>=-pad*p.s && p.y<720+pad*p.s;
}
function sprite(obj,fn,pad=120,priority=0) {
  const p=project(obj.x,obj.y);
  if(inView(p,pad)) drawList.push({obj,p,fn,priority});
}
function shadow(x,y,w,h) {oval(x,y,w,h,'#211a3c50')}
