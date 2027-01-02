'use strict';
const OSApps=(()=>{
  const links={resume:$('#resume').href,download:$('.download').href,github:'https://github.com/Prajwal020',leetcode:$('#leetcode').href};
  const bio=$('#about p').textContent;
  const tags=[...document.querySelectorAll('.skill')].map(li=>li.textContent);
  const timeline=[...document.querySelectorAll('.timeline>div')].map(box=>[...box.children].map(n=>n.textContent));
  const awards=[...document.querySelectorAll('.badges li')].map(li=>[...li.querySelectorAll('b,small')].map(x=>x.textContent).join(' · '));
  const copy=sel=>{
    const node=$(sel).cloneNode(true);
    node.removeAttribute('id');node.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
    return node;
  };
  function modes(){
    const bar=el('nav',undefined,'modes');bar.setAttribute('aria-label','Portfolio views');
    for(const [id,title] of Object.entries({os:'Prajwal OS',classic:'Classic View',recruiter:'Recruiter Mode',terminal:'Terminal Mode'})){
      if(mode!==id)bar.append(anchor(title,'?view='+id));
    }
    return bar;
  }
  function recruiter(){
    const alt=$('#alternate');alt.hidden=false;
    const bar=el('div',undefined,'modebar');
    bar.append(el('strong','Recruiter Mode'),modes());
    const paper=el('main',undefined,'cv');
    const buttons=el('div',undefined,'cv-actions');
    buttons.append(anchor('Download résumé ↓',links.download,'button orange'),anchor('Contact me','?app=contact'),anchor('GitHub ↗',links.github),anchor('LinkedIn ↗',$('#contact .social').href),action('Print',()=>window.print()));
    paper.append(el('small','SOFTWARE DEVELOPER  /  OPEN TO COLLABORATION'),el('h1','Prajwal Padmanabha Pujari'),el('p',bio),buttons,anchor(address,'mailto:'+address),el('h2','Technical skills'),el('p',tags.join(' · ')));
    const columns=el('div',undefined,'cv-columns'),work=el('section'),history=el('section');
    history.append(el('h2','Experience & education'));
    for(const [date,title,text] of timeline.slice(0,3))history.append(el('h3',title),el('small',date),el('p',text));
    history.append(el('h2','Achievements'),copy('.awards ul'),el('h3','Google certifications'));
    const list=el('ul');
    for(const li of document.querySelectorAll('.awards ul:nth-of-type(2) li'))list.append(el('li',li.textContent));
    history.append(list);
    function refresh(){
      work.replaceChildren(el('h2','Live projects'));
      for(const p of projects){
        const group=el('section');
        group.append(anchor(p.title,projectURL(p)),el('small',p.tags.join(' · ')),el('p',featuredByName.get(p.repo)?.intro||p.intro),anchor('Demo ↗',p.live),anchor('Source ↗',p.source));
        work.append(group);
      }
    }
    window.onGallery=refresh;refresh();
    columns.append(work,history);paper.append(columns);
    alt.append(bar,paper);
    document.title='Prajwal Pujari · Recruiter Mode';
  }
  function terminal(){
    const alt=$('#alternate');alt.hidden=false;
    const bar=el('div',undefined,'modebar');
    bar.append(el('strong','Terminal Mode'),modes());
    alt.append(bar,$('#terminal'));
    document.title='Terminal · Prajwal OS';
    log.textContent=ascii+'\n\nWelcome. Type help for commands or open projects to browse demos.\nUse Tab to complete, ↑ ↓ for history.';
    input.focus();
  }
  const commands=['coffee','theme random','fortune','uptime','sudo hire prajwal','arcade','recruiter','classic','terminal','open projects','open resume','open contact','open github','open leetcode','open settings','open skills','open stats','open achievements','open desktop','open editor','open journey'];
  allCommands.push(...commands);
  const fortunes=['Make the first click count.','A good error message tells you what to do next.','Name the variable before explaining it.','Small commits make good time machines.','The best shortcut is a step nobody needs.'];
  function extra(cmd){
    const inShell=mode==='terminal';
    function launch(key){
      if(mode==='os')window.launchApp(key);
      else location.href='?app='+encodeURIComponent(key);
    }
    if(cmd==='coffee'){
      writeLog('  ( (\n  [_]o   Coffee ready!');
      const cup=new Image(75,75);cup.alt='Coffee ready';cup.className='coffee';cup.src='assets/pixel/cup.png';
      document.body.append(cup);setTimeout(()=>cup.remove(),1700);
    }else if(cmd==='sudo hire prajwal')launch('contact');
    else if(cmd==='theme random'){
      const colors=['sunrise','midnight','forest','synthwave','mono'].filter(c=>c!==root.dataset.wall);
      const next=colors[Math.floor(Math.random()*colors.length)];
      if(mode==='os')window.setWall(next);
      else {saved.set('os-wall',next);theme.click()}
      writeLog('Desktop wallpaper: '+next);
    }else if(cmd==='uptime')writeLog('Session · '+Math.floor(performance.now()/60000)+'m '+Math.floor(performance.now()/1000%60)+'s');
    else if(cmd==='fortune')writeLog(fortunes[Math.floor(Math.random()*fortunes.length)]);
    else if(['classic','recruiter','terminal'].includes(cmd))location.href='?view='+cmd;
    else if(cmd==='arcade')launch(cmd);
    else if(cmd.startsWith('open ')){
      const key=cmd.slice(5);
      if(key==='github'||key==='leetcode')location.href=links[key];
      else if(key==='desktop')location.href='?view=os';
      else if(commands.includes(cmd))launch(key);
      else if(projects.some(p=>p.repo.toLowerCase()===key))location.href=projectURL(projects.find(p=>p.repo.toLowerCase()===key));
      else writeLog('Try open projects or open contact.');
    }else if(inShell&&Object.hasOwn(sectionsByCommand,cmd)){
      const results={
        projects:projects.map(p=>p.title+'   open '+p.repo.toLowerCase()+'\n'+p.live).join('\n'),
        about:bio,skills:tags.join(' · '),contact:address+'\nType open contact to send a message.',
        education:timeline.slice(2).map(t=>t.join(' · ')).join('\n'),
        experience:timeline.slice(0,2).map(t=>t.join(' · ')).join('\n'),
        achievements:awards.join('\n'),stats:$('#gh-count').textContent+'\nLeetCode · '+$('#lc-count').textContent};
      writeLog(results[cmd]);
    }else if(inShell&&cmd==='resume')location.href=links.resume;
    else if(inShell&&cmd==='hello')writeLog('Hello, visitor! Try coffee.');
    else return false;
    return true;
  }
  window.extraCommand=extra;
  function editor(){
    const panel=el('div',undefined,'editor'),tabs=el('div',undefined,'filetabs'),code=el('pre');
    code.tabIndex=0;code.setAttribute('aria-label','Read-only file preview');
    const files={
      'about.json':()=>JSON.stringify({name:'Prajwal Padmanabha Pujari',role:'Software developer',bio},null,2),
      'skills.py':()=>'skills = [\n'+tags.map(t=>'    "'+t+'",').join('\n')+'\n]',
      'education.md':()=>timeline.slice(2).map(([d,t,p])=>'## '+t+'\n'+d+'\n'+p).join('\n\n'),
      'experience.js':()=>'const experience = '+JSON.stringify(timeline.slice(0,2).map(([date,title,work])=>({date,title,work})),null,2)+';',
      'achievements.json':()=>JSON.stringify(awards,null,2),
      'contact.txt':()=>[address,links.github,$('#contact .social').href].join('\n')
    };
    function show(name){
      for(const b of tabs.children)b.setAttribute('aria-pressed',b.textContent===name);
      code.replaceChildren();
      files[name]().split('\n').forEach((line,index)=>{
        const row=el('div');row.append(el('i',index+1));
        for(const part of line.split(/("[^"]*"|^## .*|\bconst\b|\bskills\b)/)){
          if(part)row.append(el('span',part,part.startsWith('"')?'string':/^(##|const|skills)/.test(part)?'keyword':''));
        }
        code.append(row);
      });
    }
    for(const name of Object.keys(files))tabs.append(action(name,()=>show(name)));
    panel.append(tabs,code,el('small','READ ONLY  ·  UTF-8'));show('about.json');return panel;
  }
  function journey(){
    const panel=el('div',undefined,'quest'),map=el('div',undefined,'quest-map'),info=el('div',undefined,'quest-info');
    const stops=[...timeline].reverse().concat([['2026','GATE qualified','Qualified GATE and reached the pre-final round of Cognizant Technoverse.'],['Next','Collaborate','Open to building software and helping with development.']]);
    stops.forEach(([date,title,body],i)=>{
      const point=action(['School','College','BE','Internship','Hackathon','GATE','Next'][i],()=>{
        for(const b of map.children)b.setAttribute('aria-pressed',b===point);
        info.replaceChildren(el('small',date),el('h3',title),el('p',body));
        if(i===6)info.append(action('Get in touch →',()=>window.launchApp('contact')));
      });
      const icon=new Image(36,36);icon.alt='';icon.src='assets/pixel/'+['book','paper','cap','chart','trophy','medal','rocket'][i]+'.png';
      point.prepend(icon);map.append(point);
    });
    panel.append(el('h2','My journey'),map,info,copy('.journey'));map.firstChild.click();return panel;
  }
  function explorer(){
    const panel=$('#projects'),tools=el('div',undefined,'explorer');
    const q=el('input');q.type='search';q.placeholder='Search projects';q.setAttribute('aria-label','Search projects');
    const sort=el('select');sort.setAttribute('aria-label','Sort projects');
    for(const label of ['Featured first','Recently updated','Most stars','Name'])sort.add(new Option(label,label));
    const view=action('List view',()=>{panel.classList.toggle('listview');view.textContent=panel.classList.contains('listview')?'Grid view':'List view'});
    const count=el('small');count.setAttribute('role','status');
    tools.append(q,sort,view,count);panel.querySelector('#filters').before(tools);
    function refresh(){
      let total=0;
      const cards=[...panel.querySelectorAll('article')];
      const get=c=>projects[Number(c.dataset.index)];
      for(const card of cards){
        const p=get(card);
        card.hidden=(filter!=='All'&&!p.tags.includes(filter))||![p.repo,p.title,...p.tags,p.intro].join(' ').toLowerCase().includes(q.value.trim().toLowerCase());
        if(!card.hidden)total++;
        if(!card.querySelector('.props')){
          const btn=action('Properties',()=>{
            info($('#case'),p,true);
            $('#case').prepend(meta(p),el('p','Repository · '+p.repo));
            $('#case').append(anchor('View project page →',projectURL(p)));
            $('#detail').showModal();
          },'props');
          card.querySelector('.more').after(btn);
        }
      }
      cards.sort((a,b)=>{
        const x=get(a),y=get(b);
        switch(sort.selectedIndex){
          case 1:return String(y.pushed||'').localeCompare(x.pushed||'');
          case 2:return (y.stars||0)-(x.stars||0);
          case 3:return x.title.localeCompare(y.title);
          default:return Number(y.repo==='Kolam-Writer')-Number(x.repo==='Kolam-Writer')||a.dataset.index-b.dataset.index;
        }
      });
      if(cards.length)panel.querySelector('.grid').replaceChildren(...cards);
      count.textContent=total+' of '+projects.length+' projects';
    }
    q.oninput=sort.onchange=refresh;refresh();return refresh;
  }
  return {editor,journey,explorer,recruiter,terminal,modes,links,bio};
})();
