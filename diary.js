const EMO={'Alegría':['😊',['Feliz','Emocionado','Divertido','Esperanzado']],'Tristeza':['😢',['Melancólico','Triste','Nostálgico','Conmovido']],'Enojo':['😠',['Frustrado','Molesto','Indignado']],'Desagrado':['🤢',['Incómodo','Decepcionado','Rechazo']],'Sorpresa':['😮',['Impactado','Sorprendido','Confundido']]}
const group=x=>Object.keys(EMO).find(g=>EMO[g][1].includes(x))
const icon=x=>EMO[group(x)]?.[0]||''
let fe=''
const entries=()=>works.flatMap(w=>(w.emotions||[]).map(e=>({w,e}))).sort((a,b)=>String(b.e.date).localeCompare(String(a.e.date)))
function diaryView(){
 if(!works.length)return '<p>Primero registra una obra y después anota cómo te hizo sentir.</p>'
 const all=entries(),list=all.filter(x=>!fe||x.e.emotions.some(m=>group(m)===fe))
 const totals=Object.keys(EMO).map(g=>`${EMO[g][0]} ${g}: ${all.filter(x=>x.e.emotions.some(m=>group(m)===g)).length}`).join(' · ')
 return `<div class="filters"><select id="pick"><option value="">+ Nueva emoción: elige una obra</option>${[...works].sort((a,b)=>a.title.localeCompare(b.title)).map(w=>`<option value="${esc(w.id)}">${esc(w.title)}</option>`).join('')}</select><select id="fe"><option value="">Todas las emociones</option>${options(Object.keys(EMO),fe)}</select></div><p><small>${totals}</small></p>`+
 (list.map(({w,e})=>`<article class="entry"><strong>${icon(e.main)} ${esc(w.title)}</strong><br><small>${esc(e.date)}${e.moment?' · '+esc(e.moment):''} · ${esc(e.main)}, intensidad ${esc(e.intensity)}/5</small><p>${e.emotions.map(m=>icon(m)+' '+esc(m)).join(', ')}</p>${e.scene?`<p><b>Escena:</b> ${esc(e.scene)}</p>`:''}${e.comment?`<p>${esc(e.comment)}</p>`:''}<button data-entry="${esc(e.id)}" data-work="${esc(w.id)}">Editar</button></article>`).join('')||'<p>Todavía no hay registros aquí.</p>')
}
function feel(workId,entryId,moment=''){
 const w=works.find(x=>x.id===workId),old=(w.emotions||[]).find(x=>x.id===entryId)
 const d=new Date(),today=new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
 const e=old||{id:crypto.randomUUID(),date:today,emotions:[],main:'',intensity:3,moment,scene:'',comment:''}
 $('#fab').hidden=true
 $('main').innerHTML=`<h1>¿Cómo te hizo sentir?</h1><p>${esc(w.title)}</p><form id="feel">${Object.entries(EMO).map(([g,[i,l]])=>`<fieldset><legend>${i} ${g}</legend>${l.map(m=>`<label class="chip"><input type="checkbox" name="m" value="${m}" ${e.emotions.includes(m)?'checked':''}> ${m}</label>`).join('')}</fieldset>`).join('')}
 <label>Emoción predominante<select name="main"><option value="">La primera marcada</option>${options(Object.values(EMO).flatMap(x=>x[1]),e.main)}</select></label>
 <label>Intensidad (1 a 5)<select name="intensity">${[1,2,3,4,5].map(n=>`<option ${n==e.intensity?'selected':''}>${n}</option>`).join('')}</select></label>
 <label>Capítulo o momento<input name="moment" value="${esc(e.moment)}" placeholder="Ej. T1, capítulo 3"></label>
 <label>Escena que provocó la emoción<textarea name="scene">${esc(e.scene)}</textarea></label>
 <label>Comentario<textarea name="comment">${esc(e.comment)}</textarea></label>
 <label>Fecha<input type="date" name="date" value="${esc(e.date)}" required></label>
 <button class="primary">Guardar</button><button type="button" id="back">Cancelar</button>${old?'<button type="button" id="delfeel">Eliminar registro</button>':''}</form>`
 scrollTo(0,0)
 const store=async change=>{const cur=works.find(x=>x.id===workId)||w,rest=(cur.emotions||[]).filter(x=>x.id!==e.id)
  try{await save({...cur,emotions:change?[...rest,change]:rest,updatedAt:new Date().toISOString()});tab='Diario';await load()}catch{alert('No se pudo guardar.')}}
 $('#back').onclick=()=>{tab='Diario';render()}
 if(old)$('#delfeel').onclick=()=>{if(confirm('¿Eliminar este registro?'))store()}
 $('#feel').onsubmit=ev=>{ev.preventDefault()
  const f=new FormData(ev.target),emotions=f.getAll('m'),main=f.get('main')||emotions[0]
  if(!main)return alert('Elige al menos una emoción.')
  if(!emotions.includes(main))emotions.push(main)
  store({...Object.fromEntries(f),m:undefined,id:e.id,emotions,main})}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return
 if(b.dataset.entry)feel(b.dataset.work,b.dataset.entry)
 if(b.dataset.feel)feel(b.dataset.feel)
})
document.addEventListener('change',e=>{const{id,value}=e.target
 if(id==='pick'&&value)feel(value)
 if(id==='fe'){fe=value;render()}
})
