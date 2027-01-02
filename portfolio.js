const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const theme = $('#theme');
function paintTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  theme.textContent = dark ? '☀' : '☾';
  theme.setAttribute('aria-pressed', String(dark));
}
paintTheme(document.documentElement.dataset.theme === 'dark');
theme.onclick = () => {
  paintTheme(document.documentElement.dataset.theme !== 'dark');
  try { localStorage.setItem('theme', document.documentElement.dataset.theme); } catch {}
};

const roles = ['SOFTWARE DEVELOPER','CREATIVE CODER','DATA ANALYST'];
let role = 0, deleting = false;
function typeRole(){
  if(document.hidden || reduced.matches) return;
  const label = $('#role');
  if(deleting) label.textContent = label.textContent.slice(0,-1);
  else label.textContent = roles[role].slice(0,label.textContent.length+1);
  if(!label.textContent){role=(role+1)%roles.length; deleting=false;}
  if(label.textContent===roles[role]) deleting=true;
  typing = setTimeout(typeRole, label.textContent===roles[role]?2900:deleting?45:85);
}
let typing;
function restart(){
  clearTimeout(typing);
  if(reduced.matches){$('#role').textContent=roles[0];return;}
  if(document.hidden)return;
  if($('#role').textContent===roles[role]){
    deleting=true;
    typing=setTimeout(typeRole,2900);
  }else{
    typeRole();
  }
}
restart();
document.addEventListener('visibilitychange',restart);
reduced.addEventListener('change',restart);
let resetHeart;
function greet(){
  const pc=$('.computer');
  pc.classList.add('happy');
  const status=$('#pet-status');
  if(status){status.textContent='';requestAnimationFrame(()=>{status.textContent='The computer says hello!';});}
  clearTimeout(resetHeart);
  resetHeart=setTimeout(()=>pc.classList.remove('happy'),2200);
}


const featured=[
  {title:'Type Garden',repo:'Garden',tags:['Canvas','SVG','Typography'],
   intro:'Grow vines and flowers around your words, then turn the lettering into a print or an animated letter.',
   detail:'Choose a garden style and type a short phrase. The lettering guides where leaves and flowers grow. In Studio, change the typeface, color and motion, then export a PNG or SVG.'},
  {title:'Nocturne Herbarium',repo:'Flowers',tags:['WebGL','Generative art'],
   intro:'Watch 17 kinds of flowers bloom from mathematical models and arrange a digital bouquet to share.',
   detail:'Each flower starts as a closed bud. Points and lines trace the petals as the bloom unfolds. Save specimens in your garden, then combine favorites in the bouquet composer.'},
  {title:'Kolam Writer',repo:'Kolam-Writer',tags:['TypeScript','Canvas','SVG'],
   intro:'Turn a name in one of five scripts into a kolam-inspired pattern and print a guide to draw it by hand.',
   detail:'The studio maps letters to mirrors on a grid. The same name produces the same curves. Follow the decoder to see how the pattern forms or move the mirrors yourself. The encoding is a modern interpretation inspired by kolam.'}
].map(p=>({...p,...{"Kolam-Writer": {"stars": 0, "pushed": "2026-12-23T13:50:53Z"}, "Flowers": {"stars": 1, "pushed": "2026-12-10T15:19:14Z"}, "Garden": {"stars": 1, "pushed": "2027-01-01T13:05:50Z"}}[p.repo],live:'https://prajwal020.github.io/'+p.repo+'/',source:'https://github.com/Prajwal020/'+p.repo}));

