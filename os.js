'use strict';
(()=>{
  if(mode==='classic')return;
  const system=$('#system');
  for(const sel of ['body>header','body>footer','#main','#progress','.skip','#up'])$(sel).hidden=true;
  if(mode==='recruiter'){
    OSApps.recruiter();
    window.routeSection=id=>location.href=id==='home'?'?view=os':'?app='+id;
    return;
  }
  if(mode==='terminal'){
    OSApps.terminal();
    window.routeSection=id=>{if(id==='terminal')input.focus();else location.href=id==='home'?'?view=os':'?app='+id};
    return;
  }
  system.hidden=false;
  const pocket=matchMedia('(max-width: 740px)');
  const surface=$('#surface'),popup=$('#popup'),buddy=$('#buddy');
  const themes=['sunrise','midnight','forest','synthwave','mono'];
  const labels=['Sunrise','Midnight','Forest','Synthwave','Monochrome'];
  const titles={
    welcome:['Welcome','rocket'],projects:['Projects','folder'],about:['About Me','profile'],resume:['Résumé','paper'],
    terminal:['Terminal','terminal'],contact:['Mail','mail'],skills:['Skills','code'],stats:['Activity','chart'],
    achievements:['Awards','trophy'],journey:['Journey','map'],editor:['Code Editor','book'],arcade:['Arcade','pad'],
    settings:['Settings','gear'],calendar:['Calendar','clock'],notifications:['Notifications','bell']
  };
  const names=Object.keys(titles);
  const aliases={experience:'journey',education:'journey',mail:'contact',awards:'achievements',activity:'stats',games:'arcade',game:'arcade'};
  const widgets=['Clock','Activity','LeetCode','Latest project','Availability','Calendar','System'];
  const windows=new Map(),widgetBoxes=new Map(),seen=new Set(json('seen-apps',[]));
  let z=1,active='',messageTimer,napTimer,clicks=0,tipTimer,news=json('news',[]);
  const notices=$('#os-bell');
  function json(key,fallback){try{return JSON.parse(saved.get(key))??fallback}catch{return fallback}}
  function store(key,value){saved.set(key,JSON.stringify(value))}
  function pixel(name,size=44){
    const img=new Image(size,size);img.alt='';img.src='assets/pixel/'+name+'.png';return img;
  }
  function shortcut(id,cls='shortcut'){
    const b=action(titles[id][0],()=>open(id),cls);b.prepend(pixel(titles[id][1]));return b;
  }
  function talk(text){
    if(buddy.hidden)return;
    const bubble=buddy.querySelector('span');
    bubble.textContent=text;bubble.hidden=false;buddy.classList.add('talking');
    clearTimeout(tipTimer);tipTimer=setTimeout(()=>{bubble.hidden=true;buddy.classList.remove('talking')},4300);
  }
  function announce(text){
    if(news[0]?.text===text)return;
    news.unshift({text,at:Date.now()});news=news.slice(0,15);store('news',news);
    notices.classList.add('unread');saved.set('unread','yes');
    const toast=$('#toast');toast.textContent=text;toast.hidden=false;
    clearTimeout(messageTimer);messageTimer=setTimeout(()=>toast.hidden=true,3500);
    if(active==='notifications')showNews();
  }
  window.announce=announce;
  function showNews(){
    notices.classList.remove('unread');saved.set('unread','no');
    const pane=windows.get('notifications').pane;
    pane.replaceChildren(el('h2','Notifications'));
    if(!news.length)pane.append(el('p','No new notifications.'));
    for(const n of news){
      const item=el('div',undefined,'news-item');
      item.append(el('small',new Date(n.at).toLocaleString()),el('p',n.text));pane.append(item);
    }
    if(news.length)pane.append(action('Clear notifications',()=>{news=[];store('news',news);showNews()},'os-btn'));
  }
  function setWall(name){
    if(!themes.includes(name))name='sunrise';
    root.dataset.wall=name;
    surface.style.backgroundImage='url("assets/pixel/'+name+'.png")';
    paintTheme(['midnight','mono','synthwave'].includes(name));
    saved.set('os-wall',name);
    document.querySelectorAll('.swatches button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===name));
  }
  window.setWall=setWall;
  setWall(saved.get('os-wall'));
  theme.onclick=()=>setWall(root.dataset.theme==='dark'?'sunrise':'midnight');
  function toggleFX(){
    root.classList.toggle('still',saved.get('os-motion')==='off'||reduced.matches);
    buddy.hidden=saved.get('os-pet')==='off';
    system.classList.toggle('quiet',saved.get('os-tips')==='off');
    $('#os-sound').textContent=soundOn?'♫':'♪';
    $('#os-sound').setAttribute('aria-pressed',String(soundOn));
    $('#os-sound').title=soundOn?'Mute typing':'Enable typing sounds';
  }
  toggleFX();reduced.addEventListener('change',toggleFX);
  new MutationObserver(toggleFX).observe($('#sound'),{attributes:true,attributeFilter:['aria-pressed']});
  $('#os-sound').onclick=()=>$('#sound').click();
  notices.append(pixel('bell',22));notices.onclick=()=>open('notifications');
  notices.classList.toggle('unread',saved.get('unread')==='yes');
  $('#view-links').append(OSApps.modes());
  $('#brand-os').onclick=()=>hideAll();
  function awaken(){
    clearTimeout(napTimer);buddy.classList.remove('asleep');
    napTimer=setTimeout(()=>buddy.classList.add('asleep'),40000);
  }
  awaken();
  for(const name of ['pointerdown','keydown','pointermove'])document.addEventListener(name,awaken,{passive:true});
  buddy.onclick=()=>{
    clicks++;
    if(clicks===5){clicks=0;announce('Secret unlocked · Coffee break');extraCommand('coffee');talk('Coffee for two!');return}
    talk(['Hi! Try Ctrl + K.','Find Star Dash in Arcade.','Type fortune in Terminal.','One more tap…'][clicks-1]);
  };
  function clock(){
    const now=new Date(),time=now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
    $('#os-time').textContent=now.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'short'})+'   '+time;
    const india={timeZone:'Asia/Kolkata'};
    document.querySelectorAll('.india-time').forEach(node=>node.textContent=now.toLocaleTimeString('en-US',{...india,hour:'numeric',minute:'2-digit'}));
    document.querySelectorAll('.india-date').forEach(node=>node.textContent=now.toLocaleDateString('en-US',{...india,weekday:'long',day:'numeric',month:'short'}));
  }
  let calendarMonth=new Date();calendarMonth.setDate(1);
  function calendar(){
    const view=el('div',undefined,'month-grid'),now=new Date();
    const m=calendarMonth.getMonth(),y=calendarMonth.getFullYear();
    for(const letter of 'SMTWTFS')view.append(el('b',letter));
    for(let i=0;i<calendarMonth.getDay();i++)view.append(el('i'));
    for(let d=1;d<=new Date(y,m+1,0).getDate();d++)view.append(el('span',d,now.toDateString()===new Date(y,m,d).toDateString()?'today':''));
    return view;
  }
  function calendarPage(){
    const pane=windows.get('calendar').pane;
    const row=el('div',undefined,'calendar-top');
    function change(n){calendarMonth.setMonth(calendarMonth.getMonth()+n);calendarPage();updateWidgets()}
    row.append(action('←',()=>change(-1)),el('b',calendarMonth.toLocaleDateString('en-US',{month:'long',year:'numeric'})),action('→',()=>change(1)));
    pane.replaceChildren(row,calendar(),el('small','Local calendar · India time'),el('h3','','india-time'));clock();
  }
  $('#os-time').onclick=()=>open('calendar');
  function boxFor(node,key,defaults){
    function geometry(){
      const area=surface.getBoundingClientRect(),rec=json('pos-'+key,{});
      const widget=node.classList.contains('widget');
      const w=Math.min(area.width-12,Math.max(widget?160:310,rec.w||defaults.w));
      const h=Math.min(area.height-12,Math.max(widget?80:185,rec.h||defaults.h));
      const x=Math.max(0,Math.min(rec.x??defaults.x(w,area.width),area.width-w));
      const y=Math.max(0,Math.min(rec.y??defaults.y(h,area.height),area.height-h));
      Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    }
    const drag=node.querySelector('.handle');
    const size=node.querySelector('.sizer');
    for(const target of [drag,size].filter(Boolean)){
      target.onpointerdown=e=>{
        if(e.button!==0||pocket.matches||e.target.closest('button')||node.classList.contains('max'))return;
        e.preventDefault();target.setPointerCapture(e.pointerId);
        const x=node.offsetLeft,y=node.offsetTop,w=node.offsetWidth,h=node.offsetHeight;
        target.onpointermove=event=>{
          const dx=event.clientX-e.clientX,dy=event.clientY-e.clientY;
          if(target===size){
            node.style.width=Math.min(surface.clientWidth-x,Math.max(335,w+dx))+'px';
            node.style.height=Math.min(surface.clientHeight-y,Math.max(230,h+dy))+'px';
          }else{
            node.style.left=Math.max(0,Math.min(surface.clientWidth-w,x+dx))+'px';
            node.style.top=Math.max(0,Math.min(surface.clientHeight-h,y+dy))+'px';
          }
        };
        target.onlostpointercapture=()=>{
          target.onpointermove=null;
          if(node.offsetWidth)store('pos-'+key,{x:node.offsetLeft,y:node.offsetTop,w:node.offsetWidth,h:node.offsetHeight});
        };
      };
    }
    node.layout=geometry;geometry();
  }
  const toggles=json('os-widgets',['Clock','Activity']);
  const activity={...initialStats};
  const cachedStats=json(statsKey,{});
  for(const key of ['github','leetcode']){
    if(cachedStats[key]?.date>=initialStats[key].date)activity[key]=cachedStats[key];
  }
  function updateWidgets(){
    for(const [i,title] of widgets.entries()){
      let box=widgetBoxes.get(title);
      if(!box){
        box=el('div',undefined,'widget');
        const bar=el('div',undefined,'handle');
        bar.append(el('b',title==='Clock'?'India · IST':title),action('×',()=>toggleWidget(title)));
        bar.lastChild.setAttribute('aria-label','Hide '+title);
        box.append(bar,el('div',undefined,'widget-content'));$('#widgets').append(box);
        widgetBoxes.set(title,box);
        boxFor(box,'widget-'+title,{w:209,h:title==='Calendar'?246:title==='Activity'?144:126,x:(w,a)=>a-w-25-(i>1?12*i:0),y:(h,a)=>i===0?26:i===1?170:Math.min(a-h-12,80+i*55)});
      }
      box.hidden=!toggles.includes(title);
      const c=box.lastChild;c.replaceChildren();
      if(i===0)c.append(el('strong','','india-time'),el('span','','india-date'));
      if(i===1){
        const gh=activity.github,lc=activity.leetcode;
        const chart=el('div',undefined,'spark');
        for(const level of gh.levels.slice(-98))chart.append(el('i',undefined,'l'+level));
        c.append(chart,action(gh.repositories+' repos · '+lc.total+' solved ↗',()=>open('stats')));
      }
      if(i===2)c.append(el('strong',activity.leetcode.streak+' days'),action('LeetCode streak ↗',()=>open('stats')));
      if(i===3&&projects.length){
        const latest=projects.reduce((a,b)=>(b.pushed||'')>(a.pushed||'')?b:a);
        c.append(anchor(latest.title,projectURL(latest)),el('span',latest.tags.slice(0,2).join(' · ')));
      }
      if(i===4)c.append(el('span','● Open to collaboration'),action('Contact me →',()=>open('contact')));
      if(i===5)c.append(calendar());
      if(i===6)c.append(el('span','Prajwal OS · v1.0'),el('span',navigator.onLine?'Online':'Offline'));
    }
    clock();
  }
  function toggleWidget(name){
    const i=toggles.indexOf(name);if(i<0)toggles.push(name);else toggles.splice(i,1);
    store('os-widgets',toggles);updateWidgets();
    if(active==='settings')settingsPage();
  }
  function settingsPage(){
    const pane=windows.get('settings').pane;
    const colors=el('div',undefined,'swatches');
    themes.forEach((key,i)=>{
      const b=action(labels[i],()=>setWall(key));
      b.dataset.key=key;b.setAttribute('aria-pressed',root.dataset.wall===key);
      const img=new Image();img.src='assets/pixel/'+key+'.png';img.alt='';b.prepend(img);colors.append(b);
    });
    const switches=el('div',undefined,'toggles');
    function check(label,checked,fn){
      const line=el('label',label),box=el('input');box.type='checkbox';box.checked=checked;
      box.onchange=()=>fn(box.checked);line.prepend(box);switches.append(line);
    }
    for(const [name,key] of [['Companion','os-pet'],['Navigation tips','os-tips'],['Wallpaper motion','os-motion']]){
      check(name,saved.get(key)!=='off',on=>{saved.set(key,on?'on':'off');toggleFX()});
    }
    check('Typing sounds',soundOn,()=>$('#sound').click());
    check('CRT scanlines',root.classList.contains('crt'),crt);
    switches.append(el('h3','Desktop widgets'));
    widgets.forEach(title=>check(title,toggles.includes(title),()=>toggleWidget(title)));
    pane.replaceChildren(el('h2','Wallpaper'),colors,switches,action('Reset window positions',()=>{
      for(const item of [...names,...widgets.map(w=>'widget-'+w)])saved.set('pos-'+item,'{}');
      layout();
    },'os-btn'),el('p','Ctrl + K · Quick commands     Alt + T · Terminal     Alt + P · Projects'));
    if(!$('#install').hidden)pane.append(action('Install Prajwal OS',()=>$('#install').click(),'os-btn'));
  }
  function welcome(){
    const w=el('div',undefined,'welcome');
    const img=new Image();img.src='desktop.png';img.alt='Smiling pixel computer';
    w.append(img,el('small','SOFTWARE DEVELOPER'),el('h1','Hi, I’m Prajwal'),el('p','I build full-stack apps and interactive art.'),action('●  Open to collaboration',()=>open('contact'),'available-os'));
    w.querySelector('h1').append(el('span','.'));
    const row=el('div',undefined,'welcome-actions');
    row.append(action('View projects',()=>open('projects'),'os-btn hot'),action('Résumé',()=>open('resume'),'os-btn'));
    row.firstChild.prepend(pixel('folder',22));row.lastChild.prepend(pixel('paper',22));
    w.append(row,anchor('Recruiter Mode →','?view=recruiter','recruit-link'));
    return w;
  }
  function resumePage(){
    const r=el('div',undefined,'pdf-view');
    r.append(anchor('Download PDF ↓',OSApps.links.download),anchor('Open in Drive ↗',OSApps.links.resume),anchor('Print summary','?view=recruiter&print=1'));
    const frame=el('iframe');frame.title='Prajwal Pujari résumé';frame.src=OSApps.links.resume.split('/view')[0]+'/preview';frame.referrerPolicy='no-referrer';
    r.append(frame);return r;
  }
  function populate(id,pane){
    if(id==='welcome')pane.append(welcome());
    else if(id==='resume')pane.append(resumePage());
    else if(id==='journey')pane.append(OSApps.journey());
    else if(id==='editor')pane.append(OSApps.editor());
    else if(id==='arcade')pane.append(arcade());
    else if(id==='notifications')showNews();
    else if(id==='calendar')calendarPage();
    else if(id==='settings')settingsPage();
    else{
      pane.append($('#'+id));
      if(id==='about')pane.append(anchor('GitHub ↗',OSApps.links.github),anchor('LinkedIn ↗',$('#contact .social').href),action('My journey →',()=>open('journey'),'os-btn'));
      if(id==='achievements')pane.append(...[...document.querySelectorAll('#experience .awards>*')].map(n=>n.cloneNode(true)));
    }
  }
  const sizes={welcome:[525,473],terminal:[742,442],projects:[1000,680],resume:[780,700],stats:[896,680],contact:[760,650],skills:[865,390],calendar:[425,420],notifications:[420,395],settings:[665,560],arcade:[574,560],editor:[820,495],journey:[870,670],about:[580,345],achievements:[710,540]};
  function control(text,title,fn){
    const b=action(text,fn);b.setAttribute('aria-label',title);b.title=title;return b;
  }
  function create(id){
    const [name,icon]=titles[id],node=el('section',undefined,'os-window'),bar=el('div',undefined,'handle');
    node.dataset.app=id;node.setAttribute('aria-label',name);node.tabIndex=-1;
    const pane=el('div',undefined,'pane');
    const task=action(name,()=>{if(active===id)minimize(id);else open(id)});
    task.prepend(pixel(icon,21));$('#tasks').append(task);
    const win={node,task,pane,id};windows.set(id,win);
    const maximize=control('□','Maximize',()=>{
      const full=node.classList.toggle('max');
      maximize.title=full?'Restore':'Maximize';maximize.setAttribute('aria-label',maximize.title);
      maximize.textContent=full?'❐':'□';
    });
    bar.append(pixel(icon,23),el('strong',id==='welcome'?'Welcome.exe':name),control('−','Minimize',()=>minimize(id)),maximize,control('×','Close '+name,()=>closeApp(id)));
    bar.ondblclick=e=>{if(!pocket.matches&&!e.target.closest('button'))maximize.click()};
    node.append(bar,pane,el('span',undefined,'sizer'));$('#windows').append(node);
    const [w,h]=sizes[id],offset=id==='welcome'?0:((windows.size-2)%4)*14;
    boxFor(node,id,{w,h,x:(w,a)=>(a-w)/2+offset,y:(h,a)=>(a-h)*.45+offset});
    node.addEventListener('pointerdown',()=>{if(active!==id)focusApp(id,true,false)});
    node.addEventListener('focusin',()=>{if(active!==id)focusApp(id,true,false)});
    populate(id,pane);return win;
  }
  function route(id,replace=false){
    const url=id?'?app='+id:'?view=os';
    if(location.search!==url)history[replace?'replaceState':'pushState']({},'',url);
  }
  function focusApp(id,push=true,focus=true){
    const w=windows.get(id);active=id;
    for(const v of windows.values()){
      const top=v===w;
      v.node.classList.toggle('focused',top);v.task.setAttribute('aria-pressed',top);
      if(pocket.matches&&!top)v.node.hidden=true;
    }
    system.classList.toggle('has-window',!!w);
    for(const item of [$('#launchers'),$('#dots'),$('.pocket-card')])item.inert=pocket.matches&&!!w;
    document.title=(w?titles[id][0]+' · ':'')+'Prajwal OS';
    if(w){
      w.node.hidden=false;w.node.style.zIndex=++z;
      if(focus){
        if(id==='terminal')input.focus({preventScroll:true});
        else w.node.focus({preventScroll:true});
      }
      w.task.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    if(push)route(id);
  }
  function open(id,push=true){
    hideMenu();
    id=Object.hasOwn(aliases,id)?aliases[id]:id;
    if(id==='home'||id==='desktop'){hideAll(push);return}
    if(!Object.hasOwn(titles,id))id='welcome';
    const existing=windows.has(id);
    if(!existing)create(id);
    focusApp(id,push);
    if(existing&&id==='notifications')showNews();
    if(existing&&id==='settings')settingsPage();
    if(!seen.has(id)){
      seen.add(id);store('seen-apps',[...seen]);
      if(names.every(name=>seen.has(name)))announce('Explorer badge unlocked · All applications visited');
      if(id!=='welcome'&&!system.classList.contains('quiet'))talk(id==='terminal'?'Try neofetch or coffee.':'Use Start to switch apps.');
    }
  }
  function topWindow(){
    const top=[...windows.values()].filter(w=>!w.node.hidden).sort((a,b)=>b.node.style.zIndex-a.node.style.zIndex)[0];
    focusApp(top?.id||'');
  }
  function minimize(id){windows.get(id).node.hidden=true;topWindow()}
  function closeApp(id){
    const w=windows.get(id);
    if(id==='arcade')w.pane.firstChild.stopGame();
    const original=w.pane.querySelector(':scope > section[id]');
    if(original)$('#main').append(original);
    w.node.remove();w.task.remove();windows.delete(id);
    topWindow();
  }
  function hideAll(push=true){
    hideMenu();for(const w of windows.values())w.node.hidden=true;
    focusApp('',push);
  }
  window.launchApp=open;window.routeSection=open;
  function hideMenu(){popup.hidden=true;popup.replaceChildren()}
  function menu(type,x,y){
    if(!popup.hidden&&popup.dataset.menu===type){hideMenu();return}
    hideMenu();popup.hidden=false;popup.dataset.menu=type;
    const recent=[...windows.values()].sort((a,b)=>b.node.style.zIndex-a.node.style.zIndex);
    if(type==='context'){
      popup.append(action('Change wallpaper',()=>open('settings')),action('Show desktop',()=>hideAll()),action('Quick commands',()=>{hideMenu();showPalette()}));
    }else{
      popup.append(el('strong',type==='recent'?'Recent apps':'Prajwal OS'));
      const tiles=el('div',undefined,'menu-items');
      for(const id of type==='recent'?recent.map(w=>w.id):names)tiles.append(shortcut(id,'menu-item'));
      if(!tiles.children.length)tiles.textContent='No open apps.';
      popup.append(tiles);
    }
    const power=action('Shut down',shutdown,'power');
    power.prepend(pixel('power',20));
    popup.append(OSApps.modes(),power);
    popup.style.left=Math.max(4,Math.min(x??8,innerWidth-popup.offsetWidth-8))+'px';
    popup.style.top=Math.max(4,Math.min(y??innerHeight,innerHeight-popup.offsetHeight-62))+'px';
    popup.querySelector('button')?.focus({preventScroll:true});
  }
  function shutdown(){
    hideMenu();
    const dialog=$('#power-dialog');
    const bootAgain=()=>{dialog.close();hideAll(false);open('welcome');boot()};
    dialog.replaceChildren(el('h2','Thanks for exploring!'),el('p','Stay in touch or save my résumé before you go.'),
      action('Contact me',()=>{dialog.close();open('contact')}),anchor('Download résumé',OSApps.links.download),
      action('Cancel',()=>dialog.close()),action('Restart',bootAgain),action('Shut down',()=>{
        dialog.classList.add('sleep-screen');
        dialog.replaceChildren(pixel('rocket',110),el('h2','Prajwal OS is sleeping'),action('Wake up',bootAgain,'os-btn'));
        dialog.querySelector('button').focus();
      }));
    dialog.onclose=()=>dialog.classList.remove('sleep-screen');
    dialog.showModal();
  }
  $('#start').onclick=()=>menu('start');
  $('#os-recent').onclick=()=>menu('recent');
  $('#os-command').onclick=showPalette;
  $('#show-desktop').onclick=()=>hideAll();
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#popup,#start,#os-recent'))hideMenu()});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||$('dialog[open]'))return;
    if(!popup.hidden)hideMenu();else if(active)minimize(active);
  });
  surface.oncontextmenu=e=>{
    if(e.target.closest('.os-window'))return;
    e.preventDefault();menu('context',e.clientX,e.clientY);
  };
  for(const id of names)choices.push(['Open '+titles[id][0],()=>open(id)]);
  function layout(){
    for(const item of [...widgetBoxes.values(),...[...windows.values()].map(w=>w.node)])item.layout();
    hideMenu();
  }
  window.addEventListener('resize',layout);
  pocket.addEventListener('change',()=>{focusApp(active,false,false);layout()});
  const groups=[['welcome','projects','resume','terminal','about','skills','contact','stats'],['journey','achievements','editor','arcade','settings','calendar','notifications']];
  const launcher=$('#launchers'),dots=$('#dots');
  groups.forEach((group,i)=>{
    const sheet=el('div',undefined,'sheet');
    for(const id of group)sheet.append(shortcut(id));
    launcher.append(sheet);
    const dot=control('●','Home screen '+(i+1),()=>launcher.scrollTo({left:i*launcher.clientWidth,behavior:reduced.matches?'auto':'smooth'}));
    dot.setAttribute('aria-pressed',i===0);dots.append(dot);
  });
  launcher.onscroll=()=>[...dots.children].forEach((d,i)=>d.setAttribute('aria-pressed',i===Math.round(launcher.scrollLeft/launcher.clientWidth)));
  for(const id of ['projects','terminal','contact'])$('#dock').append(shortcut(id,'dock-icon'));
  const refresh=OSApps.explorer();
  function changes(){
    const known=json('known-demos',null);
    if(known){
      const added=projects.filter(p=>!known.includes(p.repo));
      if(added.length)announce('New projects · '+added.map(p=>p.title).join(', '));
    }
    store('known-demos',projects.map(p=>p.repo));
  }
  if(saved.get(projectCache))changes();
  window.onGallery=()=>{refresh();changes();updateWidgets()};
  function milestones(){
    const total=activity.leetcode.total,prior=Number(saved.get('solved')||total);
    if(Math.floor(total/25)>Math.floor(prior/25))announce('LeetCode milestone · '+total+' solved');
    saved.set('solved',String(total));
  }
  window.onActivity=(key,value)=>{activity[key]=value;updateWidgets();milestones()};
  new MutationObserver(()=>{if(form.dataset.state==='success')announce('Contact message sent')}).observe(form,{attributes:true,attributeFilter:['data-state']});
  const release='Prajwal OS 1.0';
  if(saved.get('os-release')!==release){
    news.unshift({text:release+' · Desktop, arcade and career map available.',at:Date.now()});
    store('news',news);saved.set('os-release',release);saved.set('unread','yes');notices.classList.add('unread');
  }
  updateWidgets();milestones();setInterval(clock,15000);
  for(const event of ['online','offline'])window.addEventListener(event,updateWidgets);
  window.addEventListener('popstate',()=>{
    const q=new URLSearchParams(location.search);
    if(q.has('app'))open(q.get('app'),false);
    else if(!q.has('view')&&!pocket.matches)open('welcome',false);
    else hideAll(false);
  });
  function boot(){
    if(reduced.matches||root.classList.contains('still'))return;
    const box=el('div',undefined,'bios');
    const text=el('pre','PRAJWAL BIOS 1.0');
    const lines=['Loading skills       OK','Mounting projects    OK','Starting Prajwal OS  OK'];
    const skip=action('Skip →',end);
    const timer=setInterval(()=>{if(lines.length)text.textContent+='\n'+lines.shift();else end()},380);
    function end(){clearInterval(timer);box.remove();system.inert=false}
    box.append(pixel('rocket',84),text,skip);
    system.inert=true;document.body.append(box);skip.focus();
  }
  const direct=params.get('app');
  if(direct)open(direct,false);
  else if(!pocket.matches)open('welcome',false);
  if(!direct&&!saved.get('os-boot')){saved.set('os-boot','1');boot()}
})();
