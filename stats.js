let yr=''
const MES=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
const inYear=d=>!yr||String(d||'').startsWith(yr)
function tally(pairs){const m=new Map();for(const[k,n]of pairs){if(!m.has(k))m.set(k,[]);m.get(k).push(n)}return m}
const ranked=m=>[...m].sort((a,b)=>b[1].length-a[1].length)
function bars(title,rows,unit=''){
 const max=Math.max(1,...rows.map(r=>r[1]))
 return `<h2>${title}</h2>`+(rows.some(r=>r[1])?rows.map(([l,v,names=[]])=>`<details class="bar"><summary><span>${esc(l)}</span><i style="width:${v/max*45}%"></i> ${v}${unit}</summary><small>${esc(names.join(', ')||'Sin datos')}</small></details>`).join(''):'<p><small>Sin datos todavía.</small></p>')
}
function events(w){
 const list=[]
 for(const c of w.chapters||[])if(c.seen)list.push({date:c.date,min:+c.duration||0,chapter:1})
 for(const v of w.views||[])list.push({date:v.date,min:+w.duration||0})
 // película o documental terminado sin visualizaciones registradas: cuenta una vez
 if(!w.views?.length&&!w.chapters?.length&&w.status==='Terminado'&&['Película','Documental'].includes(w.type))list.push({date:w.finishedAt,min:+w.duration||0})
 return list.filter(e=>inYear(e.date))
}
function statsView(){
 const years=[...new Set(works.flatMap(w=>[w.createdAt,w.finishedAt,...(w.views||[]).map(v=>v.date),...(w.chapters||[]).map(c=>c.date),...(w.emotions||[]).map(e=>e.date)]).filter(Boolean).map(d=>d.slice(0,4)))].sort().reverse()
 const done=works.filter(w=>w.status==='Terminado'&&inYear(w.finishedAt)),ev=works.flatMap(w=>events(w).map(e=>({...e,w})))
 const active=works.filter(w=>!yr||done.includes(w)||ev.some(e=>e.w===w)||(w.emotions||[]).some(e=>inYear(e.date)))
 const rated=active.filter(w=>w.rating!=null),emo=entries().filter(x=>inYear(x.e.date))
 const emotions=ranked(tally(emo.flatMap(x=>x.e.emotions.map(m=>[m,x.w.title]))))
 const genres=ranked(tally(active.flatMap(w=>String(w.genre||'').split(',').map(g=>g.trim()).filter(Boolean).map(g=>[g,w.title]))))
 const movies=new Set([...ev.filter(e=>e.w.type==='Película').map(e=>e.w),...done.filter(w=>w.type==='Película')]).size
 const pages=works.filter(w=>READ.includes(w.type)&&(!yr||done.includes(w))).reduce((s,w)=>s+(+(w.status==='Terminado'?w.pages||w.page:w.page)||0),0)
 const reading=yr?0:works.reduce((s,w)=>s+(+w.readMinutes||0),0)
 const count=s=>works.filter(w=>w.status===s).length
 const tiles=[['Películas vistas',movies],['Series terminadas',done.filter(w=>['Serie','Anime'].includes(w.type)).length],['Capítulos vistos o leídos',ev.filter(e=>e.chapter).length],['Libros y novelas leídos',done.filter(w=>['Libro','Novela'].includes(w.type)).length],['Páginas leídas',pages],['Horas',((ev.reduce((s,e)=>s+e.min,0)+reading)/60).toFixed(1)],['Pendientes (hoy)',count('Pendiente')],['En progreso (hoy)',count('En progreso')],['Promedio',rated.length?(rated.reduce((s,w)=>s+w.rating,0)/rated.length).toFixed(1):'—'],['Emoción frecuente',emotions[0]?.[0]||'—'],['Género favorito',genres[0]?.[0]||'—']]
 const y=yr||String(new Date().getFullYear())
 const month=(list,date)=>MES.map((m,i)=>{const f=list.filter(x=>String(date(x)||'').startsWith(y+'-'+String(i+1).padStart(2,'0')));return[m,f.length,f.map(x=>x.title||x.w.title),f]})
 const top=[...rated].sort((a,b)=>b.rating-a.rating).slice(0,6)
 return `<label>Periodo<select id="yr"><option value="">Todo el tiempo</option>${options(years,yr)}</select></label>${yr?`<h2>Mi año ${esc(yr)} en historias</h2>`:''}<div class="tiles">${tiles.map(([k,v])=>`<div class="entry"><small>${k}</small><br><b>${esc(v)}</b></div>`).join('')}</div>
 <h2>Mejor calificadas</h2><div class="grid">${top.map(card).join('')||'<p><small>Sin calificaciones todavía.</small></p>'}</div>`+
 bars(`Películas registradas en ${y}`,month(works.filter(w=>w.type==='Película'),w=>w.createdAt))+
 bars(`Libros registrados en ${y}`,month(works.filter(w=>['Libro','Novela'].includes(w.type)),w=>w.createdAt))+
 bars(`Horas vistas en ${y}`,month(ev,e=>e.date).map(([m,,n,f])=>[m,Math.round(f.reduce((s,e)=>s+e.min,0)/6)/10,[...new Set(n)]]),' h')+
 bars(`Obras terminadas en ${y}`,month(works.filter(w=>w.status==='Terminado'),w=>w.finishedAt))+
 bars('Emociones',emotions.map(([k,n])=>[k,n.length,n]))+
 bars('Calificaciones',Array.from({length:11},(_,i)=>{const f=rated.filter(w=>Math.round(w.rating)===i);return[String(i),f.length,f.map(w=>w.title)]}))+
 bars('Géneros favoritos',genres.slice(0,8).map(([k,n])=>[k,n.length,n]))+
 `<h2>Actividad reciente</h2><div class="grid">${[...works].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).slice(0,6).map(card).join('')}</div>`
}
document.addEventListener('change',e=>{if(e.target.id==='yr'){yr=e.target.value;render()}})
