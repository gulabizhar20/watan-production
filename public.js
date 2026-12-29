const cfg=window.WATAN_CONFIG||{};
const configured=cfg.SUPABASE_URL?.startsWith('https://')&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.includes('PASTE_');
const db=configured?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
const $=id=>document.getElementById(id);let allFilms=[],genre='ټول';
const genreAliases={
'اکشن':['اکشن','Action','action'],
'کامیډي':['کامیډي','Comedy','comedy'],
'ډرامه':['ډرامه','Drama','drama'],
'رومانتيک':['رومانتيک','Romance','romance','Romantic'],
'وحشت':['وحشت','Horror','horror'],
'تریلر':['تریلر','Thriller','thriller'],
'ماجراجویي':['ماجراجویي','Adventure','adventure'],
'علمي تخیلي':['علمي تخیلي','Science Fiction','Sci-Fi','sci-fi','science fiction'],
'فانتزي':['فانتزي','Fantasy','fantasy'],
'تاریخي':['تاریخي','Historical','history','historical'],
'جنایي':['جنایي','Crime','crime'],
'انیمېشن':['انیمېشن','Animation','animation'],
'مستند':['مستند','Documentary','documentary']
};
function genreMatches(value,selected){
  const filmGenres=String(value||'')
    .split(/[،,؛;|]/)
    .map(x=>x.trim().toLowerCase())
    .filter(Boolean);

  const selectedGenres=(genreAliases[selected]||[selected])
    .map(x=>String(x).trim().toLowerCase());

  return filmGenres.some(x=>selectedGenres.includes(x));
}

function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
function safeUrl(s){try{const u=new URL(s);return ['https:'].includes(u.protocol)?u.href:'#'}catch{return '#'}}
function ytEmbed(url){try{const u=new URL(url);let id='';if(u.hostname.includes('youtu.be'))id=u.pathname.slice(1);else if(u.hostname.includes('youtube.com'))id=u.searchParams.get('v')||u.pathname.split('/').pop();return id&&/^[\w-]{6,}$/.test(id)?`https://www.youtube-nocookie.com/embed/${id}`:''}catch{return ''}}
function card(f){const el=document.createElement('article');el.className='movie-card';const img=document.createElement('img');img.src=f.poster_url||'';img.alt=f.title;img.loading='lazy';img.onerror=()=>{img.style.background='#282522';img.removeAttribute('src')};const badge=document.createElement('span');badge.className='release-badge';const coming=(f.release_status||'released')==='coming_soon';badge.textContent=coming?'ژر راځي...':'';if(!coming)badge.hidden=true;const h=document.createElement('h3');h.textContent=f.title;const sm=document.createElement('small');sm.textContent=[f.year,f.genre,f.rating?'★ '+f.rating:''].filter(Boolean).join(' · ');el.append(img,badge,h,sm);el.addEventListener('click',()=>openDetail(f));return el}
function render(){const query=($('search').value||'').trim().toLocaleLowerCase();const films=allFilms.filter(f=>(genre==='ټول'||genreMatches(f.genre,genre))&&String(f.title||'').toLocaleLowerCase().includes(query));$('filmGrid').replaceChildren(...films.filter(f=>f.type==='film').map(card));$('seriesGrid').replaceChildren(...films.filter(f=>f.type==='series').map(card));$('filmCount').textContent=`${films.filter(f=>f.type==='film').length} فلمونه`;if(!films.length){$('filmGrid').innerHTML='<p class="empty">تر اوسه فلمونه نه دي خپاره شوي.</p>'}}
function openDetail(f){$('detailPoster').src=f.poster_url||'';$('detailTitle').textContent=f.title;$('detailType').textContent=f.type==='series'?'سریال':'فلم';const isComing=(f.release_status||'released')==='coming_soon';$('detailRelease').textContent=isComing?'ژر راځي...':'';$('detailRelease').hidden=!isComing;$('detailMeta').textContent=[f.year,f.genre,f.rating?'★ '+f.rating:''].filter(Boolean).join(' · ');$('detailStory').textContent=f.story||'د دې فلم په اړه معلومات ژر خپرېږي.';const telegram=safeUrl(f.telegram_url);$('detailTelegram').href=telegram;$('detailTelegram').style.display=telegram==='#'?'none':'inline-flex';const embed=ytEmbed(f.trailer_url||'');$('trailerWrap').innerHTML=embed?`<iframe src="${embed}" title="د فلم ټرېلر" loading="lazy" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe>`:'';$('detailModal').classList.add('open');$('detailModal').setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}
$('closeModal').addEventListener('click',()=>{$('detailModal').classList.remove('open');$('detailModal').setAttribute('aria-hidden','true');$('trailerWrap').replaceChildren();document.body.style.overflow=''});$('detailModal').addEventListener('click',e=>{if(e.target===$('detailModal'))$('closeModal').click()});
$('search').addEventListener('input',render);document.querySelectorAll('.genre').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.genre').forEach(x=>x.classList.remove('active'));b.classList.add('active');genre=b.dataset.genre;render()}));$('year').textContent=new Date().getFullYear();
async function load(){if(!db){$('filmGrid').innerHTML='<p class="empty">د فلمونو د ښکاره کولو لپاره د ویب‌سایټ تنظیم ته اړتیا ده. د README لارښود وګورئ.</p>';return}const {data,error}=await db.from('films').select('*').eq('published',true).order('created_at',{ascending:false});if(error){$('filmGrid').textContent='د معلوماتو په ترلاسه کولو کې ستونزه. د Database تنظیم وګورئ.';return}allFilms=data||[];render();const releasedFilms=allFilms.filter(x=>(x.release_status||'released')==='released');const featured=releasedFilms.find(x=>x.featured)||releasedFilms[0];if(featured){$('heroTitle').textContent=featured.title;$('heroStory').textContent=featured.story||'';$('heroYear').textContent=featured.year||'WATAN FEATURE';$('heroBg').style.backgroundImage=`linear-gradient(90deg,#080809ed,#08080980 55%,#08080915),url("${featured.poster_url||''}")`;$('heroInfo').onclick=()=>openDetail(featured);$('heroTelegram').href=safeUrl(featured.telegram_url);$('heroTelegram').style.display=safeUrl(featured.telegram_url)==='#'?'none':'inline-flex'}}
load();
