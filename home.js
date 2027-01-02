EMO['Sorpresa'][1].push('Asustado');EMO['Desagrado'][1].push('Aburrido');EMO['Enojo'][1].push('Tenso')
const FACE={Feliz:'😊',Emocionado:'🤩',Divertido:'😆',Esperanzado:'🌟','Melancólico':'🌧️',Triste:'😢','Nostálgico':'🥲',Conmovido:'🥺',Frustrado:'😤',Molesto:'😠',Indignado:'😡','Incómodo':'😬',Decepcionado:'😞',Rechazo:'🤢',Impactado:'😵',Sorprendido:'😮',Confundido:'🙃',Asustado:'😱',Aburrido:'😴',Tenso:'😰'}
const ordered=w=>[...(w.chapters||[])].sort((a,b)=>a.season-b.season||a.num-b.num)
const code=(w,c)=>`${READ.includes(w.type)?'V':'T'}${String(c.season).padStart(2,'0')} C${String(c.num).padStart(2,'0')}`
const pic=w=>safe(w)?`<img src="${safe(w)}" alt="">`:'<img alt="">'
const go=(h,t,v='',cls='')=>`<button type="button" class="${cls}" data-h="${h}" data-v="${esc(v)}">${t}</button>`
const screen=h=>{$('#fab').hidden=true;$('main').innerHTML=`<form onsubmit="return false" class="ficha">${h}</form>`}
let cur
async function upd(change){
 const w=works.find(x=>x.id===cur)
 if(change.chapters?.length){const n=change.chapters.filter(c=>c.seen).length
  if(n===change.chapters.length){change.status='Terminado';change.finishedAt=w.finishedAt||today()}
  else if(n&&['Pendiente','Terminado'].includes(w.status)){change.status='En progreso';change.finishedAt=''}
  if(n)change.startedAt=w.startedAt||today()}
 try{await save({...w,...change,updatedAt:new Date().toISOString()});await load()}catch{alert('No se pudo guardar.')}
}
const toggle=(w,cid,seen)=>w.chapters.map(c=>c.id===cid?mark(c,seen):c)

function home(){
 const movies=works.filter(w=>w.type==='Película'&&(w.status==='Terminado'||w.views?.length)).length
 const mins=works.reduce((s,w)=>s+(w.chapters||[]).reduce((a,c)=>a+(c.seen?+c.duration||0:0),0)+(w.views?.length||(w.status==='Terminado'&&w.type==='Película'?1:0))*(+w.duration||0),0)
 const tiles=[['🎞️',movies,'Películas vistas'],['📺',works.filter(w=>['Serie','Anime'].includes(w.type)&&w.status==='Terminado').length,'Series terminadas'],['📖',works.filter(w=>READ.includes(w.type)&&w.status==='Terminado').length,'Libros leídos'],['🕒',(mins/60).toFixed(1),'Horas de historias']]
 const next=works.filter(w=>w.status==='En progreso').sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).map(w=>{
  const l=ordered(w),c=l.find(x=>!x.seen),seen=l.filter(x=>x.seen).length
  const info=c?`${code(w,c)} · ${seen}/${l.length}`:+w.pages?`Página ${esc(w.page||0)} de ${esc(w.pages)}`:'Toca para ver detalles'
  return `<div class="next"><button class="open" data-id="${esc(w.id)}">${pic(w)}<span><b>${esc(w.title)}</b><small>${info}</small><small>${esc(c?.title)}</small></span></button>${c?`<button class="ok" data-h="quick" data-v="${esc(w.id+'|'+c.id)}" aria-label="Marcar como visto">✓</button>`:''}</div>`}).join('')
 return `<small>${new Date().toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'})}</small><h2 class="lead">Tu vida, entre historias ✦</h2>
 <div class="hero"><small>✨ CADA HISTORIA DEJA UNA HUELLA</small><p>No solo recuerdes la historia.<br><em>Recuerda cómo te hizo sentir.</em></p>${go('search','Encuentra tu próxima historia →')}</div>
 <div class="tiles">${tiles.map(([i,n,t])=>`<div class="entry"><span>${i}</span> <b>${n}</b><br><small>${t}</small></div>`).join('')}</div>
 <h2>Continúa tu historia</h2>${next||'<p>Pon una obra “En progreso” y aparecerá aquí.</p>'}`
}
const allStats=statsView
statsView=()=>home()+`<details ${yr?'open':''}><summary>Estadísticas completas</summary>${allStats()}</details>`

