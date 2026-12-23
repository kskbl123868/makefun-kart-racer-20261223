'use strict';
let sound, muted=false;
function unlockSound() {
  if(!window.AudioContext) return;
  if(!sound) sound=new AudioContext();
  if(sound.state==='suspended') sound.resume();
}
function note(hz,to,length,delay=0,type='sine',amp=.07) {
  if(!sound||muted) return;
  const t=sound.currentTime+delay, osc=sound.createOscillator(), vol=sound.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(hz,t);
  osc.frequency.exponentialRampToValueAtTime(to,t+length);
  vol.gain.setValueAtTime(.001,t);
  vol.gain.linearRampToValueAtTime(amp,t+.009);
  vol.gain.exponentialRampToValueAtTime(.001,t+length);
  osc.connect(vol); vol.connect(sound.destination);
  osc.start(t); osc.stop(t+length+.01);
}
function playSound(id) {
  if(id==='tick') note(440,415,.16,0,'square',.04);
  if(id==='go') {note(880,925,.45,0,'square',.045);note(440,467,.45)}
  if(id==='box') [659,880,1318].forEach((h,i)=>note(h,h,.16,i*.06,'triangle',.12));
  if(id==='hit') {note(310,52,.38,0,'sawtooth');note(126,34,.2,.1)}
  if(id==='boost') {note(145,900,.34,0,'triangle',.105);note(190,740,.38,.05)}
  if(id==='use') note(860,215,.26,0,'triangle',.12);
  if(id==='bump') note(125,46,.1);
  if(id==='charge') note(550,1100,.12);
  if(id==='lap') [660,880,1100].forEach((h,i)=>note(h,h,.28,i*.1));
  if(id==='finish') [392,523,659,784,659,784,1046].forEach((h,i)=>{
    note(h,h,.44,i*.115,'triangle',.13);note(h/2,h/2,.4,i*.115);
  });
}

// A quiet two-tone motor rises with wheel speed. A short pitch drop on each
// upshift leaves room for the higher pickup and drift cues.
let motor;
function updateMotor(k,active) {
  if(!sound) return;
  if(!motor) {
    const level=sound.createGain();
    level.gain.value=0;level.connect(sound.destination);
    const voices=['triangle','sine'].map(type=>{
      const v=sound.createOscillator();
      v.type=type;v.connect(level);v.start();
      return v;
    });
    motor={voices,level};
  }
  const speed=abs(k.speed),t=sound.currentTime;
  const hz=50+speed*.184-floor(speed/196)*15+(k.boost?25:0)+(k.slide?15:0);
  const gain=active&&!muted&&!k.spin?.012+speed*.000023:0;
  motor.level.gain.setTargetAtTime(gain,t,.044);
  motor.voices[0].frequency.setTargetAtTime(hz,t,.065);
  motor.voices[1].frequency.setTargetAtTime(hz*2.02,t,.065);
}
