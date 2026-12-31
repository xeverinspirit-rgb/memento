let sq='',ssrc='books',syear='',results=[],smsg='',timer,turn=0
const plain=h=>new DOMParser().parseFromString(h||'','text/html').body.textContent.trim()
const getJSON=async(u,o)=>{const r=await fetch(u,o);if(!r.ok)throw Error(r.status);return r.json()}
async function tmdb(body){
 if(!session())throw Error('login')
 if(session().exp<Date.now()/1000+60)await auth('refresh_token',{refresh_token:session().refresh})
 return getJSON(URL_SB+'/functions/v1/tmdb',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+session().token,'Content-Type':'application/json'},body:JSON.stringify(body)})
}
const SOURCES={
 movie:['Películas (TMDB)',async q=>(await tmdb({q})).results.map(m=>({type:m.genre_ids.includes(99)?'Documental':'Película',title:m.title,originalTitle:m.original_title,year:m.release_date?.slice(0,4),synopsis:m.overview,img:m.poster_path&&'https://image.tmdb.org/t/p/w500'+m.poster_path,tmdb:m.id}))],
 books:['Libros y novelas (Open Library)',async q=>(await getJSON(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=10&fields=key,title,author_name,first_publish_year,cover_i,subject`)).docs.map(d=>({type:'Libro',title:d.title,creator:d.author_name?.join(', '),year:d.first_publish_year,genre:d.subject?.slice(0,3).join(', '),img:d.cover_i&&`https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`,key:d.key}))],
 tv:['Series y documentales (TVMaze)',async q=>(await getJSON(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`)).map(({show:s})=>({type:s.type==='Documentary'?'Documental':'Serie',title:s.name,year:s.premiered?.slice(0,4),genre:s.genres.join(', '),synopsis:plain(s.summary),country:(s.network||s.webChannel)?.country?.name,img:s.image?.medium}))],
 ANIME:['Anime (AniList)',q=>anilist(q,'ANIME')],
 MANGA:['Manga (AniList)',q=>anilist(q,'MANGA')]}
async function anilist(s,t){
 const query='query($s:String,$t:MediaType){Page(perPage:10){media(search:$s,type:$t,isAdult:false){format title{romaji english native}coverImage{large}startDate{year}genres description countryOfOrigin}}}'
 const d=await getJSON('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,variables:{s,t}})})
 return d.data.Page.media.map(m=>({type:t==='ANIME'?'Anime':m.format==='NOVEL'?'Novela':'Manga',title:m.title.english||m.title.romaji,originalTitle:m.title.native,year:m.startDate.year,genre:m.genres.join(', '),synopsis:plain(m.description),country:m.countryOfOrigin,img:m.coverImage.large}))
}
const resultsHTML=()=>`<p>${esc(smsg)}</p>`+results.map((r,i)=>[r,i]).filter(([r])=>!syear||String(r.year)===syear).map(([r,i])=>`<article class="entry result">${r.img?`<img src="${esc(r.img)}" alt="">`:''}<div><strong>${esc(r.title)}</strong><br><small>${esc([r.type,r.year,r.creator].filter(Boolean).join(' · '))}</small><p>${esc(r.synopsis?r.synopsis.slice(0,220)+(r.synopsis.length>220?'…':''):'Sin sinopsis en los resultados.')}</p><button type="button" data-add="${i}">Agregar a mi biblioteca</button></div></article>`).join('')
const searchView=()=>`<form onsubmit="return false" class="filters"><select id="ssrc">${Object.entries(SOURCES).map(([k,[n]])=>`<option value="${k}" ${k===ssrc?'selected':''}>${n}</option>`).join('')}</select><input id="sq" placeholder="Escribe un título" value="${esc(sq)}"><input id="syear" type="number" placeholder="Año (opcional)" value="${esc(syear)}"><button type="button" data-manual="1">Agregar manualmente</button></form><p><small>Los datos vienen de catálogos externos y pueden estar incompletos o en inglés. Este producto usa la API de TMDB, pero no está avalado ni certificado por TMDB.</small></p><div id="results">${resultsHTML()}</div>`
const show=()=>{const e=$('#results');if(e)e.innerHTML=resultsHTML()}
async function find(){
 const mine=++turn
 results=[]
 if(sq.trim().length<3){smsg='';return show()}
 if(!navigator.onLine){smsg='El buscador necesita internet. Tu biblioteca sigue disponible.';return show()}
 smsg='Buscando…';show()
 try{const r=await SOURCES[ssrc][1](sq.trim());if(mine!==turn)return;results=r;smsg=r.length?'':'No se encontraron resultados.'}
 catch(x){if(mine!==turn)return;smsg=x.message==='login'?'Inicia sesión en Perfil para buscar películas.':'El catálogo no respondió. Intenta más tarde o agrega la obra manualmente.'}
 show()
}
async function toData(url){
 try{const img=await createImageBitmap(await(await fetch(url)).blob()),c=document.createElement('canvas');c.width=Math.min(400,img.width);c.height=img.height*c.width/img.width;c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}catch{return ''}
}
async function add(r){
 const same=works.find(w=>w.type===r.type&&w.title.toLowerCase()===r.title.toLowerCase()&&String(w.year||'')===String(r.year||''))
 if(same){alert('Ya está en tu biblioteca.');return edit(same)}
 const{img,key,tmdb:movieId,...data}=r
 if(movieId)try{const d=await tmdb({id:movieId});Object.assign(data,{genre:d.genres.map(g=>g.name).join(', '),duration:d.runtime||'',country:d.production_countries.map(c=>c.name).join(', '),creator:d.credits.crew.filter(c=>c.job==='Director').map(c=>c.name).join(', ')})}catch{alert('No se pudieron traer todos los detalles. Puedes completarlos a mano.')}
 if(key)try{const d=(await getJSON(`https://openlibrary.org${key}.json`)).description;data.synopsis=d?.value||d||''}catch{}
 const now=new Date().toISOString(),w={id:crypto.randomUUID(),originalTitle:'',creator:'',country:'',genre:'',synopsis:'',...data,year:String(data.year||''),cover:img?await toData(img):'',status:'Pendiente',rating:null,favorite:false,createdAt:now,updatedAt:now}
 for(const k in w)if(w[k]===undefined)w[k]=''
 try{await save(w);tab='Biblioteca';await load();edit(works.find(x=>x.id===w.id))}catch{alert('No se pudo guardar.')}
}
document.addEventListener('input',e=>{const{id,value}=e.target
 if(id==='sq'){sq=value;clearTimeout(timer);timer=setTimeout(find,600)}
 if(id==='ssrc'&&value!==ssrc){ssrc=value;find()}
 if(id==='syear'){syear=value;show()}
})
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return
 if(b.dataset.manual)edit()
 if(b.dataset.add){b.disabled=true;b.textContent='Agregando…';await add(results[b.dataset.add])}
})
