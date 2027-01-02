let sub=''
const me=()=>JSON.parse(localStorage.me||'{}')
const setMe=o=>{try{localStorage.me=JSON.stringify({...me(),...o})}catch{alert('La imagen es demasiado grande.')}}
statsView=home
const back='<button type="button" data-p="">← Perfil</button>'
function watched(){
 return works.flatMap(w=>{
  const l=[]
  for(const c of w.chapters||[])if(c.seen)l.push({w,date:c.date,label:code(w,c)})
  for(const v of w.views||[])l.push({w,date:v.date,label:'Visualización'})
  if(!l.length&&w.status==='Terminado')l.push({w,date:w.finishedAt,label:'Terminado'})
  return l
 }).sort((a,b)=>String(b.date).localeCompare(String(a.date)))
}
const minutes=()=>{const old=yr;yr='';const m=works.reduce((s,w)=>s+events(w).reduce((a,e)=>a+e.min,0)+(+w.readMinutes||0),0);yr=old;return m}
const span=m=>{const h=Math.floor(m/60),d=Math.floor(h/24),mo=Math.floor(d/30);return `${mo?mo+'mes. ':''}${d?d%30+'d ':''}${h%24}h${d?'':' '+m%60+'m'}`}

bars=function(title,rows,unit=''){
 const box=h=>`<section class="chart"><h2>${title}</h2>${h}</section>`
 if(title==='Emociones'){
  const colors=['#ffd87b','#9cc4df','#f0a08c','#a9d3b0','#c3b2e6'],n=Object.keys(EMO).map(g=>rows.filter(r=>group(r[0])===g).reduce((s,r)=>s+r[1],0)),total=n.reduce((a,b)=>a+b,0)
  let at=0;const parts=n.map((v,i)=>`${colors[i]} ${at}% ${at+=total?v/total*100:0}%`)
  return box(`${total?`<div class="donut" style="background:conic-gradient(${parts})"></div>`:'<p>Tus emociones dibujarán este gráfico.</p>'}<p class="center">${Object.keys(EMO).map((g,i)=>`<span class="key" style="--c:${colors[i]}">${g} · ${n[i]}</span>`).join(' ')}</p>`)
 }
 const max=Math.max(1,...rows.map(r=>r[1]))
 return box(rows.length?`<div class="cols">${rows.map(([l,v,names=[]])=>`<button type="button" data-tip="${esc(`${l}: ${v}${unit}. ${names.join(', ')}`)}"><i style="height:${v/max*110}px"></i><small>${esc(String(l).slice(0,3))}</small></button>`).join('')}</div><small class="tip">Toca una barra para ver el detalle.</small>`:'<p>Sin datos todavía.</p>')
}

function statsScreen(){
 const period=yr||'Todo'
 const total=works.filter(w=>!yr||events(w).length||String(w.finishedAt).startsWith(yr)||(w.emotions||[]).some(e=>inYear(e.date))).length
 return `${back}<small>CADA HISTORIA CUENTA</small><h1>Mi año en historias ✦</h1><div class="hero center"><small>✨ ${esc(period)}</small><p>${total} historias. Un universo dentro de ti.</p></div>${allStats()}`
}
function historyScreen(){
 let last
 return `${back}<h1>Vistos</h1>`+(watched().slice(0,300).map(({w,date,label})=>{const head=date!==last?`<h2>${esc(date||'Sin fecha')}</h2>`:'';last=date;return head+`<div class="next"><button class="open" data-id="${esc(w.id)}">${pic(w)}<span><b>${esc(w.title)}</b><small>${esc(label)}</small></span></button></div>`}).join('')||'<p>Aquí aparecerá lo que marques como visto o leído.</p>')
}
const settings=()=>`${back}<h1>Ajustes</h1><small id="st">${statusText()}</small>
 <label>Nombre<input data-me="name" value="${esc(me().name)}"></label><label>Usuario<input data-me="user" value="${esc(me().user)}"></label>
 <label>Foto de perfil<input type="file" accept="image/*" data-img="avatar"></label><label>Foto de portada<input type="file" accept="image/*" data-img="banner"></label>
 <h2>Cuenta y sincronización</h2>${account()}<h2>Apariencia y datos</h2><div class="actions"><button type="button" id="theme">Cambiar tema</button><button type="button" id="export">Exportar copia</button><button type="button" id="csv">Exportar CSV</button></div><label>Importar copia<input type="file" id="import" accept=".json"></label>`
