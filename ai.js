let aq='',picks=[],amsg='',busy=false
const SRC={'Película':'movie','Documental':'movie','Serie':'tv','Anime':'ANIME','Manga':'MANGA','Libro':'books','Novela':'books','Cómic':'books'}
const aiHTML=()=>`<p>${esc(amsg)}</p>`+picks.map((p,i)=>`<article class="entry"><strong>${esc(p.titulo)}</strong> <small>${esc([p.tipo,p.anio].filter(Boolean).join(' · '))}</small><p>${esc(p.motivo)}</p><button type="button" data-check="${i}">Comprobar en el catálogo</button></article>`).join('')
const aiView=()=>`<details ${aq||picks.length?'open':''}><summary>✨ Recomendaciones con IA</summary><form onsubmit="return false" class="filters"><textarea id="aq" placeholder="Ej. Busca una película que me haga llorar">${esc(aq)}</textarea><label class="chip"><input type="checkbox" id="consent" ${localStorage.consent?'checked':''}> Usar mis títulos, géneros, estados, calificaciones y emociones</label><button type="button" id="ask">Pedir recomendaciones</button><small>Se envía a Google (Gemini gratis), que puede usarlo para mejorar sus productos. No se envían notas, comentarios ni escenas.</small></form><div id="ai">${aiHTML()}</div></details>`
const showAI=()=>{const e=$('#ai');if(e)e.innerHTML=aiHTML()}
function taste(){
 return [...works].sort((a,b)=>(b.rating??-1)-(a.rating??-1)).slice(0,60).map(w=>({titulo:w.title,tipo:w.type,genero:w.genre,estado:w.status,nota:w.rating,emociones:[...new Set((w.emotions||[]).flatMap(e=>e.emotions))]}))
}
async function ask(){
 if(busy)return
 if(!aq.trim()){amsg='Escribe qué te gustaría ver o leer.';return showAI()}
 if(!session()){amsg='Inicia sesión en Perfil para usar la IA.';return showAI()}
 busy=true;picks=[];amsg='Pensando…';showAI()
 try{
  if(session().exp<Date.now()/1000+60)await auth('refresh_token',{refresh_token:session().refresh})
  const d=await getJSON(URL_SB+'/functions/v1/ia',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+session().token,'Content-Type':'application/json'},body:JSON.stringify({q:aq.slice(0,500),gustos:localStorage.consent?taste():null})})
  picks=d.picks;amsg='Sugerencias de IA: pueden contener errores. Compruébalas en el catálogo.'
 }catch(x){amsg=x.message==='429'?'Se alcanzó el límite gratuito. Intenta más tarde.':'No se pudo consultar la IA. Revisa tu conexión y la configuración.'}
 busy=false;showAI()
}
document.addEventListener('input',e=>{if(e.target.id==='aq')aq=e.target.value})
document.addEventListener('change',e=>{if(e.target.id==='consent'){if(e.target.checked)localStorage.consent='1';else localStorage.removeItem('consent')}})
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return
 if(b.id==='ask')ask()
 if(b.dataset.check){const p=picks[b.dataset.check];ssrc=SRC[p.tipo]||'movie';sq=p.buscar||p.titulo;syear='';render();find();$('#results').scrollIntoView()}
})