const featuredByName=new Map(featured.map(p=>[p.repo,p]));
const projectCache='portfolio-gallery-v1';
let projects=[];
function buildProject(row){
  if(!row||typeof row.repo!=='string'||!/^(?!\.\.?$)[a-z0-9_.-]+$/i.test(row.repo)||row.repo.toLowerCase()==='portfolio')return null;
  let url;
  try { url=new URL(row.live); } catch { return null; }
  if(url.protocol!=='https:'||url.username||url.password)return null;
  const source='https://github.com/Prajwal020/'+row.repo;
  const custom=featuredByName.get(row.repo);
  const manual=/^[a-f0-9]{40}$/.test(row.image)
    ? 'https://raw.githubusercontent.com/Prajwal020/'+row.repo+'/HEAD/portfolio.webp?v='+row.image : '';
  const shot=/^[a-f0-9]{64}$/.test(row.shot)
    ? 'https://raw.githubusercontent.com/Prajwal020/PortFolio/refs/heads/projects-data/previews/'+row.shot+'.webp' : '';
  const local=custom?'assets/'+row.repo+'.webp':'';
  // The lily close-up is a curated override for the text-heavy gallery landing page.
  const images=[manual,...(row.repo==='Flowers'?[local,shot]:[shot,local])].filter(Boolean);

  const title=custom?.title || row.repo.replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  const tags=(row.readmeStack ? row.tags : custom?.tags || row.tags).slice(0,8);
  const intro=row.intro||custom?.intro||'Explore '+title+' in your browser or view the source on GitHub.';
  const hover=/^[a-f0-9]{64}$/.test(row.hover)
    ? 'https://raw.githubusercontent.com/Prajwal020/PortFolio/refs/heads/projects-data/previews/'+row.hover+'.webp' : '';
  return {repo:row.repo,source,live:url.href,title,tags,intro,images,hover,stars:row.stars??custom?.stars,pushed:row.pushed??custom?.pushed,
    detail:row.detail || custom?.detail || intro};
}
function preview(container,p){
  const art=document.createElement('div');
  art.className='pixel-cover';
  art.setAttribute('aria-hidden','true');
  art.textContent='</>';
  container.append(art);
  if(!p.images.length)return;
  const img=new Image(1280,800);
  img.loading='lazy';
  if(location.protocol!=='file:')img.crossOrigin='anonymous';
  img.alt=p.title+' interface';
  let index=0;
  img.onerror=()=>{
    if(++index<p.images.length)img.src=p.images[index];
    else img.replaceWith(art);
  };
  img.src=p.images[0];
  art.replaceWith(img);
}
function info(container,p,expanded){
  container.innerHTML='<div class="info"><h3></h3><small></small><p></p><div><a><svg><use href="#git"/></svg>Source</a><a>Live demo ↗</a></div></div>';
  const box=container.firstChild;
  const title=box.querySelector('h3');
  title.textContent=p.title;
  if(expanded)title.id='project-name';
  for(const tag of p.tags.slice(0,expanded?8:3)){
    const chip=document.createElement('b');
    chip.textContent=tag;
    box.querySelector('small').append(chip);
  }
  box.querySelector('p').textContent=expanded?p.detail:p.intro;
  const [source,demo]=box.querySelectorAll('a');
  source.href=p.source;
  demo.href=p.live;
}
function showProjects(rows){
  const next=rows.map(buildProject).filter(Boolean);
  if(JSON.stringify(projects)===JSON.stringify(next)&&$('.grid').children.length)return;
  const cards=next.map((p,i)=>{
    const card=document.createElement('article');
    card.dataset.index=i;
    info(card,p,false);
    const cover=document.createElement('button');
    cover.className='cover';
    cover.setAttribute('aria-label','Preview '+p.title);
    preview(cover,p);
    card.prepend(cover);
    const more=document.createElement('button');
    more.className='more';
    more.textContent='Project details +';
    card.querySelector('.info p').after(more);
    cover.onclick=more.onclick=()=>{
      info($('#case'),p,true);
      const hero=document.createElement('div');
      preview(hero,p);
      $('#case').prepend(hero);
      enrichDetail(p);
      $('#detail').showModal();
    };
    enrich(card,p);
    return card;
  });
  projects=next;
  $('.grid').replaceChildren(...cards);
  setupGallery();
  if(!cards.length)$('.grid').textContent='No live demos right now. See all repositories above.';
}
$('#detail').onclick=e=>{if(e.target===$('#detail')) $('#detail').close()};
try {showProjects(JSON.parse(localStorage.getItem(projectCache)||'null')??featured);}
catch {showProjects(featured);}
let lastProjectSync=0;
async function syncProjects(force=false){
  if(document.hidden)return;
  const now=Date.now();
  if(!force&&now-lastProjectSync<60000)return;
  lastProjectSync=now;
  try {
    const response=await fetch('https://raw.githubusercontent.com/Prajwal020/PortFolio/refs/heads/projects-data/projects.json',
      {cache:'no-cache',signal:AbortSignal.timeout(12000)});
    if(!response.ok)return;
    const rows=await response.json();
    if(!Array.isArray(rows))return;
    showProjects(rows);
    localStorage.setItem(projectCache,JSON.stringify(rows));
  } catch { /* The cached gallery remains usable offline. */ }
}
syncProjects(true);
setInterval(()=>syncProjects(true), 15*60*1000);
document.addEventListener('visibilitychange',()=>syncProjects(false));