function profileHome(){
 const m=me(),img=s=>String(s).startsWith('data:image/')?s:'',year=new Date().getFullYear()-1
 return `<div class="banner" ${img(m.banner)?`style="background-image:url(${esc(m.banner)})"`:''}><button type="button" data-p="set" aria-label="Ajustes">⚙️</button></div>
 <div class="avatar">${img(m.avatar)?`<img src="${esc(m.avatar)}" alt="">`:'🙂'}</div><h1>${esc(m.name||'Tu nombre')}</h1><small>@${esc(m.user||'usuario')}</small>
 <button type="button" class="row" data-p="year">✨ Resumen de ${year} <span>›</span></button>
 <div class="two"><button type="button" data-p="stats"><small>TIEMPO DE VISIONADO</small><b>${span(minutes())}</b></button><button type="button" data-p="hist"><small>VISTOS</small><b>${watched().length}</b></button></div>`
}
const diarySub='No todas las historias se recuerdan igual. Algunas se sienten para siempre.'
diaryView=function(){
 const all=entries(),list=all.filter(x=>!fe||x.e.emotions.some(m=>group(m)===fe))
 const icons=['☀️','🌧️','🔥','🌿','✨']
 return `<h1>Mi diario emocional ✦</h1><p>${diarySub}</p><div class="moods">${Object.keys(EMO).map((g,i)=>`<button type="button" data-emo="${g}" aria-pressed="${fe===g}"><span>${icons[i]}</span><b>${g}</b><small>${all.filter(x=>x.e.emotions.some(m=>group(m)===g)).length} recuerdos</small></button>`).join('')}</div>
 <h2>Entre páginas y emociones</h2><div class="filters"><select id="fe" aria-label="Filtrar emoción"><option value="">Todas las emociones</option>${options(Object.keys(EMO),fe)}</select></div>`+
 (list.map(({w,e})=>`<article class="entry"><strong>${icon(e.main)} ${esc(w.title)}</strong><br><small>${esc(e.date)}${e.moment?' · '+esc(e.moment):''} · intensidad ${esc(e.intensity)}/5</small><p>${e.emotions.map(esc).join(', ')}</p><p>${esc([e.scene,e.comment].filter(Boolean).join(' · '))}</p><button type="button" data-entry="${esc(e.id)}" data-work="${esc(w.id)}">Editar</button></article>`).join('')||'<div class="empty">📖<h2>Hay emociones esperando su historia</h2><p>Elige una obra y registra lo que te hizo sentir.</p></div>')+
 (works.length?`<div class="filters"><select id="pick" class="primary"><option value="">Registrar un recuerdo…</option>${works.map(w=>`<option value="${esc(w.id)}">${esc(w.title)}</option>`).join('')}</select></div>`:'')
}
const baseRender=render
render=function(){
 baseRender()
 if(tab==='Diario')$('main').innerHTML=diaryView()
 if(tab!=='Perfil')return
 $('#fab').hidden=true
 $('main').innerHTML=sub==='set'?settings():sub==='stats'?statsScreen():sub==='hist'?historyScreen():profileHome()
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return
 if(b.dataset.tab){if(b.dataset.tab==='Perfil'){sub='';render()}return}
 if(b.dataset.p!==undefined){sub=b.dataset.p;if(sub==='year'){yr=String(new Date().getFullYear()-1);sub='stats'}else if(sub==='stats')yr='';render();scrollTo(0,0)}
 if(b.dataset.emo){fe=fe===b.dataset.emo?'':b.dataset.emo;render()}
 if(b.dataset.tip)b.closest('section').querySelector('.tip').textContent=b.dataset.tip
})
document.addEventListener('change',async e=>{const{me:key,img}=e.target.dataset
 if(key)setMe({[key]:e.target.value.trim()})
 if(img&&e.target.files[0]){const data=await toData(URL.createObjectURL(e.target.files[0]));if(data){setMe({[img]:data});alert('Foto guardada.')}}
})
