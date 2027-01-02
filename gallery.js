const studies=Object.assign(Object.create(null),{
  'Kolam-Writer':[
    'How can a name become a pattern someone can draw by hand?',
    'Kolam Writer accepts names in five scripts. It maps letters to a grid of mirrors and traces the paths that bounce between them. This encoding is a modern interpretation inspired by kolam traditions.',
    'A finished pattern hides the decisions that produced it. The decoder exposes each step, and the printable guide lets someone follow the same route on paper.'
  ],
  Garden:[
    'How can a moving garden grow around words and still work as a print?',
    'The studio turns lettering into a guide for vines and blossoms. Each edition changes the palette and plant shapes. A shared renderer draws the scene on Canvas or exports SVG.',
    'Random growth can make each export look different. A seed, saved settings and a chosen moment in the animation let the studio reconstruct a composition for a still image or loop.'
  ],
  Flowers:[
    'How can visitors explore flowers in three dimensions and make a bouquet without installing anything?',
    'WebGL draws petals as points and lines. Each mathematical flower opens from a bud, and visitors can save specimens, arrange a bouquet and create a card.',
    'Drawing many specimens at once adds work for the GPU. The gallery limits previews to visible specimens, and quality settings adjust how many vertices reach the renderer.'
  ]
});
function el(tag,text,cls){
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
function action(text,fn,cls){
  const b=el('button',text,cls);
  b.type='button';b.onclick=fn;return b;
}
function anchor(text,url,cls){
  const a=el('a',text,cls);
  a.href=url;return a;
}
function projectURL(p){return '?project='+encodeURIComponent(p.repo)}
function meta(p){
  const parts=[];
  if(Number.isInteger(p.stars))parts.push('★ '+p.stars);
  if(p.pushed&&Number.isFinite(Date.parse(p.pushed)))
    parts.push('Updated '+new Date(p.pushed).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}));
  return el('small',parts.join(' · '),'repo-meta');
}
function enrich(card,p){
  card.querySelector('h3').replaceChildren(anchor(p.title,projectURL(p)));
  card.querySelector('.more').before(meta(p));
  if(p.hover&&!reduced.matches){
    const cover=card.querySelector('.cover');
    function loadFrame(){
      if(cover.querySelector('.second-frame'))return;
      const frame=new Image();
      frame.alt='';frame.className='second-frame';
      frame.crossOrigin='anonymous';
      frame.onload=()=>frame.classList.add('ready');
      frame.onerror=()=>frame.remove();
      frame.src=p.hover;
      cover.append(frame);
    }
    cover.addEventListener('pointerenter',loadFrame);
    cover.addEventListener('focus',loadFrame);
  }
  if(p.repo==='Kolam-Writer')card.querySelector('.cover').append(el('span','★ Featured','flag'));
}
function enlarge(p){
  const stage=$('#stage');
  stage.replaceChildren();
  preview(stage,p);
  $('#screen').showModal();
}
function enrichDetail(p){
  const hero=$('#case').firstChild;
  hero.append(action('Full screen ⛶',()=>enlarge(p),'zoom'));
  $('#case p').after(anchor(studies[p.repo]?'Read case study →':'Project page →',projectURL(p),'case-link'));
}
let filter='All';
const selectedProject=new URLSearchParams(location.search).get('project');
function setupGallery(){
  const tags=[...new Set(projects.flatMap(p=>p.tags))].sort();
  if(!tags.includes(filter))filter='All';
  const controls=$('#filters');
  const buttons=['All',...tags].map(tag=>action(tag,()=>apply(tag)));
  function apply(tag){
    filter=tag;
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.textContent===tag)));
    document.querySelectorAll('.grid article').forEach(card=>{
      const i=Number(card.dataset.index);
      card.hidden=tag!=='All'&&!projects[i].tags.includes(tag);
    });
    window.onGallery?.();
  }
  controls.replaceChildren(...buttons);
  controls.hidden=!projects.length;
  apply(filter);
  if(selectedProject)projectPage();
}
function projectPage(){
  const p=projects.find(item=>item.repo===selectedProject);
  let page=$('#project-page');
  if(!page){
    page=el('main',undefined,'wrap');
    page.id='project-page';
    $('#main').hidden=true;
    $('#main').before(page);
    for(const link of document.querySelectorAll('a[href^="#"]')){
      if(!page.contains(link))link.href=location.pathname+link.hash;
    }
    $('.skip').href='#project-page';
    $('#search').title='Quick commands (Ctrl + K)';
    $('link[rel=canonical]').href=location.href.split('#')[0];
  }
  page.replaceChildren(anchor('← All projects',location.pathname+'#projects','case-link'));
  if(!p){page.append(el('p','This project isn’t available in the current gallery.'));return}
  document.title=p.title+' · Prajwal Pujari';
  const copy=el('div'),hero=el('div',undefined,'project-hero');
  const image=action('',()=>enlarge(p),'cover');
  image.setAttribute('aria-label','View full screenshot');
  preview(image,p);
  const links=el('div',undefined,'actions');
  links.append(anchor('Live demo ↗',p.live,'button orange'),anchor('Source ↗',p.source));
  copy.append(meta(p),el('h1',p.title),el('p',p.intro),links);
  hero.append(copy,image);page.append(hero);
  const sections=el('div',undefined,'study');
  const items=studies[p.repo]?[...studies[p.repo]]:[p.detail];
  items.forEach((text,i)=>{
    if(!studies[p.repo]&&text===p.intro)return;
    const box=el('section');
    box.append(el('h2',studies[p.repo]?['Problem','Solution','Technical challenge'][i]:'How it works'),el('p',text));
    sections.append(box);
  });
  page.append(sections);
  if(p.tags.length)page.append(el('h2','Tech stack'),el('p',p.tags.join(' · ')));
  page.append(anchor('Discuss this project →',location.pathname+'#contact','case-link'));
}
