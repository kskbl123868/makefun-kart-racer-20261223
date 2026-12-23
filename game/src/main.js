'use strict';
function togglePause() {
  if(race.mode==='paused')race.mode=race.beforePause;
  else if(race.mode==='race'||race.mode==='countdown') {
    updateMotor(race.you,false);
    race.beforePause=race.mode;race.mode='paused';keys.clear();
  }
}
function command(action) {
  unlockSound();
  demo=false;
  if(action==='mute') muted=!muted;
  if(action==='start') newRace();
  if(action==='use' && race.mode==='race')useItem(race.you);
  if(action==='pause') togglePause();
}
function setPointer(e) {
  const rect=canvas.getBoundingClientRect();
  pointer.x=(e.clientX-rect.left)*1280/rect.width;
  pointer.y=(e.clientY-rect.top)*720/rect.height;
}
canvas.addEventListener('pointermove',setPointer);
canvas.addEventListener('pointerdown',e=>{
  setPointer(e);unlockSound();
  const button=buttons.find(inside);
  if(button) command(button.action);
});
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.code)) e.preventDefault();
  if(e.repeat)return;
  unlockSound();
  if(e.code==='KeyR') command('start');
  else if(e.code==='KeyP'||e.code==='Escape')command('pause');
  else if(e.code==='KeyM')command('mute');
  else if(e.code==='Enter'||e.code==='Space') {
    if(race.mode==='menu'||race.mode==='results') command('start');
    else if(race.mode==='paused') command('pause');
    else command('use');
  } else if(e.code.startsWith('Arrow')||['KeyW','KeyA','KeyS','KeyD'].includes(e.code)) demo=false;
  keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{
  keys.clear();
  if(!demo && (race.mode==='countdown'||race.mode==='race'))togglePause();
});

const scene=new URLSearchParams(location.search).get('scene');
if(['grid','race','items','finish'].includes(scene)) setupScene(scene);
else newRace('menu');
let previous=performance.now(),accumulator=0;
function advanceFrame(t) {
  if(t<=previous)return;
  accumulator+=clamp((t-previous)*.001,0,.12);
  previous=t;
  while(accumulator>=fpsStep) {stepRace(fpsStep);accumulator-=fpsStep}
  updateMotor(race.you,race.mode==='race'&&!demo);
  render();
}
function frame(t) {
  advanceFrame(t);
  requestAnimationFrame(frame);
}
render();
requestAnimationFrame(frame);

// Some embedded browsers keep a visible canvas but suspend animation frames.
// Only supply ticks while that happens. A hidden window never drives the race.
setInterval(()=>{
  const now=performance.now();
  if(!document.hidden && !demo && now-previous>65)advanceFrame(now);
},33);
