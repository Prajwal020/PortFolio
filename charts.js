function countUp(node,total){
  node.textContent=total;
  if(reduced.matches||!('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();
    const start=performance.now();
    function tick(now){
      const t=Math.max(0,Math.min((now-start)/750,1));
      node.textContent=Math.round(total*(1-(1-t)**3));
      if(t<1&&node.isConnected)requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
  observer.observe(node);
}
function githubCharts(g,dateAt){
  const counter=el('b');
  $('#gh-count').replaceChildren(counter,' public repositories · '+g.stars+(g.stars===1?' star':' stars'));
  countUp(counter,g.repositories);
  const map=$('#map'),cells=[...map.children],tip=$('#day-tip');
  if(Array.isArray(g.daily)&&g.daily.length===cells.length&&g.daily.every(n=>Number.isInteger(n)&&n>=0)){
    const months=new Map();
    let active=cells.length-1;
    function select(i,focus=false){
      cells[active].tabIndex=-1;
      active=Math.max(0,Math.min(cells.length-1,i));
      const c=cells[active];c.tabIndex=0;tip.textContent=c.title;
      if(focus)c.focus({preventScroll:true});
    }
    cells.forEach((c,i)=>{
      const date=dateAt(i),count=g.daily[i];
      const key=date.toISOString().slice(0,7);
      months.set(key,(months.get(key)||0)+count);
      c.title=dateLabel(date,{year:'numeric',month:'short',day:'numeric'})+' · '+count+' contribution'+(count===1?'':'s');
      c.setAttribute('aria-label',c.title);
      c.setAttribute('role','button');
      c.tabIndex=-1;
      c.onpointerenter=()=>{tip.textContent=c.title};
      c.onclick=c.onfocus=()=>select(i);
      c.onkeydown=e=>{
        const delta={ArrowLeft:-7,ArrowRight:7,ArrowDown:1,ArrowUp:-1,Home:-400,End:400,Enter:0,' ':0}[e.key];
        if(delta===undefined)return;
        e.preventDefault();select(i+delta,true);
      };
    });
    select(active);
    const data=[...months].slice(-12),peak=Math.max(1,...data.map(x=>x[1]));
    $('#months .bars').replaceChildren(...data.map(([key,value])=>{
      const date=new Date(key+'-01T00:00:00Z');
      const label=dateLabel(date,{month:'short'});
      const bar=el('div');
      bar.title=dateLabel(date,{month:'long',year:'numeric'})+' · '+value;
      bar.setAttribute('aria-label',bar.title);
      const fill=el('i');fill.style.height=(value/peak*85)+'px';
      bar.append(el('b',value),fill,el('span',label));
      return bar;
    }));
    $('#months').hidden=false;
  }else $('#months').hidden=true;
  const langs=Object.entries(g.languages||{}).filter(([,n])=>Number.isInteger(n)&&n>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
  $('#languages').hidden=!langs.length;
  $('#languages div').replaceChildren(...langs.map(([name,num])=>{
    const row=el('div'),bar=el('i');
    bar.style.width=(num/langs[0][1]*100)+'%';
    const track=el('span');track.append(bar);
    row.append(el('b',name),track,el('span',num));return row;
  }));
}
function leetcodeChart(l){
  const donut=$('#donut');
  const n=el('strong');
  donut.replaceChildren(n);
  const limit=l.total||1;
  donut.style.background='conic-gradient(#49bc95 '+100*l.easy/limit+'%,#f4af48 0 '+100*(l.easy+l.medium)/limit+'%,#eb6562 0)';
  countUp(n,l.total);
}
