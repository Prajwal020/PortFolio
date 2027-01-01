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
  typeRole();
}
restart();
document.addEventListener('visibilitychange',restart);
reduced.addEventListener('change',restart);
let resetHeart;
function greet(){
  const pc=$('.computer');
  pc.classList.add('happy');
  clearTimeout(resetHeart);
  resetHeart=setTimeout(()=>pc.classList.remove('happy'),2200);
}
$('.computer').onclick=greet;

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
].map(p=>({...p,live:'https://prajwal020.github.io/'+p.repo+'/',source:'https://github.com/Prajwal020/'+p.repo}));

const featuredByName=new Map(featured.map(p=>[p.repo,p]));
const projectCache='portfolio-gallery-v1';
let projects=[];
function buildProject(row){
  if(!/^[a-z0-9_.-]+$/i.test(row.repo)||row.repo.toLowerCase()==='portfolio')return null;
  const url=new URL(row.live);
  if(url.protocol!=='https:'||url.username||url.password)return null;
  const source='https://github.com/Prajwal020/'+row.repo;
  const custom=featuredByName.get(row.repo);
  const manual=/^[a-f0-9]{40}$/.test(row.image)
    ? 'https://raw.githubusercontent.com/Prajwal020/'+row.repo+'/HEAD/portfolio.webp?v='+row.image : '';
  const shot=/^[a-f0-9]{64}$/.test(row.shot)
    ? 'https://raw.githubusercontent.com/Prajwal020/PortFolio/projects-data/previews/'+row.shot+'.webp' : '';
  const local=custom?'assets/'+row.repo+'.webp':'';
  // The lily close-up is a curated override for the text-heavy gallery landing page.
  const images=[manual,...(row.repo==='Flowers'?[local,shot]:[shot,local])].filter(Boolean);

  const title=custom?.title || row.repo.replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  const tags=(row.readmeStack ? row.tags : custom?.tags || row.tags).slice(0,8);
  const intro=row.intro||custom?.intro||'Explore '+title+' in your browser or view the source on GitHub.';
  return {repo:row.repo,source,live:url.href,title,tags,intro,images,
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
  const cards=next.map(p=>{
    const card=document.createElement('article');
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
      $('#detail').showModal();
    };
    return card;
  });
  projects=next;
  $('.grid').replaceChildren(...cards);
  if(!cards.length)$('.grid').textContent='No live demos right now. See all repositories above.';
}
$('#detail').onclick=e=>{if(e.target===$('#detail')) $('#detail').close()};
try {showProjects(JSON.parse(localStorage.getItem(projectCache)||'null')??featured);}
catch {showProjects(featured);}
async function syncProjects(){
  if(document.hidden)return;
  try {
    const response=await fetch('https://raw.githubusercontent.com/Prajwal020/PortFolio/projects-data/projects.json',
      {cache:'no-cache',signal:AbortSignal.timeout(12000)});
    if(!response.ok)return;
    const rows=await response.json();
    showProjects(rows);
    localStorage.setItem(projectCache,JSON.stringify(rows));
  } catch { /* The cached gallery remains usable offline. */ }
}
syncProjects();
setInterval(syncProjects, 15*60*1000);
document.addEventListener('visibilitychange',syncProjects);