// The bundled snapshot also works offline and on the first deploy.
const initialStats = {"github":{"date":"2027-01-02","repositories":10,"stars":2,"start":"2025-12-28","daily":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,22,0,3,0,0,2,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,0,0,7,27,3,0,0,0,5,6,11,15,0,0,0,0,0,34,0,1,0,0,0,0,0,0,15,3],"languages":{"Python":3,"JavaScript":3,"TypeScript":1,"C#":1,"Apex":1},"levels":"00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000301001010000000000000000000000000000000000000000000000000000000001000000000000000001000000000000000000000000000010014100011220000040100000021"},"leetcode":{"date":"2027-01-02","total":237,"easy":146,"medium":73,"hard":18,"streak":21,"rating":null}};
function isIsoDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const time=Date.parse(value);
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value;
}
const dateLabel = (date,format) => new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',...format}).format(date);
function updated(date){
  return 'Updated '+dateLabel(new Date(date),{day:'numeric',month:'short',year:'numeric'});
}
function renderGitHub(g){
  if(!isIsoDate(g.date)||!isIsoDate(g.start)||!/^[0-4]{365,372}$/.test(g.levels))return;
  const start = Date.parse(g.start);
  const cells=document.createDocumentFragment();
  const dateAt=i=>new Date(start+i*86400000);
  [...g.levels].forEach((level,i)=>{
    const cell=document.createElement('i');
    cell.dataset.level=level;
    cell.title=dateAt(i).toISOString().slice(0,10)+' · Activity level '+level+'/4';
    cells.append(cell);
  });
  const month=i=>dateLabel(dateAt(i),{month:'short',year:'numeric'});
  $('#gh-date').textContent=updated(g.date);
  $('#gh-count').textContent=g.repositories+' public repositories · '+g.stars+(g.stars===1?' star':' stars');
  $('#map').replaceChildren(cells);
  githubCharts(g,dateAt);window.onActivity?.('github',g);
  $('#days').textContent=g.levels.replaceAll('0','').length+' active days · '+month(0)+' – '+month(g.levels.length-1);
}
function renderLeetCode(l){
  const numbers=[l.easy,l.medium,l.hard];
  if (!isIsoDate(l.date)||!numbers.every(n=>Number.isInteger(n)&&n>=0)||l.total!==l.easy+l.medium+l.hard)return;
  $('#lc-date').textContent=updated(l.date);
  $('#lc-count').textContent=l.total+' solved · '+l.streak+'-day streak'+(l.rating?' · Rating '+l.rating:'');
  leetcodeChart(l);window.onActivity?.('leetcode',l);
  const bars=[...$('.meter').querySelectorAll('i')];
  bars.forEach((bar,i)=>{bar.hidden=numbers[i]===0;});
  const active=numbers.filter(n=>n>0);
  $('.meter').style.gridTemplateColumns=active.length?active.map(n=>n+'fr').join(' '):'1fr';
  $('.totals').textContent=l.easy+' Easy · '+l.medium+' Medium · '+l.hard+' Hard';
}
function renderStats(stats){
  if(!stats||typeof stats!=='object'||Array.isArray(stats))return;
  if(isIsoDate(stats.github?.date)&&stats.github.date>=initialStats.github.date&&Array.isArray(stats.github.daily)&&stats.github.daily.length===stats.github.levels?.length)renderGitHub(stats.github);
  if(isIsoDate(stats.leetcode?.date)&&stats.leetcode.date>=initialStats.leetcode.date)renderLeetCode(stats.leetcode);
}
const statsKey='portfolio-daily-v1';
renderStats(initialStats);
try {renderStats(JSON.parse(localStorage.getItem(statsKey)||'{}'));} catch {}
let lastStatsSync=0;
async function refreshStats(force=false){
  if(document.hidden)return;
  const now=Date.now();
  if(!force&&now-lastStatsSync<60000)return;
  lastStatsSync=now;
  try {
    const url='https://raw.githubusercontent.com/Prajwal020/PortFolio/refs/heads/stats-data/daily.json';
    const response=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(12000)});
    if(!response.ok)return;
    const data=await response.json();
    if(!data||typeof data!=='object'||Array.isArray(data))return;
    renderStats(data);
    localStorage.setItem(statsKey,JSON.stringify(data));
  } catch { /* Retain the last available stats when offline. */ }
}
refreshStats(true);
setInterval(()=>refreshStats(true),3600000);
document.addEventListener('visibilitychange',()=>refreshStats(false));

