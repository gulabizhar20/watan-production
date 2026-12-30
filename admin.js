const cfg=window.WATAN_CONFIG||{};
const configured=cfg.SUPABASE_URL?.startsWith('https://')&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.includes('PASTE_');
const db=configured?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
const $=id=>document.getElementById(id);
let records=[];

function msg(id,t){$(id).textContent=t}
function toast(t){
 const e=$('toast');
 e.textContent=t;
 e.classList.add('show');
 setTimeout(()=>e.classList.remove('show'),2600);
}

function reset(){
 $('filmForm').reset();
 $('filmId').value='';
 $('formTitle').textContent='نوی فلم اضافه کړئ';
 $('saveButton').textContent='فلم خوندي کړئ';
 $('published').checked=true;
 $('releaseStatus').value='released';
 msg('formMessage','');
}

async function uploadPoster(file){
 if(!file)return null;

 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){
  throw new Error('انځور باید JPG، PNG یا WebP او تر ۵MB کم وي.');
 }

 const path=`${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
 const bucket=cfg.STORAGE_BUCKET||'film-posters';

 const {error}=await db.storage.from(bucket).upload(path,file,{
  upsert:false,
  contentType:file.type
 });

 if(error)throw new Error('د پوسټر پورته کول ناکام شول؛ Storage bucket وګورئ.');

 return db.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

async function sessionCheck(){
 if(!db){
  $('setupNotice').hidden=false;
  $('loginPanel').hidden=true;
  return;
 }

 const {data:{session}}=await db.auth.getSession();

 if(session)await enter();
 else{
  $('loginPanel').hidden=false;
  $('dashboard').hidden=true;
 }
}

async function enter(){
 const {data:{user}}=await db.auth.getUser();
 if(!user)return;

 const {data:profile,error}=await db.from('profiles')
  .select('role,display_name')
  .eq('id',user.id)
  .single();

 if(error||!profile||!['owner','admin'].includes(String(profile.role).toLowerCase())){
  await db.auth.signOut();
  msg('loginMessage','دا حساب د اډمین اجازه نه لري. له مالک سره اړیکه ونیسئ.');
  return;
 }

 $('loginPanel').hidden=true;
 $('dashboard').hidden=false;
 $('signedIn').textContent=`ننوتلی حساب: ${profile.display_name||user.email} · ${profile.role}`;
 await refresh();
}

$('loginForm').addEventListener('submit',async e=>{
 e.preventDefault();
 if(!db)return;

 msg('loginMessage','د ننوتلو هڅه...');

 const {error}=await db.auth.signInWithPassword({
  email:$('email').value,
  password:$('password').value
 });

 if(error){
  msg('loginMessage','د ننوتلو تېروتنه: '+error.message);
  return;
 }

 await enter();
});

$('logout').addEventListener('click',async()=>{
 await db.auth.signOut();
 $('dashboard').hidden=true;
 $('loginPanel').hidden=false;
 reset();
});

async function refresh(){
 const {data,error}=await db.from('films').select('*').order('created_at',{ascending:false});

 if(error){
  toast('د فلمونو د ترلاسه کولو ستونزه.');
  return;
 }

 records=data||[];

 $('totalFilms').textContent=records.length;
 $('publishedFilms').textContent=records.filter(x=>x.published&&((x.release_status||'released')==='released')).length;
 $('seriesCount').textContent=records.filter(x=>x.type==='series').length;

 drawList();
}

function drawList(){
 const q=$('adminSearch').value.toLowerCase();
 $('adminList').replaceChildren();

 records.filter(x=>String(x.title||'').toLowerCase().includes(q)).forEach(f=>{
  const row=document.createElement('div');
  row.className='admin-row';

  const img=document.createElement('img');
  img.src=f.poster_url||'';
  img.alt='';

  const info=document.createElement('div');
  const b=document.createElement('b');
  b.textContent=f.title;

  const sm=document.createElement('small');
  sm.textContent=`${f.type==='series'?'سریال':'فلم'} · ${(f.release_status||'released')==='coming_soon'?'ژر راځي...':(f.published?'خپور':'ناخپور')} · ${f.featured?'ځانګړی':''}`;

  info.append(b,sm);

  const actions=document.createElement('div');
  actions.className='row-actions';

  const edit=document.createElement('button');
  edit.textContent='سمون';
  edit.onclick=()=>fill(f);

  const del=document.createElement('button');
  del.textContent='حذف';
  del.className='delete';
  del.onclick=()=>removeFilm(f);

  actions.append(edit,del);
  row.append(img,info,actions);
  $('adminList').append(row);
 });
}

function fill(f){
 $('filmId').value=f.id;
 $('title').value=f.title||'';
 $('type').value=f.type||'film';
 $('year').value=f.year||'';
 $('genre').value=f.genre||'';
 $('rating').value=f.rating||'';
 $('releaseStatus').value=f.release_status||'released';
 $('story').value=f.story||'';

 $('posterUrl').value=f.poster_url||'';
 $('heroPosterUrl').value=f.hero_poster_url||'';

 $('posterFile').value='';
 $('heroPosterFile').value='';

 $('trailerUrl').value=f.trailer_url||'';
 $('telegramUrl').value=f.telegram_url||'';
 $('featured').checked=!!f.featured;
 $('published').checked=!!f.published;

 $('formTitle').textContent='د فلم معلومات اصلاح کړئ';
 $('saveButton').textContent='بدلونونه خوندي کړئ';

 window.scrollTo({top:0,behavior:'smooth'});
}

async function removeFilm(f){
 if(!confirm(`«${f.title}» حذف شي؟ دا کار بېرته نه راګرځي.`))return;

 const {error}=await db.from('films').delete().eq('id',f.id);

 if(error){
  toast('حذف ناکام شو؛ د اډمین اجازه وګورئ.');
  return;
 }

 toast('فلم حذف شو.');
 reset();
 await refresh();
}

$('filmForm').addEventListener('submit',async e=>{
 e.preventDefault();

 const save=$('saveButton');
 save.disabled=true;
 msg('formMessage','معلومات خوندي کېږي...');

 try{
  const id=$('filmId').value;

  let poster=$('posterUrl').value.trim();
  let heroPoster=$('heroPosterUrl').value.trim();

  const posterFile=$('posterFile').files[0];
  const heroPosterFile=$('heroPosterFile').files[0];

  if(posterFile){
   poster=await uploadPoster(posterFile);
  }

  if(heroPosterFile){
   heroPoster=await uploadPoster(heroPosterFile);
  }

  const payload={
   title:$('title').value.trim(),
   type:$('type').value,
   year:$('year').value?Number($('year').value):null,
   genre:$('genre').value.trim(),
   rating:$('rating').value.trim(),
   story:$('story').value.trim(),

   poster_url:poster,
   hero_poster_url:heroPoster,

   trailer_url:$('trailerUrl').value.trim(),
   telegram_url:$('telegramUrl').value.trim(),

   featured:$('featured').checked,
   published:$('published').checked,
   release_status:$('releaseStatus').value
  };

  if(payload.featured&&!payload.hero_poster_url){
   msg('formMessage','د ځانګړي فلم لپاره افقي ځانګړی پوسټر هم پورته کړئ.');
   return;
  }

  if(payload.release_status==='released'&&!/^https:\/\/t\.me\/[A-Za-z0-9_+/?=-]+$/.test(payload.telegram_url)){
   msg('formMessage','د خپاره شوي فلم لپاره معتبر https://t.me/ لینک ولیکئ.');
   return;
  }

  if(payload.telegram_url&&!/^https:\/\/t\.me\/[A-Za-z0-9_+/?=-]+$/.test(payload.telegram_url)){
   msg('formMessage','که ټیلیګرام لینک ورکوئ، معتبر https://t.me/ لینک ولیکئ.');
   return;
  }

  if(payload.trailer_url&&!/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(payload.trailer_url)){
   msg('formMessage','د ټرېلر لپاره د YouTube لینک وکاروئ.');
   return;
  }

  // نوی ځانګړی فلم ټاکل
  // د پخواني ځانګړي فلم حالت بندول
  if(payload.featured){
   const {error:clearErr}=await db.from('films')
    .update({featured:false})
    .eq('featured',true);

   if(clearErr){
    msg('formMessage','د پخواني ځانګړي فلم لرې کول ناکام شول.');
    return;
   }
  }

  const result=id
   ?await db.from('films').update(payload).eq('id',id)
   :await db.from('films').insert(payload);

  if(result.error){
   msg('formMessage','خوندي کول ناکام شول؛ د Database/RLS تنظیم وګورئ.');
   return;
  }

  msg('formMessage','معلومات په بریالیتوب خوندي شول.');
  toast('فلم خوندي شو.');

  reset();
  await refresh();

 }catch(error){
  msg('formMessage',error.message||'یوه ستونزه رامنځته شوه.');
 }finally{
  save.disabled=false;
 }
});

$('resetForm').addEventListener('click',reset);
$('refresh').addEventListener('click',refresh);
$('adminSearch').addEventListener('input',drawList);

sessionCheck();