// The bundled snapshot also works offline and on the first deploy.
const initialStats = {
  "github": {
    "date": "2027-01-01",
    "repositories": 10,
    "stars": 2,
    "start": "2025-12-28",
    "levels": "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000040200201000000000000000000000000000000000000000000000000000000000300000000000000000400000000000000000000000000003004420003421000004010000004"
  },
  "leetcode": {
    "date": "2027-01-01",
    "total": 237,
    "easy": 146,
    "medium": 73,
    "hard": 18,
    "streak": 21,
    "rating": null
  }
};
const dateLabel = (date,format) => new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',...format}).format(date);
function updated(date){
  return 'Updated '+dateLabel(new Date(date),{day:'numeric',month:'short',year:'numeric'});
}
function renderGitHub(g){
  const start = Date.parse(g.start);
  if(!Number.isFinite(start) || !/^[0-4]{365,372}$/.test(g.levels))return;
  const colors=['#e6e1d7','#ffc19e','#ff965d','#e55a22','#87311c'];
  const cells=document.createDocumentFragment();
  const dateAt=i=>new Date(start+i*86400000);
  [...g.levels].forEach((level,i)=>{
    const cell=document.createElement('i');
    cell.style.background=colors[level];
    cell.title=dateAt(i).toISOString().slice(0,10)+' · Activity level '+level+'/4';
    cells.append(cell);
  });
  const month=i=>dateLabel(dateAt(i),{month:'short',year:'numeric'});
  $('#gh-date').textContent=updated(g.date);
  $('#gh-count').textContent=g.repositories+' public repositories · '+g.stars+(g.stars===1?' star':' stars');
  $('#map').replaceChildren(cells);
  $('#days').textContent=g.levels.replaceAll('0','').length+' active days · '+month(0)+' – '+month(g.levels.length-1);
}
function renderLeetCode(l){
  const numbers=[l.easy,l.medium,l.hard];
  if (!numbers.every(n=>Number.isInteger(n)&&n>=0)||l.total!==l.easy+l.medium+l.hard)return;
  $('#lc-date').textContent=updated(l.date);
  $('#lc-count').textContent=l.total+' solved · '+l.streak+'-day streak'+(l.rating?' · Rating '+l.rating:'');
  $('.meter').style.gridTemplateColumns=numbers.map(n=>n+'fr').join(' ');
  $('.totals').textContent=l.easy+' Easy · '+l.medium+' Medium · '+l.hard+' Hard';
}
function renderStats(stats){
  if(stats.github?.date>=initialStats.github.date)renderGitHub(stats.github);
  if(stats.leetcode?.date>=initialStats.leetcode.date)renderLeetCode(stats.leetcode);
}
const statsKey='portfolio-daily-v1';
renderStats(initialStats);
try {renderStats(JSON.parse(localStorage.getItem(statsKey)||'{}'));} catch {}
async function refreshStats(){
  try {
    const url='https://raw.githubusercontent.com/Prajwal020/PortFolio/stats-data/daily.json';
    const response=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(12000)});
    if(!response.ok)return;
    const data=await response.json();
    renderStats(data);
    localStorage.setItem(statsKey,JSON.stringify(data));
  } catch { /* Retain the last available stats when offline. */ }
}
refreshStats();
setInterval(()=>{if(!document.hidden)refreshStats()},3600000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshStats()});

const nav=[...document.querySelectorAll('nav a')];
const sections=nav.map(link=>$(link.hash));
function highlight(){
  const max=document.documentElement.scrollHeight-innerHeight;
  $('#progress').style.transform='scaleX('+(scrollY/Math.max(1,max))+')';
  const index=scrollY>=max-2?nav.length-1:sections.reduce((current,section,i)=>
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

const commands=['about','skills','projects','stats','experience','contact','theme','clear'];
function run(input){
  const cmd=input.trim().toLowerCase();
  const log=$('#log');
  $('#cmd').value='';
  if(cmd==='clear'){log.textContent='';return}
  let result='Try help for available commands.';
  if(cmd==='help')result=commands.join(' · ')+'  |  Hint: say hello.';
  else if(cmd==='theme'){theme.click();result='Theme changed.';}
  else if(cmd==='hello'){greet();result='♥ Hello, visitor!';$('#home').scrollIntoView();}
  else if(commands.includes(cmd)){
    const section=$('#'+cmd);
    section.scrollIntoView();
    section.setAttribute('tabindex','-1');
    section.focus({preventScroll:true});
    result='Opened '+cmd+'.';
  }
  log.textContent=(log.textContent+'\n$ '+cmd+'  '+result).split('\n').slice(-6).join('\n');
  log.scrollTop=log.scrollHeight;
}
commands.forEach(command=>{
  const key=document.createElement('button');
  key.textContent=command;
  key.onclick=()=>run(command);
  $('#shortcuts').append(key);
});
$('#shell').onsubmit=e=>{e.preventDefault();run($('#cmd').value)};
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
$('#message').onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(e.target);
  const subject='Project inquiry from '+data.get('sender');
  const body=data.get('body')+'\r\n\r\n'+data.get('sender')+'\r\n'+data.get('email');
  $('#notice').textContent='Send the draft in your email app. If it didn’t open, copy my address above.';
  location.href='mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
};