function ficha(id){
 cur=id
 const w=works.find(x=>x.id===id),read=READ.includes(w.type),l=ordered(w),serial=!['Película'].includes(w.type)
 const saga=w.saga?works.filter(x=>x.saga?.trim().toLowerCase()===w.saga.trim().toLowerCase()).sort((a,b)=>(+a.sagaNum||0)-(+b.sagaNum||0)):[]
 const seasons=[...new Set(l.map(c=>c.season))].map(s=>{const e=l.filter(c=>c.season===s),n=e.filter(c=>c.seen).length
  return `<details data-se="${s}" ${opened.has(id+s)?'open':''}><summary>${read?'Volumen':'Temporada'} ${s} <span>${n}/${e.length}</span><progress max="${e.length}" value="${n}"></progress></summary>${go('season','✓ Marcar todo',s)}${e.map(c=>`<div class="ep">${go('ch',`${c.num}. ${esc(c.title||'Capítulo')}`,c.id,'open')}${go('tick','✓',c.id,c.seen?'ok on':'ok')}</div>`).join('')}</details>`}).join('')
 screen(`${go('back','← Volver')}<div class="top">${pic(w)}<h1>${esc(w.title)}</h1></div>
 <div class="actions">${go('fav',w.favorite?'♥ Favorito':'♡ Favorito')}<select id="st2" aria-label="Estado">${options(STATES,w.status)}</select></div>
 <small>${esc([w.type,w.year,w.creator,w.country].filter(Boolean).join(' · '))}</small><p>${esc(w.synopsis)}</p><small>${esc(w.genre)}</small>
 ${saga.length?`<h2>Saga: ${esc(w.saga)}</h2>${saga.map(x=>`<div class="next"><button class="open" ${x.id===id?'disabled':`data-id="${esc(x.id)}"`}>${pic(x)}<span><b>${esc(x.sagaNum?x.sagaNum+'. ':'')}${esc(x.title)}</b><small>${esc(x.status)}</small></span></button></div>`).join('')}`:''}
 ${l.length?`<p><b>✓ ${l.filter(c=>c.seen).length}/${l.length} ${read?'leídos':'vistos'}</b></p>${seasons}`:''}
 <div class="actions">${['Serie','Anime','Documental'].includes(w.type)?go('fetch','Traer temporadas y capítulos'):''}<button type="button" data-track="${esc(id)}">${serial?'Agregar o calificar capítulos':'Registrar visualización'}</button><button type="button" data-feel="${esc(id)}">Registrar emoción</button>${go('edit','Editar datos')}</div>`)
 $('main').querySelectorAll('[data-se]').forEach(d=>d.ontoggle=()=>d.open?opened.add(id+ +d.dataset.se):opened.delete(id+ +d.dataset.se))
}
function episode(cid){
 const w=works.find(x=>x.id===cur),l=ordered(w),i=l.findIndex(c=>c.id===cid),c=l[i],feel=(w.emotions||[]).find(e=>e.id===cid)?.emotions||[]
 const still=String(c.img).startsWith('https://static.tvmaze.com/')&&navigator.onLine?c.img:safe(w)
 screen(`${go('ficha','← '+esc(w.title))}${still?`<img class="still" src="${esc(still)}" alt="">`:''}
 <div class="pager">${i?go('ch','‹',l[i-1].id):'<span></span>'}<h1>${code(w,c)}</h1>${l[i+1]?go('ch','›',l[i+1].id):'<span></span>'}</div><p class="center">${esc(c.title)}</p>
 ${go('seen',c.seen?`✓ Visto · ${esc(c.date)}`:'Marcar como visto',cid,c.seen?'wide seen':'wide')}
 <h2>Valora este capítulo</h2><div class="cells five">${['Malo','Regular','Bueno','Genial','Increíble'].map((t,n)=>go('rate',`★<small>${t}</small>`,cid+'|'+(n+1)*2,+c.rating>=(n+1)*2?'sel':'')).join('')}</div>
 <h2>¿Cómo te sentiste?</h2><div class="cells">${Object.entries(FACE).map(([m,f])=>go('mood',`${f}<small>${m}</small>`,cid+'|'+m,feel.includes(m)?'sel':'')).join('')}</div>
 <h2>¿Quién fue tu personaje favorito?</h2><input name="hero" value="${esc(c.hero)}"><label>Notas<textarea name="notes">${esc(c.notes)}</textarea></label>${go('note','Guardar personaje y notas',cid,'primary')}`)
}
async function fetchEpisodes(){
 const w=works.find(x=>x.id===cur)
 try{const s=await getJSON(`https://api.tvmaze.com/singlesearch/shows?embed=episodes&q=${encodeURIComponent(w.originalTitle&&/^[\x20-\x7e]+$/.test(w.originalTitle)?w.originalTitle:w.title)}`)
  if(!confirm(`¿Es esta? ${s.name} (${s.premiered?.slice(0,4)||'sin año'})`))return
  const chapters=[...(w.chapters||[])]
  for(const e of s._embedded.episodes){if(!e.number||!e.airdate||e.airdate>today())continue
   const k=chapters.findIndex(c=>c.season===e.season&&c.num===e.number),old=chapters[k]
   const data={title:old?.title||e.name,duration:old?.duration||e.runtime||'',img:e.image?.medium||''}
   if(old)chapters[k]={...old,...data};else chapters.push({id:crypto.randomUUID(),season:e.season,num:e.number,seen:false,date:'',rating:'',notes:'',...data})}
  await upd({chapters});ficha(cur)
 }catch{alert('No encontré los capítulos. Revisa tu conexión o agrégalos a mano.')}
}
const editor=edit
edit=w=>{if(w)return ficha(w.id);editor()}
function editData(){
 const w=works.find(x=>x.id===cur);editor(w)
 $('#cancel').insertAdjacentHTML('beforebegin',`${val('saga','Saga (mismo nombre en cada libro)',w.saga,'text','')}${val('sagaNum','Número en la saga',w.sagaNum)}`)
 $('form .primary').before($('[name=saga]').parentNode,$('[name=sagaNum]').parentNode)
}
document.addEventListener('click',async e=>{const b=e.target.closest('button');const h=b?.dataset.h;if(!h)return
 const v=b.dataset.v,[a,z]=v.split('|')
 if(h==='search'){tab='Buscar';return render()}
 if(h==='back')return render()
 if(h==='quick'){cur=a;return upd({chapters:toggle(works.find(x=>x.id===a),z,true)})}
 const w=works.find(x=>x.id===cur)
 if(h==='ficha')ficha(cur)
 else if(h==='edit')editData()
 else if(h==='fetch')fetchEpisodes()
 else if(h==='ch')episode(v)
 else if(h==='fav'){await upd({favorite:!w.favorite});ficha(cur)}
 else if(h==='season'){await upd({chapters:w.chapters.map(c=>c.season===+v?mark(c,true):c)});ficha(cur)}
 else if(h==='tick'){const y=scrollY;await upd({chapters:toggle(w,v,!w.chapters.find(c=>c.id===v).seen)});ficha(cur);scrollTo(0,y)}
 else{const y=scrollY,f=Object.fromEntries(new FormData(b.form)),c=w.chapters.find(x=>x.id===a)
  const set=o=>w.chapters.map(x=>x.id===a?{...x,hero:f.hero,notes:f.notes,...o}:x)
  if(h==='seen')await upd({chapters:set(mark(c,!c.seen))})
  if(h==='rate')await upd({chapters:set({rating:z})})
  if(h==='note')await upd({chapters:set({})})
  if(h==='mood'){const old=(w.emotions||[]).find(x=>x.id===a),list=old?.emotions||[],emotions=list.includes(z)?list.filter(m=>m!==z):[...list,z]
   const rest=(w.emotions||[]).filter(x=>x.id!==a)
   await upd({chapters:set({}),emotions:emotions.length?[...rest,{intensity:3,scene:'',comment:'',date:today(),...old,id:a,moment:code(w,c),emotions,main:emotions.includes(old?.main)?old.main:emotions[0]}]:rest})}
  episode(a);scrollTo(0,y)}
})
document.addEventListener('change',async e=>{if(e.target.id==='st2'){await upd({status:e.target.value});ficha(cur)}})
