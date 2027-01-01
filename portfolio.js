const links = { resume: "https://drive.google.com/file/d/1o6sGWzmlqezuuSheb9cfJ6WhpS5IXndp/view?usp=sharing", leetcode: "https://leetcode.com/u/PujariPajju/" };
if (links.resume) {
  const button = document.querySelector("#resume");
  button.href = links.resume;
  button.firstChild.textContent = "Résumé ";
}
if (links.leetcode) {
  const link = document.querySelector("#leetcode");
  link.href = links.leetcode;
  link.hidden = false;
}

const garden = `<g stroke="#24212a" stroke-width="2.2" stroke-linejoin="round">
<path fill="#fff9ed" d="M50 20h48v16H88v-6h-8v29h7v8H61v-8h7V30h-8v6H50z"/>
<path fill="none" d="M52 71q30-2 32-24t24-30"/>
<path fill="#90bf68" d="M63 69Q47 70 45 53Q60 53 63 69ZM78 60Q92 47 106 54Q95 69 78 60ZM87 35Q72 24 79 9Q94 20 87 35ZM94 28Q105 24 115 34Q101 43 94 28Z"/>
<path fill="#ff8059" d="M104 11h8v5h5v8h-5v5h-8v-5h-5v-8h5Z"/>
<rect x="106" y="18" width="4" height="4" fill="#ffe15d" stroke="none"/></g>`;
const bloom = (x,y,size,color) => `<g transform="translate(${x} ${y}) scale(${size})" stroke="#24212a" stroke-width="2.2">
${Array.from({length:6},(_,i)=>`<ellipse cy="-13" rx="9" ry="11" transform="rotate(${60*i})" fill="${color}"/>`).join("")}
<circle r="8" fill="#ffbf32"/></g>`;
const flowers = `<path d="M78 76V30M78 76 46 44m32 32 30-39" stroke="#24212a" stroke-width="3"/>
<path d="M78 76Q58 76 55 59Q75 60 78 76Q80 55 101 57Q96 76 78 76" fill="#94bb65" stroke="#24212a" stroke-width="2"/>`+bloom(44,42,.63,"#fffcef")+bloom(110,36,.65,"#fffcef")+bloom(77,30,1,"#ff6732");
let kolam = "";
for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++){
  if(Math.abs(i)+Math.abs(j)>2) continue;
  kolam+=`<g transform="translate(${78+i*12} ${42+j*12})"><rect x="-8" y="-8" width="16" height="16" rx="4" transform="rotate(45)" fill="none" stroke="#563986" stroke-width="2"/><circle r="1.7" fill="#28213a"/></g>`;
}

const projects = [
  ["Type Garden","Garden","Grow vines and flowers around your words, then turn the lettering into a print, a looping poster or an animated letter.","Canvas · SVG · Typography",garden,"https://prajwal020.github.io/Garden/"],
  ["Nocturne Herbarium","Flowers","Explore 17 kinds of flowers that bloom from mathematical models, then arrange them into a digital bouquet to share.","WebGL · Generative art",flowers,"https://prajwal020.github.io/Flowers/"],
  ["Kolam Writer","Kolam-Writer","Turn a name in one of five scripts into a kolam-inspired pattern. Trace the curves step by step or print a drawing guide.","TypeScript · Canvas · SVG",kolam,"https://prajwal020.github.io/Kolam-Writer/"]
];
document.querySelector(".grid").innerHTML = projects.filter(project => project[5]).map(([name,repo,summary,stack,art,live])=>{
  const source = "https://github.com/Prajwal020/"+repo;
  return `<article><a href="${live}" aria-label="Open ${name}" class="cover">
  <svg viewBox="0 0 156 84" aria-hidden="true" shape-rendering="crispEdges">
  <path fill="#27242d" d="M25 16h2v4h3v2h-3v4h-2v-4h-3v-2h3zM125 56h2v4h3v2h-3v4h-2v-4h-3v-2h3z"/>
  <path fill="white" d="M123 17h2v4h3v2h-3v4h-2v-4h-3v-2h3zM29 53h2v4h3v2h-3v4h-2v-4h-3v-2h3z"/>${art}</svg></a>
  <div class="info"><h3>${name}</h3><small>${stack}</small><p>${summary}</p>
  <div><a href="${source}"><svg><use href="#git"/></svg> Source</a> <a href="${live}">Live demo <svg><use href="#arrow"/></svg></a></div></div></article>`;
}).join("");
const nav = [...document.querySelectorAll("nav a")];
const sections = nav.map(link => document.querySelector(link.hash));
function highlight() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const index = bottom ? nav.length - 1 : sections.reduce((current, section, i) =>
    section.getBoundingClientRect().top <= innerHeight * .4 ? i : current, 0);
  nav.forEach((a,i)=>a.classList.toggle("active",i===index));
}
window.addEventListener("scroll",highlight,{passive:true});
window.addEventListener("resize",highlight);
highlight();