const nav=[...document.querySelectorAll('nav a')];
const sections=nav.map(link=>$(link.hash));
function highlight(){
  const max=document.documentElement.scrollHeight-innerHeight;
  $('#progress').style.transform='scaleX('+(scrollY/Math.max(1,max))+')';
  const index=selectedProject ? nav.findIndex(a=>a.hash==='#projects') : scrollY>=max-2?nav.length-1:sections.reduce((current,section,i)=>
    section.getBoundingClientRect().top<=innerHeight*.35?i:current,0);
  nav.forEach((link,i)=>link.classList.toggle('active',i===index));
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',highlight);
highlight();
if('IntersectionObserver' in window && !reduced.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('enter');observer.unobserve(entry.target);}
  }));
  document.querySelectorAll('main>section:not(.hero)').forEach(section=>observer.observe(section));
}

const address=$('.address').textContent;
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(address);$('#copy').textContent='Copied!';}
  catch{
    const range=document.createRange();
    range.selectNodeContents($('.address'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('#copy').textContent='Copy selection';
  }
  setTimeout(()=>$('#copy').textContent='Copy email',2500);
};
const form=$('#message');
const send=$('#send');
const draft=$('#draft');
const gmail=$('#gmail');
const notice=$('#notice');
const fields=['name','email','message'].map(key=>form.elements.namedItem(key));
const hint=notice.textContent;
gmail.hidden=draft.hidden=false;

function statusMessage(state,text){
  form.dataset.state=state;
  notice.textContent=text;
}
form.addEventListener('input',()=>{
  if(form.dataset.state!=='sending')statusMessage('idle',hint);
});

function contactData(){
  if(!form.reportValidity()||form.elements.botcheck.checked)return null;
  const data=new FormData(form);
  for(const field of fields){
    const value=field.value.trim();
    if(!value){
      field.focus();
      statusMessage('error','Please fill in your name, email and message.');
      return null;
    }
    data.set(field.name,value);
  }
  return data;
}

function openDraft(inBrowser){
  const data=contactData();
  if(!data)return;
  const sender=data.get('name');
  const subject='Project inquiry from '+sender;
  const body=data.get('message')+'\r\n\r\n'+sender+'\r\n'+data.get('email');
  if(inBrowser){
    const compose=new URL('https://mail.google.com/mail/');
    compose.search=new URLSearchParams({view:'cm',fs:'1',to:address,su:subject,body});
    window.open(compose.href,'_blank','noopener,noreferrer');
    statusMessage('draft','Review and send in Gmail. If no tab opened, allow pop-ups or use Send message.');
    return;
  }
  statusMessage('draft','Review and send in your mail app. If nothing opened, choose Open Gmail or Send message.');
  location.href='mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
}
gmail.onclick=()=>openDraft(true);
draft.onclick=()=>openDraft(false);

form.onsubmit=async event=>{
  event.preventDefault();
  if(send.disabled)return;
  const data=contactData();
  if(!data)return;
  send.disabled=gmail.disabled=draft.disabled=true;
  fields.forEach(field=>field.readOnly=true);
  send.textContent='Sending…';
  statusMessage('sending','Sending your message via Web3Forms…');
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(form.action,{
      method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal
    });
    const result=await response.json();
    if(response.ok&&result.success===true){
      form.reset();
      statusMessage('success','✓ Message sent. Thanks for getting in touch!');
    }else{
      statusMessage('error','Message not sent. Try again or choose Open Gmail.');
    }
  }catch{
    statusMessage('error','I couldn’t confirm delivery. Your message is still here. You can open Gmail or copy my address above.');
  }finally{
    clearTimeout(timeout);
    send.disabled=gmail.disabled=draft.disabled=false;
    fields.forEach(field=>field.readOnly=false);
    send.textContent='Send message';
  }
};
