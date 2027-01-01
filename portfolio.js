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

const calendar = `<g stroke="#24212a" stroke-width="2.5" stroke-linejoin="round">
<rect x="48" y="16" width="60" height="54" rx="4" fill="#24212a"/>
<rect x="46" y="14" width="60" height="54" rx="4" fill="#fff9ed"/>
<path d="M46 30V18q0-4 4-4h52q4 0 4 4v12Z" fill="#729cfb"/>
<path d="M57 10h5v12h-5zm33 0h5v12h-5z" fill="#fff9ed"/>
<path stroke="#93aff6" stroke-width="6" stroke-dasharray="6 5" d="M55 39h41M55 49h41M55 59h30"/>
<circle cx="101" cy="58" r="15" fill="#ff6531"/><path d="m94 58 5 5 9-10" stroke="#fff" stroke-width="4" fill="none"/></g>`;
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
  ["Faculty Scheduler","faculty-availability-scheduler","Students can find open office hours and request appointments. The app calculates available slots from faculty schedules, leave and existing bookings.","React · FastAPI · PostgreSQL",calendar],
  ["Nocturne Herbarium","Flowers","Explore 17 kinds of flowers that bloom from mathematical models, then arrange them into a digital bouquet to share.","WebGL · Generative art",flowers,true],
  ["Kolam Writer","Kolam-Writer","Turn a name in one of five scripts into a kolam-inspired pattern. Trace the curves step by step or print a drawing guide.","TypeScript · Canvas · SVG",kolam,true]
];
document.querySelector(".grid").innerHTML = projects.map(([name,repo,summary,stack,art,demo])=>{
  const source = "https://github.com/Prajwal020/"+repo;
  const live = "https://prajwal020.github.io/"+repo+"/";
  return `<article><a href="${demo?live:source}" aria-label="Open ${name}" class="cover">
  <svg viewBox="0 0 156 84" aria-hidden="true" shape-rendering="crispEdges">
  <path fill="#27242d" d="M25 16h2v4h3v2h-3v4h-2v-4h-3v-2h3zM125 56h2v4h3v2h-3v4h-2v-4h-3v-2h3z"/>
  <path fill="white" d="M123 17h2v4h3v2h-3v4h-2v-4h-3v-2h3zM29 53h2v4h3v2h-3v4h-2v-4h-3v-2h3z"/>${art}</svg></a>
  <div class="info"><h3>${name}</h3><small>${stack}</small><p>${summary}</p>
  <div><a href="${source}"><svg><use href="#git"/></svg> Source</a> ${demo?`<a href="${live}">Live demo <svg><use href="#arrow"/></svg></a>`:""}</div></div></article>`;
}).join("");
const nav = [...document.querySelectorAll("nav a")];
function highlight() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const index = bottom ? 2 : document.querySelector("#projects").getBoundingClientRect().top < innerHeight*.35 ? 1 : 0;
  nav.forEach((a,i)=>a.classList.toggle("active",i===index));
}
window.addEventListener("scroll",highlight,{passive:true});
highlight();

