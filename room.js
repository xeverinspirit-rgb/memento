const PASTEL=['#ecc2ca','#cdb9e6','#b9d9cc','#f2de94','#f1c9ae','#b9cde8'],tones=new Map()
let room='screen'
const cardsGrid=grid
const safe=w=>String(w.cover).startsWith('data:image/')?w.cover:''
const ink=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return r*.299+g*.587+b*.114>145?'#33283a':'#fff'}
const base=w=>PASTEL[[...w.id].reduce((s,c)=>s+c.charCodeAt(0),0)%PASTEL.length]
// color del lomo: el tono que más pesa en la portada, dando prioridad a los colores vivos
function tone(src){
 return new Promise(ok=>{const img=new Image();img.onerror=()=>ok();img.onload=()=>{
  const c=document.createElement('canvas');c.width=24;c.height=36;const x=c.getContext('2d');x.drawImage(img,0,0,24,36)
  const d=x.getImageData(0,0,24,36).data,m=new Map()
  for(let i=0;i<d.length;i+=4){const p=[d[i],d[i+1],d[i+2]],k=p.map(v=>v>>6).join(),b=m.get(k)||[0,0,0,0,0];p.forEach((v,j)=>b[j]+=v);b[3]++;b[4]+=1+(Math.max(...p)-Math.min(...p))/64;m.set(k,b)}
  const b=[...m.values()].sort((a,z)=>z[4]-a[4])[0]
  ok('#'+b.slice(0,3).map(v=>Math.round(v/b[3]).toString(16).padStart(2,'0')).join(''))
 };img.src=src})
}
const spine=(w,i)=>{const c=tones.get(w.cover)||base(w);return `<button class="spine" data-id="${esc(w.id)}" title="${esc(w.title)}" style="--c:${c};color:${ink(c)};height:${118+(i*7+w.title.length*3)%26}px"><span>${esc(w.title)}</span></button>`}
async function paintSpines(list){
 for(const w of list){if(!safe(w))continue
  if(!tones.has(w.cover)){const t=await tone(w.cover);if(!t)continue;tones.set(w.cover,t)}
  const c=tones.get(w.cover);document.querySelectorAll('.spine').forEach(s=>{if(s.dataset.id===w.id){s.style.setProperty('--c',c);s.style.color=ink(c)}})}
}
const front=(w,cls)=>`<button class="${cls}" data-id="${esc(w.id)}">${safe(w)?`<img src="${safe(w)}" alt="">`:''}<b>${esc(w.title)}</b><small>${esc(w.status)}${progress(w)?` · ${Math.round(progress(w))}%`:''}</small></button>`
function scene(list,read){
 let now=list.filter(w=>w.status==='En progreso').sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))
 const playing=now.length>0
 if(!playing)now=[...list].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).slice(0,1)
 const stage=read
  ?`<p class="tag">${playing?'Estoy leyendo':'En la mesita'}</p><div class="table">${now.length?`<div class="slides">${now.map(w=>front(w,'slide book')).join('')}</div>`:'<p>La mesita está libre.</p>'}</div>`
  :`<p class="tag">${playing?'Estoy viendo':'En pantalla'}</p><div class="tv"><div class="slides">${now.map(w=>front(w,'slide')).join('')||'<p>Sin señal: agrega tu primera historia.</p>'}</div></div><div class="console"></div>`
 const shelves=STATES.map(s=>{const l=list.filter(w=>w.status===s);return `<section><small>${s} (${l.length})</small><div class="shelf">${l.map(spine).join('')||'<i class="vase"></i><i class="vase two"></i>'}</div></section>`}).join('')
 return `<div class="room">${stage}<div class="case">${shelves}</div></div>`
}
grid=function(){
 cardsGrid()
 const el=$('#list'),ids=[...el.querySelectorAll('[data-id]')].map(b=>b.dataset.id)
 if(ft)room=READ.includes(ft)?'read':'screen'
 const flat=localStorage.view==='grid',list=ids.map(id=>works.find(w=>w.id===id)).filter(w=>flat||READ.includes(w.type)===(room==='read'))
 const tab=(k,t,on)=>`<button data-room="${k}" aria-pressed="${on}">${t}</button>`
 const bar=`<div class="rooms">${tab('screen','📺 Pantalla',!flat&&room==='screen')}${tab('read','📚 Lectura',!flat&&room==='read')}${tab('grid','Portadas',flat)}</div>`
 el.className=flat?'grid':''
 el.innerHTML=bar+(flat?el.innerHTML:scene(list,room==='read'))
 if(!flat)paintSpines(list)
}
document.addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.room;if(!k)return
 localStorage.view=k==='grid'?'grid':'room';if(k!=='grid'){room=k;ft=''}render()
})
setInterval(()=>{const s=$('.slides');if(!s||document.hidden||s.children.length<2||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 s.scrollTo({left:s.scrollLeft+s.clientWidth*1.5>s.scrollWidth?0:s.scrollLeft+s.clientWidth,behavior:'smooth'})},5000)
