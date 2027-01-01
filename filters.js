const F={year:'',genre:'',min:'',emo:'',from:'',to:''}
const genresOf=w=>String(w.genre||'').split(',').map(g=>g.trim()).filter(Boolean)
function progress(w){
 if(w.status==='Terminado')return 100
 if(+w.pages)return Math.min(100,(+w.page||0)/w.pages*100)
 const c=w.chapters||[];return c.length?c.filter(x=>x.seen).length/c.length*100:0
}
function extra(w){
 const day=new Date(w.createdAt).toLocaleDateString('en-CA')
 return(!F.year||String(w.year)===F.year)&&(!F.genre||genresOf(w).includes(F.genre))&&(!F.min||(w.rating!=null&&w.rating>=+F.min))&&(!F.emo||(w.emotions||[]).some(e=>e.emotions.some(m=>group(m)===F.emo)))&&(!F.from||day>=F.from)&&(!F.to||day<=F.to)
}
function filtersHTML(){
 const uniq=l=>[...new Set(l.filter(Boolean).map(String))].sort()
 const sel=(k,label,list)=>`<label>${label}<select data-f="${k}"><option value="">Todos</option>${list.map(x=>`<option value="${esc(x)}" ${x===F[k]?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`
 const date=(k,label)=>`<label>${label}<input type="date" data-f="${k}" value="${F[k]}"></label>`
 return `<details ${Object.values(F).some(Boolean)?'open':''}><summary>Más filtros</summary><div class="filters">${sel('year','Año de estreno',uniq(works.map(w=>w.year)))}${sel('genre','Género',uniq(works.flatMap(genresOf)))}${sel('min','Calificación mínima',['1','2','3','4','5','6','7','8','9','10'])}${sel('emo','Emoción',Object.keys(EMO))}${date('from','Registrada desde')}${date('to','Registrada hasta')}<button id="clearf">Quitar estos filtros</button></div></details>`
}
async function exportCSV(){
 const cols={title:'Título',originalTitle:'Título original',type:'Tipo',year:'Año',genre:'Género',creator:'Creador',country:'País',status:'Estado',startedAt:'Inicio',finishedAt:'Fin',rating:'Calificación',favorite:'Favorito',tags:'Etiquetas',synopsis:'Sinopsis',comments:'Comentarios',createdAt:'Registrada'}
 // el apóstrofo evita que una hoja de cálculo ejecute el texto como fórmula
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
 const row=w=>[...Object.keys(cols).map(k=>k==='favorite'?(w[k]?'Sí':'No'):w[k]),(w.emotions||[]).map(e=>`${e.date}: ${e.emotions.join('/')} (${e.intensity}/5)`).join('; ')]
 const csv=[[...Object.values(cols),'Emociones'],...works.map(row)].map(r=>r.map(cell).join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='memento.csv';a.click()
}
document.addEventListener('change',e=>{const k=e.target.dataset.f;if(k){F[k]=e.target.value;grid()}})
document.addEventListener('click',e=>{
 if(e.target.id==='csv')exportCSV()
 if(e.target.id==='clearf'){for(const k in F)F[k]='';render()}
})
