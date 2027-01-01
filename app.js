const $=id=>document.getElementById(id),audio=$('audio'),canvas=$('sea'),ctx=canvas.getContext('2d');
const verses=window.FUMU_VERSES;
let page=0,started=false,holding=false,lift=0,w=0,h=0,last=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Seconds in assets/fumu.mp3, grouped by FUMU_VERSES.
const starts=[
  [28.18,31.30,34.73],
  [39.52,44.62,47.04],
  [55.66,58.68,62.05],
  [66.95,72.02,75.90],
  [80.12,87.55,94.34,102.38],
  [107.53,114.88,121.79,129.62],
  [168.80,171.82,175.19],
  [180.09,185.16,189.04],
  [193.26,200.69,207.48,215.52],
  [220.67,228.02,234.93,242.76],
  [256.95,264.05],
  [272.04,279.02,286.35,293.94]
];
const cues=[{time:0,page:-1,label:'前奏'}];
starts.forEach((times,page)=>times.forEach((time,line)=>cues.push({time,page,line})));
cues.push({time:140.4,page:5,label:'間奏'},{time:304.4,page:11,label:'尾奏'});
cues.sort((a,b)=>a.time-b.time);
let active;
function syncLyrics(){
  if(!started)return;
  const t=audio.currentTime;
  let i=cues.length-1;
  while(i>0 && cues[i].time>t)i--;
  const cue=cues[i];
  if(active===cue)return;
  const box=$('lyric');
  if(!active || active.page!==cue.page || active.label!==cue.label){
    const lines=cue.label?[cue.label]:verses[cue.page];
    box.replaceChildren(...lines.map(text=>{
      const p=document.createElement('p');
      p.textContent=text;
      return p;
    }));
  }
  active=cue;
  page=cue.page;
  Array.from(box.children).forEach((p,index)=>{
    const current=index===cue.line;
    p.className=cue.label?'instrumental':current?'current':'';
    if(current)p.setAttribute('aria-current','true');
    else p.removeAttribute('aria-current');
  });
  $('page').textContent=cue.label?'♪  ·  ·  ·  ♪':'同步歌詞 '+(page+1)+' / '+verses.length;
  $('prev').disabled=page<0;
  $('next').disabled=page===starts.length-1;
}
function jump(target){
  audio.currentTime=target<0?0:starts[target][0];
  syncLyrics();
}
$('prev').onclick=()=>jump(active?.label?page:page-1);
$('next').onclick=()=>{if(page+1<starts.length)jump(page+1)};
const format=t=>Number.isFinite(t)?`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`:'—:—';
async function play(){try{await audio.play();$('status').textContent='';if(!started){started=true;$('welcome').hidden=true;for(const id of ['journey','controls','sound'])$(id).hidden=false;syncLyrics();$('hold').focus();}}catch(e){$('status').textContent='音樂暫時無法播放，請再點一次，或確認網路連線。';}}
$('enter').onclick=play;
$('play').onclick=()=>audio.paused?play():audio.pause();
function playState(){$('play').textContent=audio.paused?'▷':'Ⅱ';$('play').setAttribute('aria-label',audio.paused?'播放':'暫停');}
for(const e of ['play','pause','ended'])audio.addEventListener(e,playState);
audio.addEventListener('loadedmetadata',()=>{$('duration').textContent=format(audio.duration)});
audio.addEventListener('error',()=>{$('status').textContent='音樂載入失敗，請確認網路後重新開啟。'});
for(const event of ['seeking','seeked','timeupdate','playing']) audio.addEventListener(event,syncLyrics);
audio.addEventListener('timeupdate',()=>{$('time').textContent=format(audio.currentTime);$('seek').value=audio.duration?audio.currentTime/audio.duration*100:0;});
$('seek').addEventListener('input',()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number($('seek').value)/100*audio.duration;});
$('replay').onclick=()=>{audio.currentTime=0;page=0;lift=0;syncLyrics();play();};
$('sound').onclick=()=>{audio.muted=!audio.muted;$('sound').textContent=audio.muted?'聲音 關':'聲音 開';$('sound').setAttribute('aria-label',audio.muted?'開啟聲音':'靜音');};
function hold(value){holding=value;$('hold').classList.toggle('holding',value);$('hold-label').textContent=value?'接住了，慢慢往上':'長按，接住微光';$('whisper').textContent=value?'此刻，有一束光為你停留。':'你可以慢慢來。';}
$('hold').addEventListener('pointerdown',e=>{e.preventDefault();$('hold').setPointerCapture(e.pointerId);hold(true)});
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('hold').addEventListener(event,()=>hold(false));
$('hold').addEventListener('contextmenu',e=>e.preventDefault());
$('hold').addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();hold(true)}});
$('hold').addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();hold(false)}});
window.addEventListener('blur',()=>hold(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold(false)});
function resize(){w=innerWidth;h=$('experience').clientHeight;const dpr=Math.min(devicePixelRatio,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
window.addEventListener('resize',resize);resize();
const motes=Array.from({length:65},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.6+.3,s:Math.random()*.015+.005}));
const chapters=['01 / 沉入深海','02 / 遇見浮木','03 / 被你接住','04 / 向光上浮','05 / 水面之上'];
function frame(ms){requestAnimationFrame(frame);if(document.hidden||ms-last<(reduced?200:32))return;const dt=Math.min((ms-last)/1000,.1);last=ms;if(started&&!audio.paused)syncLyrics();const t=reduced?0:ms/1000;lift=Math.max(0,Math.min(1,lift+(holding?.3:-.12)*dt));const p=started&&audio.duration?audio.currentTime/audio.duration:0;const dawn=Math.max(0,Math.min(1,(p-.75)*4));const depth=p*.65+lift*.1;document.body.classList.toggle('light',dawn>.68);$('chapter').textContent=chapters[Math.min(4,Math.floor(p*5))];
const bg=ctx.createLinearGradient(0,0,w*.3,h);bg.addColorStop(0,`rgb(${8+dawn*172},${36+dawn*153},${47+dawn*124})`);bg.addColorStop(.5,`rgb(${5+dawn*76},${27+depth*28+dawn*100},${39+depth*28+dawn*91})`);bg.addColorStop(1,`rgb(${3+dawn*27},${13+dawn*83},${23+dawn*93})`);ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<7;i++){const x=w*(.42+i*.046)+Math.sin(t*.12+i)*18;const g=ctx.createLinearGradient(x,0,x+w*.2,h*.85);g.addColorStop(0,`rgba(182,216,184,${.10+lift*.035})`);g.addColorStop(1,'rgba(100,180,165,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+w*.035,0);ctx.lineTo(x+w*.36,h*.9);ctx.lineTo(x-w*.1,h*.9);ctx.fill();}
const glow=ctx.createRadialGradient(w*.62,h*.06,0,w*.62,h*.06,w*.5);glow.addColorStop(0,`rgba(240,222,169,${.12+dawn*.65+lift*.14})`);glow.addColorStop(1,'rgba(172,199,181,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);ctx.restore();
for(const m of motes){const y=((m.y-(reduced?0:t*m.s*(1+lift)))%1+1)%1*h;ctx.beginPath();ctx.arc(m.x*w+Math.sin(t*.3+m.y*9)*12,y,m.r,0,Math.PI*2);ctx.fillStyle=`rgba(200,221,207,${.12+m.r*.1})`;ctx.fill();}
if(dawn>0){ctx.strokeStyle=`rgba(242,231,187,${dawn*.35})`;ctx.lineWidth=1;for(let j=0;j<22;j++){const y=h*(.48+j*.024);ctx.beginPath();for(let x=0;x<=w;x+=12){const yy=y+Math.sin(x*.011+t*.25+j)*3+Math.sin(x*.023-j)*2;x?ctx.lineTo(x,yy):ctx.moveTo(x,yy);}ctx.stroke();}}
}
requestAnimationFrame(frame);
