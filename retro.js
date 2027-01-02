const desk=$('#desk'),palette=$('#palette'),screenView=$('#screen');
const pc=$('.computer'),root=document.documentElement;
const saved={
  get(key){try{return localStorage.getItem(key)}catch{return null}},
  set(key,value){try{localStorage.setItem(key,value)}catch{}}
};
let sleepTimer;
function wake(){
  clearTimeout(sleepTimer);
  pc.classList.remove('sleeping');
  sleepTimer=setTimeout(()=>pc.classList.add('sleeping'),45000);
}
wake();
for(const event of ['keydown','pointerdown','scroll'])window.addEventListener(event,wake,{passive:true});
let eyeFrame=0;
document.addEventListener('pointermove',e=>{
  if(eyeFrame||reduced.matches)return;
  eyeFrame=requestAnimationFrame(()=>{
    eyeFrame=0;
    wake();
    const box=pc.getBoundingClientRect();
    if(box.bottom<=0||!box.width)return;
    const limit=v=>Math.min(1,Math.max(-1,v));
    pc.style.setProperty('--dx',limit((e.clientX-box.left-box.width*.45)/box.width)*box.width*.012+'px');
    pc.style.setProperty('--dy',limit((e.clientY-box.top-box.height*.34)/box.height)*box.width*.009+'px');
  });
});
for(const d of [desk,palette,screenView]){
  d.querySelector('[data-close]').onclick=()=>d.close();
  d.addEventListener('click',e=>{if(e.target===d&&d!==screenView)d.close()});
}
function setting(id,key,active,on,off){
  const control=$(id);
  control.textContent=active?on:off;
  control.setAttribute('aria-pressed',String(active));
  saved.set(key,active?'yes':'no');
}
function crt(active){
  root.classList.toggle('crt',active);
  setting('#crt','crt',active,'CRT on','CRT off');
}
crt(saved.get('crt')==='yes');
$('#crt').onclick=()=>crt(!root.classList.contains('crt'));
$('#desk-theme').onclick=()=>theme.click();
function goTo(id){
  if(window.routeSection){window.routeSection(id);return}
  if(desk.open)desk.close();
  if(selectedProject){location.href=location.pathname+'#'+id;return}
  const section=document.getElementById(id);
  if(!section)return;
  section.tabIndex=-1;
  section.focus({preventScroll:true});
  section.scrollIntoView();
}
const apps=[
 ['folder','Projects'],['paper','Résumé'],['code','Skills'],['mail','Contact'],
 ['trophy','Badges'],['terminal','Terminal'],['pad','Star Dash'],['palette','Settings']
];
function homeScreen(){
  $('#desk-title').textContent='Prajwal OS';
  $('#workspace').replaceChildren();
  $('#workspace').hidden=true;
  $('#icons').hidden=false;
}
function showApp(name){
  if(name==='Terminal'){goTo('terminal');return}
  if(name==='Star Dash'){game();return}
  $('#icons').hidden=true;
  $('#desk-title').textContent='Prajwal OS / '+name;
  const area=$('#workspace');
  area.hidden=false;
  area.replaceChildren();
  area.append(el('h2',name));
  if(name==='Projects'){
    for(const p of projects)area.append(anchor(p.title+' ↗',projectURL(p)));
    area.append(action('Browse gallery →',()=>goTo('projects')));
  }else if(name==='Résumé'){
    area.append(el('p','Prajwal Padmanabha Pujari · Software developer'),
      el('p','Computer Science & Engineering · MITE · 9.25 CGPA'),
      anchor('Open PDF ↗',$('#resume').href),anchor('Download PDF ↓',$('.download').href),
      action('Print résumé',()=>{desk.close();printResume()}));
  }else if(name==='Skills'){
    for(const group of document.querySelectorAll('.skills>div')){
      area.append(el('b',group.querySelector('h3').textContent),el('p',[...group.querySelectorAll('li')].map(li=>li.textContent).join(' · ')));
    }
  }else if(name==='Contact'){
    area.append(el('p',address),action('Send a message →',()=>goTo('contact')),anchor('Save contact ↓','prajwal.vcf'));
  }else if(name==='Badges'){
    area.append($('.badges').cloneNode(true));
  }else{
    const audioButton=action($('#sound').textContent,()=>{$('#sound').click();audioButton.textContent=$('#sound').textContent});
    area.append(el('p','Switch the theme or toggle CRT scanlines in the desktop toolbar.'),audioButton,
      el('p','Ctrl / ⌘ + K opens commands. Alt + T jumps to the terminal. Alt + P opens projects. Escape closes a window.'));
  }
  area.scrollTop=0;
  area.tabIndex=-1;area.focus();
}
for(const [icon,name] of apps){
  const b=action(name,()=>showApp(name));
  const image=new Image(56,56);
  image.src='assets/pixel/'+icon+'.png';image.alt='';
  b.prepend(image);
  $('#icons').append(b);
}
$('#desk-home').onclick=homeScreen;
function openDesk(){
  if(mode!=='classic'){location.href='?view=os';return}
  greet();homeScreen();desk.showModal();
}
pc.onclick=openDesk;
function printResume(){
  if(mode==='os'||mode==='terminal'){location.href='?view=recruiter&print=1';return}
  if(selectedProject){location.href='?print=1';return}
  window.print();
}
$('.print').onclick=printResume;

