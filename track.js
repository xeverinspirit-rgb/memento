const READ=['Libro','Manga','Novela','Cómic'],opened=new Set()
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const val=(n,l,v,t='number',x='min="0"')=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${x}></label>`
const RATE='min="0" max="10" step="0.5"'
const btn=(a,t,v='')=>`<button type="button" data-a="${a}" data-v="${esc(v)}">${t}</button>`
let trackId
async function put(change){
 const w=works.find(x=>x.id===trackId),y=scrollY
 try{await save({...w,...change,updatedAt:new Date().toISOString()});await load();track(trackId);scrollTo(0,y)}catch{alert('No se pudo guardar.')}
}
function track(id){
 trackId=id
 const w=works.find(x=>x.id===id),read=READ.includes(w.type),movie=['Película','Documental'].includes(w.type),group=read?'Volumen':'Temporada'
 const ch=w.chapters||[],seen=ch.filter(c=>c.seen),mins=seen.reduce((s,c)=>s+(+c.duration||0),0)+(w.views||[]).length*(+w.duration||0)
 let h=`<h1>${esc(w.title)}</h1>`
 if(read){const pct=+w.pages?Math.min(100,Math.round((+w.page||0)/w.pages*100)):0
  h+=`<p>Progreso: ${pct}% <progress max="100" value="${pct}"></progress></p>${val('pages','Número de páginas',w.pages)}${val('page','Página actual',w.page)}${val('readMinutes','Minutos de lectura (opcional)',w.readMinutes)}${val('startedAt','Fecha de inicio',w.startedAt,'date','')}${val('finishedAt','Fecha de finalización',w.finishedAt,'date','')}<label>Citas favoritas y notas<textarea name="quotes">${esc(w.quotes)}</textarea></label>${btn('reading','Guardar avance')}`}
 else h+=`<p>Tiempo acumulado: ${Math.floor(mins/60)} h ${mins%60} min</p>`
 if(movie)h+=`${val('duration','Duración (minutos)',w.duration)}${btn('duration','Guardar duración')}<h2>Visto ${(w.views||[]).length} veces</h2>${val('vdate','Fecha',today(),'date','')}${val('vrating','Calificación de esta vez','','number',RATE)}${val('vnotes','Comentario','','text','')}${btn('view','Registrar visualización')}${(w.views||[]).map(v=>`<p>${esc(v.date)}${v.rating!==''?` · ${esc(v.rating)}/10`:''} ${esc(v.notes)} ${btn('unview','Quitar',v.id)}</p>`).join('')}`
 if(w.type!=='Película'){
  h+=`<h2>${group==='Volumen'?'Volúmenes':'Temporadas'} y capítulos</h2>${val('snum',group+' número','','number','min="1"')}${val('scount','Cantidad de capítulos','','number','min="1" max="2000"')}${read?'':val('sdur','Minutos por capítulo','')}${btn('add','Agregar')}`
  for(const s of [...new Set(ch.map(c=>c.season))].sort((a,b)=>a-b)){
   const list=ch.filter(c=>c.season===s).sort((a,b)=>a.num-b.num)
   h+=`<details data-s="${s}" ${opened.has(id+s)?'open':''}><summary>${group} ${s}: ${list.filter(c=>c.seen).length}/${list.length}</summary><label>Calificación (0 a 10)<input type="number" ${RATE} data-rate="${s}" value="${esc(w.seasonRatings?.[s])}"></label>${btn('all','Marcar todo',s)} ${btn('drop','Eliminar',s)}${list.map(c=>`<p><label class="chip"><input type="checkbox" data-seen="${c.id}" ${c.seen?'checked':''}> ${c.num}. ${esc(c.title||'Capítulo')}${c.rating?` · ${esc(c.rating)}/10`:''}</label> ${btn('chapter','Detalles',c.id)}</p>`).join('')}</details>`}}
 $('#fab').hidden=true
 $('main').innerHTML=`<form onsubmit="return false">${h}${btn('back','Volver')}</form>`
 $('main').querySelectorAll('details').forEach(d=>d.ontoggle=()=>d.open?opened.add(id+ +d.dataset.s):opened.delete(id+ +d.dataset.s))
}
function chapter(cid){
 const w=works.find(x=>x.id===trackId),c=w.chapters.find(x=>x.id===cid)
 $('main').innerHTML=`<h1>Capítulo ${c.num}</h1><form onsubmit="return false">${val('title','Título',c.title,'text','')}${val('duration','Duración (minutos)',c.duration)}${val('date','Fecha en que lo vi o leí',c.date,'date','')}${val('rating','Calificación (0 a 10)',c.rating,'number',RATE)}<label class="chip"><input type="checkbox" name="seen" ${c.seen?'checked':''}> Visto o leído</label><label>Notas<textarea name="notes">${esc(c.notes)}</textarea></label>${btn('savech','Guardar',cid)}${btn('emo','Guardar y registrar emoción',cid)}${btn('open','Volver')}</form>`
 scrollTo(0,0)
}
const okRate=r=>r===''||(r>=0&&r<=10)
const mark=(c,seen)=>({...c,seen,date:seen?c.date||today():''})
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return
 if(b.dataset.track)return track(b.dataset.track)
 const{a,v}=b.dataset;if(!a)return
 const w=works.find(x=>x.id===trackId),f=Object.fromEntries(new FormData(b.form)),ch=w.chapters||[]
 if(a==='back'){render()}
 else if(a==='open')track(trackId)
 else if(a==='reading')put({pages:f.pages,page:f.page,readMinutes:f.readMinutes,startedAt:f.startedAt,finishedAt:f.finishedAt,quotes:f.quotes})
 else if(a==='duration')put({duration:f.duration})
 else if(a==='view'){if(!okRate(f.vrating))return alert('Usa de 0 a 10.');put({duration:f.duration,views:[...(w.views||[]),{id:crypto.randomUUID(),date:f.vdate,rating:f.vrating,notes:f.vnotes}]})}
 else if(a==='unview'){if(confirm('¿Quitar este registro?'))put({views:w.views.filter(x=>x.id!==v)})}
 else if(a==='add'){const s=+f.snum,n=+f.scount;if(!(s>0&&n>0&&n<=2000))return alert('Escribe el número y la cantidad de capítulos.')
  const have=new Set(ch.filter(c=>c.season===s).map(c=>c.num)),add=[]
  for(let i=1;i<=n;i++)if(!have.has(i))add.push({id:crypto.randomUUID(),season:s,num:i,title:'',duration:f.sdur||'',seen:false,date:'',rating:'',notes:''})
  opened.add(trackId+s);put({chapters:[...ch,...add]})}
 else if(a==='all')put({chapters:ch.map(c=>c.season===+v?mark(c,true):c)})
 else if(a==='drop'){if(confirm('¿Eliminar con todos sus capítulos?'))put({chapters:ch.filter(c=>c.season!==+v)})}
 else if(a==='chapter')chapter(v)
 else if(a==='savech'||a==='emo'){if(!okRate(f.rating))return alert('Usa de 0 a 10.')
  const c=ch.find(x=>x.id===v),next={...c,...f,seen:'seen' in f};await put({chapters:ch.map(x=>x.id===v?next:x)})
  if(a==='emo')feel(trackId,null,`${READ.includes(w.type)?'Vol.':'T'}${c.season}, capítulo ${c.num}`)}
})
document.addEventListener('change',e=>{const{seen,rate}=e.target.dataset,w=works.find(x=>x.id===trackId)
 if(seen)put({chapters:w.chapters.map(c=>c.id===seen?mark(c,e.target.checked):c)})
 if(rate){if(okRate(e.target.value))put({seasonRatings:{...w.seasonRatings,[rate]:e.target.value}});else alert('Usa de 0 a 10.')}
})
