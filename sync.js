const URL_SB='https://ophfcguuzgzjmmmmqcvy.supabase.co',KEY='sb_publishable_Cec2fP-qFDUin1PDp3dGag_xg-OX-d_'
let syncing=false,again=false,syncError=''
const session=()=>JSON.parse(localStorage.session||'null')
function statusText(){
 const s=!navigator.onLine?'Offline':!session()?'Online, sin iniciar sesión':syncing?'Sincronizando':syncError?'Error: '+syncError:pending?'Online':'Sincronizado'
 return esc(`${s}. ${pending} pendientes.`)
}
let account=function(){
 return session()?`<p>Sesión: ${esc(session().email)}</p><p><button id="syncnow">Sincronizar ahora</button> <button id="logout">Cerrar sesión</button></p>`
 :'<p>Inicia sesión para sincronizar.</p><div class="filters"><input id="email" type="email" placeholder="Correo"><input id="pass" type="password" placeholder="Contraseña"><button id="login">Iniciar sesión</button></div>'
}
async function auth(grant,body){
 const r=await fetch(`${URL_SB}/auth/v1/token?grant_type=${grant}`,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)})
 const d=await r.json()
 if(!r.ok)throw Error(d.msg||d.error_description||'no se pudo iniciar sesión')
 if(localStorage.owner&&localStorage.owner!==d.user.id)throw Error('estos datos pertenecen a otra cuenta')
 localStorage.owner=d.user.id
 localStorage.session=JSON.stringify({token:d.access_token,refresh:d.refresh_token,exp:d.expires_at,email:d.user.email})
}
async function api(path,opts={}){
 if(session().exp<Date.now()/1000+60)await auth('refresh_token',{refresh_token:session().refresh})
 const r=await fetch(URL_SB+'/rest/v1/'+path,{...opts,headers:{apikey:KEY,Authorization:'Bearer '+session().token,'Content-Type':'application/json',...opts.headers}})
 if(!r.ok)throw Error((await r.json().catch(()=>({}))).message||'fallo del servidor '+r.status)
 return r
}
const paint=()=>{const e=$('#st');if(e)e.innerHTML=statusText()}
const done=t=>new Promise((ok,no)=>{t.oncomplete=ok;t.onabort=()=>no(t.error)})
async function push(){
 for(const p of await req(db.transaction('outbox').objectStore('outbox').getAll())){
  const w=await req(db.transaction('works').objectStore('works').get(p.workId))
  if(w)await api('works?on_conflict=user_id,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:w.id,data:w,updated_at:w.updatedAt})})
  const t=db.transaction('outbox','readwrite'),s=t.objectStore('outbox'),r=s.get(p.workId)
  r.onsuccess=()=>{if(r.result?.queuedAt===p.queuedAt)s.delete(p.workId)}
  await done(t)
 }
}
async function pull(){
 // margen de un minuto para no saltarse cambios simultáneos
 const since=new Date(Date.parse(localStorage.lastPull||'1970-01-01T00:00:00Z')-60000).toISOString()
 let from=0,last=localStorage.lastPull,rows
 do{
  rows=await(await api(`works?select=data,synced_at&synced_at=gte.${since}&order=synced_at,id&limit=100&offset=${from}`)).json()
  const t=db.transaction('works','readwrite'),s=t.objectStore('works')
  for(const {data} of rows){const r=s.get(data.id);r.onsuccess=()=>{if(!r.result||data.updatedAt>r.result.updatedAt)s.put(data)}}
  await done(t)
  if(rows.length)last=rows[rows.length-1].synced_at
  from+=rows.length
 }while(rows.length===100)
 if(last)localStorage.lastPull=last
}
async function sync(){
 if(!db||!navigator.onLine||!session()){paint();return}
 if(syncing){again=true;return}
 syncing=true;syncError='';paint()
 const before=JSON.stringify(works)
 try{await push();await pull()}catch(e){syncError=e.message}
 syncing=false
 const t=db.transaction(['works','outbox'])
 const [all,n]=await Promise.all([req(t.objectStore('works').getAll()),req(t.objectStore('outbox').count())])
 works=all.filter(w=>!w.deletedAt);pending=n
 if(JSON.stringify(works)!==before&&!$('form')&&tab!=='Perfil')render();else paint()
 if(again){again=false;sync()}
}
document.addEventListener('click',async e=>{const id=e.target.id
 if(id==='login'){try{await auth('password',{email:$('#email').value.trim(),password:$('#pass').value});render();sync()}catch(x){alert(x.message)}}
 if(id==='logout'){localStorage.removeItem('session');render()}
 if(id==='syncnow')sync()
})
addEventListener('online',()=>sync())
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
setInterval(sync,60000)
const baseAccount=account
account=()=>baseAccount()+(session()?'<details><summary>Cambiar contraseña</summary><div class="filters"><input id="np" type="password" autocomplete="new-password" placeholder="Nueva contraseña (mínimo 8)"><input id="np2" type="password" autocomplete="new-password" placeholder="Repite la contraseña"><button id="changepass">Guardar contraseña</button></div></details>':'')
document.addEventListener('click',async e=>{
 if(e.target.id!=='changepass')return
 const password=$('#np').value
 if(password.length<8||password!==$('#np2').value)return alert('Deben coincidir y tener al menos 8 caracteres.')
 try{
  if(session().exp<Date.now()/1000+60)await auth('refresh_token',{refresh_token:session().refresh})
  const r=await fetch(URL_SB+'/auth/v1/user',{method:'PUT',headers:{apikey:KEY,Authorization:'Bearer '+session().token,'Content-Type':'application/json'},body:JSON.stringify({password})})
  if(!r.ok)throw Error((await r.json()).msg||'error '+r.status)
  $('#np').value=$('#np2').value='';alert('Contraseña actualizada.')
 }catch(x){alert('No se pudo cambiar: '+x.message)}
})