let audioContext;
let soundOn=saved.get('key-sound')==='yes';
function tick(){
  if(!soundOn||!window.AudioContext)return;
  audioContext??=new AudioContext();
  if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  const buffer=audioContext.createBuffer(1,Math.floor(audioContext.sampleRate*.026),audioContext.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.12*Math.exp(-8*i/samples.length);
  const src=audioContext.createBufferSource();src.buffer=buffer;
  src.connect(audioContext.destination);src.start();
}
function updateSound(){setting('#sound','key-sound',soundOn,'Sound on','Sound off')}
updateSound();
$('#sound').onclick=()=>{soundOn=!soundOn;updateSound();tick()};

const sectionsByCommand={skills:'skills',projects:'projects',stats:'stats',experience:'experience',contact:'contact',about:'about',education:'education',achievements:'achievements'};
const shortcuts=[...Object.keys(sectionsByCommand),'resume','desktop','theme','clear'];
const allCommands=[...shortcuts,'whoami','neofetch','help','matrix','sound','crt','hello','print','game'];
const ascii=[
 '  ▀     ▀    Prajwal Pujari',
 ' ▄███████▄   OS     Prajwal OS',
 '██ ▀███▀ ██  Focus  Web + creative coding',
 '▀ █▀▀▀▀▀█ ▀  Shell  Portfolio terminal',
 '   ▀   ▀     GitHub Prajwal020'
].join('\n');
const input=$('#cmd'),log=$('#log'),past=[];
let position=0;
function writeLog(text){
  log.textContent=(log.textContent+'\n'+text).split('\n').slice(-40).join('\n');
  log.scrollTop=log.scrollHeight;
}
function run(value){
  const cmd=value.trim().toLowerCase();
  if(!cmd)return;
  input.value='';
  if(past.at(-1)!==cmd)past.push(cmd);
  position=past.length;
  if(cmd==='clear'){log.textContent='';return}
  writeLog('$ '+cmd);
  if(window.extraCommand?.(cmd))return;
  if(Object.hasOwn(sectionsByCommand,cmd)){goTo(sectionsByCommand[cmd]);return}
  switch(cmd){
    case 'help':writeLog(shortcuts.join(' · ')+'\ncoffee · theme random · fortune · uptime · sudo hire prajwal · arcade · recruiter · classic · open projects'+'\nwhoami · neofetch · matrix · sound · crt · print · hello\nSecret cartridge: type game');break;
    case 'whoami':writeLog('Prajwal Padmanabha Pujari · Software developer · Open to collaboration');break;
    case 'neofetch':writeLog(ascii);break;
    case 'resume':if(mode==='classic'){openDesk();showApp('Résumé')}else goTo('resume');break;
    case 'desktop':if(mode==='os')goTo('home');else openDesk();break;
    case 'sound':$('#sound').click();writeLog($('#sound').textContent);break;
    case 'theme':theme.click();writeLog('Theme changed.');break;
    case 'crt':$('#crt').click();writeLog($('#crt').textContent);break;
    case 'print':printResume();break;
    case 'matrix':rain();break;
    case 'game':game();break;
    case 'hello':greet();writeLog('♥ Hello, visitor!');goTo('home');break;
    default:writeLog('Unknown command. Type help to see the list.');
  }
}
shortcuts.forEach(cmd=>$('#shortcuts').append(action(cmd,()=>run(cmd))));
$('#shell').onsubmit=e=>{e.preventDefault();run(input.value)};
input.addEventListener('keydown',e=>{
  if(e.key.length===1)tick();
  if(['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();position=Math.max(0,Math.min(past.length,position+(e.key==='ArrowUp'?-1:1)));
    input.value=past[position]||'';
  }
  if(e.key==='Tab'&&!e.shiftKey&&input.value){
    const matches=allCommands.filter(cmd=>cmd.startsWith(input.value.trim().toLowerCase()));
    if(matches.length&&matches[0]!==input.value){
      e.preventDefault();input.value=matches[0];
      if(matches.length>1)writeLog(matches.join(' · '));
    }
  }
});

const choices=[
 ['Prajwal OS',()=>{if(mode==='os')goTo('home');else location.href='?view=os'}],['Classic View',()=>location.href='?view=classic'],['Recruiter Mode',()=>location.href='?view=recruiter'],['Terminal Mode',()=>location.href='?view=terminal'],['Terminal',()=>goTo('terminal')],
 ...Object.entries(sectionsByCommand).map(([name,id])=>[name[0].toUpperCase()+name.slice(1),()=>goTo(id)]),
 ['View résumé',()=>location.href=$('#resume').href],['Print résumé',printResume],
 ['Switch theme',()=>theme.click()],['Toggle CRT scanlines',()=>$('#crt').click()],
 ['Toggle typing sounds',()=>$('#sound').click()],['Desktop settings',()=>{if(mode==='classic'){openDesk();showApp('Settings')}else goTo('settings')}]
];
function search(){
  const list=$('#choices');
  list.replaceChildren();
  for(const [label,fn] of choices){
    if(label.toLowerCase().includes($('#query').value.trim().toLowerCase()))
      list.append(action(label,()=>{palette.close();fn()}));
  }
  if(!list.children.length)list.textContent='No commands found.';
}
function showPalette(){
  if(palette.open){palette.close();return}
  if($('dialog[open]'))return;
  $('#query').value='';search();palette.showModal();$('#query').focus();
}
$('#query').oninput=search;
if(/Mac|iPhone|iPad/.test(navigator.platform))$('#search').textContent='⌘ K';
$('#search').onclick=$('#settings').onclick=showPalette;
palette.addEventListener('keydown',e=>{
  const list=[$('#query'),...document.querySelectorAll('#choices button')];
  if(e.key==='Enter'&&e.target===list[0]){e.preventDefault();list[1]?.click()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();
    list[(list.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();
  }
});
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();showPalette()}
  if(!e.altKey||$('dialog[open]')||e.target.matches('input,textarea'))return;
  const id={t:'terminal',p:'projects'}[e.key.toLowerCase()];
  if(id){e.preventDefault();goTo(id)}
});
window.addEventListener('scroll',()=>$('#up').hidden=scrollY<650,{passive:true});
if(new URLSearchParams(location.search).has('print'))window.addEventListener('load',()=>window.print());
if(mode==='classic'&&!selectedProject&&!saved.get('intro-seen')&&!reduced.matches){
  pc.classList.add('boot');
  saved.set('intro-seen','yes');
  setTimeout(()=>pc.classList.remove('boot'),1100);
}
function canvasView(width,height,label){
  const canvas=el('canvas');canvas.width=width;canvas.height=height;
  canvas.setAttribute('aria-label',label);canvas.tabIndex=0;
  $('#stage').replaceChildren(canvas);screenView.showModal();canvas.focus();
  return canvas;
}
function rain(){
  const canvas=canvasView(960,540,'Green character rain. Press Escape to close.');
  const ctx=canvas.getContext('2d');
  const columns=Array.from({length:60},()=>Math.floor(Math.random()*34));
  ctx.font='bold 16px monospace';
  function draw(){
    ctx.fillStyle='#07120ecc';ctx.fillRect(0,0,960,540);
    columns.forEach((y,x)=>{
      for(let n=0;n<15;n++){
        ctx.fillStyle=n===0?'#e9fff4':'rgba(83,255,148,'+(1-n/15)+')';
        ctx.fillText('01<>/{}*@'[Math.floor(Math.random()*9)],x*16,(y-n)*16);
      }
      columns[x]=(y+1)%50;
    });
  }
  draw();
  if(reduced.matches)return;
  const timer=setInterval(draw,100);
  screenView.addEventListener('close',()=>clearInterval(timer),{once:true});
}
function game(){
  const canvas=canvasView(320,192,'Star Dash. Move with arrow keys or A and D, collect yellow stars and avoid red rocks.');
  const ctx=canvas.getContext('2d'),stage=$('#stage');
  const label=el('p','Star Dash · Catch 10 stars and avoid the rocks. Use ← → or drag.');
  const controls=el('div',undefined,'game-tools');
  const hud=el('output'),start=action('Start',reset);
  stage.prepend(label);controls.append(hud,start);stage.append(controls);
  let frame,x=160,target=160,hp=3,score=0,running=false,objects=[],last=0,next=0;
  const keys=new Set();
  const stars=Array.from({length:65},()=>[Math.random()*320,Math.random()*192]);
  function sprite(pattern,x,y,color){
    ctx.fillStyle=color;
    pattern.forEach((row,i)=>[...row].forEach((c,j)=>{
      if(c==='1')ctx.fillRect(Math.round(x)+j*2,Math.round(y)+i*2,2,2);
    }));
  }
  function paint(time){
    ctx.fillStyle='#161327';ctx.fillRect(0,0,320,192);
    ctx.fillStyle='#706990';
    for(const [sx,sy] of stars)ctx.fillRect(sx,(sy+(reduced.matches?0:time*.012))%192,1,1);
    ctx.fillStyle='#ff8756';ctx.fillRect(x-3,178,6,5);
    sprite(['000010000','000111000','010111010','111101111','110111011'],x-9,169,'#93f5d4');
    for(const o of objects)sprite(o.rock?['01110','11111','10101','11111','01110']:['00100','01110','11111','01110','00100'],o.x-5,o.y-5,o.rock?'#fd6358':'#ffdc62');
  }
  function update(){
    hud.textContent='★ '+score+' / 10   ♥ '+hp;
    if(score>=10||hp===0){
      window.recordScore?.('Star Dash',score);
      running=false;
      hud.textContent+=(score>=10?' · You win!':' · Game over');
      start.textContent='Play again';
    }
  }
  function step(time){
    const dt=Math.min((time-last)/1000,.05);last=time;
    if(keys.has('ArrowLeft')||keys.has('a'))target=x-190*dt;
    if(keys.has('ArrowRight')||keys.has('d'))target=x+190*dt;
    x=Math.max(9,Math.min(311,x+Math.max(-240*dt,Math.min(240*dt,target-x))));
    if(time>=next){
      objects.push({x:10+Math.random()*300,y:-6,rock:Math.random()<.32});
      next=time+700;
    }
    for(const o of objects){
      o.y+=dt*(72+score*6);
      if(Math.abs(o.x-x)<13&&Math.abs(o.y-174)<9){
        if(o.rock)hp--;else score++;
        o.y=210;update();
      }
    }
    objects=objects.filter(o=>o.y<200);
    paint(time);if(running)frame=requestAnimationFrame(step);
  }
  function reset(){
    if(running){running=false;cancelAnimationFrame(frame);start.textContent='Resume';return}
    if(!hp||score>=10){objects=[];hp=3;score=0;x=target=160}
    running=true;start.textContent='Pause';canvas.focus();last=performance.now();next=last;
    update();frame=requestAnimationFrame(step);
  }
  canvas.onkeydown=e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)reset()}
    if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();keys.add(e.key)}
  };
  canvas.onkeyup=e=>keys.delete(e.key);
  canvas.onblur=()=>{keys.clear();target=x};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);target=e.offsetX*320/canvas.clientWidth};
  canvas.onpointermove=e=>{if(e.buttons)target=e.offsetX*320/canvas.clientWidth};
  screenView.addEventListener('close',()=>{cancelAnimationFrame(frame);stage.replaceChildren()},{once:true});
  update();paint(0);
}
let installPrompt;
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  installPrompt=e;
  $('#install').hidden=false;
});
$('#install').onclick=async()=>{
  if(!installPrompt)return;
  await installPrompt.prompt();
  installPrompt=null;$('#install').hidden=true;
};
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
// Optional cookieless page counts. No collector or external script is enabled by default.
const goatcounterSite='';
if(/^[a-z0-9-]+$/.test(goatcounterSite)&&navigator.doNotTrack!=='1'&&!navigator.globalPrivacyControl){
  const script=document.createElement('script');
  script.dataset.goatcounter='https://'+goatcounterSite+'.goatcounter.com/count';
  script.src='https://gc.zgo.at/count.js';script.async=true;
  document.head.append(script);
}
