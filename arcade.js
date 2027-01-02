'use strict';
function gameHigh(name){return Number(saved.get('score-'+name))||0}
function recordScore(name,score){
  const old=gameHigh(name);
  if(score>old)saved.set('score-'+name,String(score));
  if(!old&&score>0)window.announce?.('Arcade badge unlocked · '+name);
  window.dispatchEvent(new Event('arcadescore'));
}
function arcade(){
  const panel=el('div',undefined,'arcade');
  let stop=()=>{};
  const titles=['Star Dash','Bug Hunter','Code Rush','Memory Grid','Pixel Garden'];
  function high(name){return gameHigh(name)}
  function refreshMenu(){if(!panel.querySelector('.play-area'))menu()}
  window.addEventListener('arcadescore',refreshMenu);
  function menu(){
    stop();stop=()=>{};
    panel.replaceChildren(el('h2','Arcade'),el('p','High scores and badges stay on this device.'));
    titles.forEach((name,i)=>{
      const btn=action(name,()=>play(i),'cartridge');
      const img=new Image(40,40);img.alt='';img.src='assets/pixel/'+['pad','brain','terminal','code','folder'][i]+'.png';
      btn.prepend(img);btn.append(el('small',high(name)?'★ Best '+high(name):'Play →'));
      panel.append(btn);
    });
  }
  function play(id){
    if(id===0){game();return}
    const name=titles[id];
    const area=el('div',undefined,'play-area'),status=el('p');
    status.setAttribute('role','status');
    panel.replaceChildren(action('← Arcade',menu),el('h2',name),status,area);
    const finish=(score,text)=>{
      stop();window.recordScore(name,score);status.textContent=text+' · Best '+high(name);
      area.replaceChildren(action('Play again',()=>play(id),'button orange'));
    };
    if(id===1){
      const puzzles=[
        ['Which line assigns instead of comparing?',['if (x === 3) return;','if (x = 3) return;','if (x > 3) return;'],1],
        ['Which reads beyond the last element?',['a[a.length]','a.at(-1)','a[a.length - 1]'],0],
        ['Which changes the original array?',['a.slice(0)','a.map(x => x + 1)','a.reverse()'],2],
        ['Which makes a string instead of adding two numbers?',['1 + 2','1 + "2"','Number("1") + 2'],1],
        ['Which tries to reassign a constant?',['const x = 4; x++;','let x = 4; x++;','const a = []; a.push(4);'],0]
      ];
      let score=0,index=0;
      function round(){
        if(index===puzzles.length){finish(score,score+' of 5 bugs spotted');return}
        const [q,choices,answer]=puzzles[index++];
        status.textContent='Round '+index+' / 5 · '+q;
        area.replaceChildren(...choices.map((text,i)=>action(text,()=>{
          if(i===answer)score++;
          status.textContent=(i===answer?'Correct! ':'Answer · ')+choices[answer];
          area.replaceChildren(action('Continue →',round));
        })));
      }
      round();
    }else if(id===2){
      const prompts=['let n = 0;','return true;','print("hi")','x += 2;','const a = [];','a.push(1);','n = n + 1;','return n;'];
      const target=el('pre'),box=el('input');box.autocomplete='off';box.spellcheck=false;
      box.setAttribute('aria-label','Type the code above');box.setAttribute('autocapitalize','off');
      let deadline=0,score=0,timer;
      status.textContent='Type each line exactly. Your first key starts 30 seconds.';
      target.textContent=prompts[0];area.append(target,box);box.focus();
      stop=()=>clearInterval(timer);
      box.onpaste=e=>e.preventDefault();
      box.oninput=()=>{
        if(!deadline){
          deadline=Date.now()+30000;
          timer=setInterval(()=>{
            const left=Math.ceil((deadline-Date.now())/1000);
            if(left<=0)finish(score,score+' lines completed');
            else status.textContent=left+' seconds · '+score+' lines';
          },150);
        }
        if(box.value===target.textContent){score++;box.value='';target.textContent=prompts[score%prompts.length]}
      };
    }else if(id===3){
      const icons=['react','python','java','git','typescript','flutter','mysql','firebase'];
      const pairs=icons.concat(icons);
      for(let i=pairs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]]}
      const grid=el('div',undefined,'pairs');area.append(grid);
      let first=null,busy=false,moves=0,found=0,timer;
      status.textContent='Match eight pairs of technology logos.';
      stop=()=>clearTimeout(timer);
      for(const icon of pairs){
        const card=action('?',()=>{
          if(busy||card===first||card.disabled)return;
          const img=new Image(28,28);img.alt=icon;img.src='assets/icons/'+icon+'.svg';card.replaceChildren(img);
          if(!first){first=card;return}
          moves++;
          if(first.firstChild.alt===icon){
            first.disabled=card.disabled=true;first=null;found++;
            if(found===8){finish(Math.max(1,108-moves),moves+' moves · '+Math.max(1,108-moves)+' points');return}
          }else{
            busy=true;timer=setTimeout(()=>{card.textContent=first.textContent='?';first=null;busy=false},650);
          }
          status.textContent=found+' pairs · '+moves+' moves';
        });
        grid.append(card);
      }
    }else{
      const bed=el('div',undefined,'garden');
      const plants=(saved.get('pixel-bed')||'00000000').split('').map(Number);
      function draw(){
        const blooms=plants.filter(n=>n===4).length;
        status.textContent=blooms===8?'All eight flowers are blooming!':'Choose a plot to plant a seed. Water it three times to bloom.';
        if(blooms)window.recordScore(name,blooms);
        bed.replaceChildren(...plants.map((n,i)=>{
          const plot=action('',()=>{if(plants[i]<4)plants[i]++;saved.set('pixel-bed',plants.join(''));draw();bed.children[i].focus()});
          plot.setAttribute('aria-label','Plot '+(i+1)+' · '+['plant','water seed','water sprout','water bud','blooming'][n]);
          const c=el('canvas');c.width=24;c.height=32;
          const ctx=c.getContext('2d');
          function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
          rect(3,27,18,3,'#875740');rect(7,25,10,2,'#b58354');
          if(n===1)rect(11,24,3,2,'#ffcf5d');
          if(n>=2){
            const y=26-(n-1)*6;
            rect(11,y,2,26-y,'#346434');rect(7,y+3,5,3,'#6e9e39');rect(13,y+5,5,3,'#6e9e39');
            if(n===3)rect(10,y-1,4,4,'#ff943e');
            if(n===4){
              const color=['#ff6044','#984ae4','#fb75b4','#fff9df'][i%4];
              rect(9,y-6,6,12,color);rect(6,y-3,12,6,color);rect(10,y-2,4,4,'#ffcb52');
            }
          }
          plot.append(c);return plot;
        }));
      }
      area.append(bed,action('Start a new bed',()=>{plants.fill(0);saved.set('pixel-bed',plants.join(''));draw()}));draw();
    }
  }
  panel.stopGame=()=>{stop();window.removeEventListener('arcadescore',refreshMenu)};
  menu();return panel;
}
