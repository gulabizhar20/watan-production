WATAN PRODUCTION — ADMIN CMS STARTER
=====================================

دا د Watan Production د پښتو سینمایي ویب‌سایټ لومړنی Database-connected CMS دی.

مهم فایلونه:
- index.html       عامه ویب‌سایټ
- admin.html       د اډمین ننوتل او مدیریت
- style.css        ډیزاین او د Gulab Izhar محلي فونټونه\n- assets/fonts/    Gulab Izhar Bold او Smal فونټونه
- public.js        د عامه فلمونو لوستل، لټون، ژانر، جزئیات او ټرېلر
- admin.js         د اډمین login، add/edit/delete، پوسټر upload
- config.js        ستا د Supabase عام URL او publishable/anon key
- supabase-setup.sql د Database، RLS او Storage جوړښت
- README-Pashto.txt دا لارښود

مهم: دا د نصب/تنظیم لپاره Starter دی، لا ستا ژوندی ویب‌سایټ نه دی. تر هغه چې Supabase پروژه او تنظیمات ورنه کړې، login او database کار نه کوي.

A) د Supabase وړیا پروژه جوړول
1. https://supabase.com ته لاړ شه او حساب جوړ کړه.
2. New project وټاکه؛ نوم Watan Production ورکړه.
3. د Database لپاره قوي password وټاکه او په خوندي ځای کې یې وساته.
4. Project جوړېدو وروسته Settings > API یا Project Connect ته لاړ شه.
5. Project URL او anon/public/publishable key کاپي کړه.
6. په config.js کې:
   SUPABASE_URL = ستا Project URL
   SUPABASE_ANON_KEY = ستا anon/publishable key
   Storage bucket هماغسې film-posters پرېږده.
7. هېڅکله service_role/secret key په config.js، HTML یا عامه GitHub کې مه ږده.

B) Database او امنیت
1. Supabase > SQL Editor > New query خلاص کړه.
2. د supabase-setup.sql ټول متن کاپي او Run کړه.
3. دا جدولونه او policies جوړوي:
   - profiles: د اډمین رولونه
   - films: د فلمونو او سریالونو معلومات
   - RLS: عام خلک یوازې خپاره شوي فلمونه ویني؛ یوازې owner/admin مدیریت کوي.
   - film-posters: د پوسټرونو Storage bucket.

C) خپل مالک حساب جوړول
1. Supabase > Authentication > Users > Add user.
2. خپل ایمیل او پاسورډ ورکړه او کارن جوړ کړه.
3. د کارن UUID کاپي کړه.
4. SQL Editor کې د README د SQL بېلګې وروستۍ برخه کې YOUR_AUTH_USER_UUID د خپل UUID سره بدل او Run کړه:
   insert into public.profiles(id, display_name, role)
   values ('ستاسو-UUID', 'Watan Owner', 'owner')
   on conflict (id) do update set role='owner';
5. اوس admin.html کې د همدغه ایمیل/پاسورډ له لارې ننوتلای شې.

D) همکاران اډمین کول
1. Supabase > Authentication > Users کې د همکار ایمیل Invite user کړئ.
2. همکار دې خپل حساب فعال کړي.
3. د هغه UUID واخلئ.
4. SQL Editor کې اجرا کړئ:
   insert into public.profiles(id, display_name, role)
   values ('د-همکار-UUID', 'د همکار نوم', 'admin')
   on conflict (id) do update set role='admin';
5. د اډمین لرې کولو لپاره:
   update public.profiles set role='viewer' where id='د-همکار-UUID';
   یا د حساب لاسرسی په Authentication کې بند/حذف کړئ.
یادونه: د owner رول یوازې د اصلي مالک لپاره وساتئ. د Service Role key د بل چا سره مه شریکوئ.

E) په Android موبایل کې فایلونه
1. ZIP Extract کړه.
2. Acode نصب/خلاص کړه او د watan-production-admin فولډر Open Folder کړه.
3. config.js کې د Supabase URL او anon/publishable key ولیکه.
4. فایلونه GitHub ته upload کړه (ټول فایلونه د repository root کې).
5. GitHub repository > Settings > Pages > Deploy from a branch > main > /(root) > Save.
6. عامه وېب‌سایټ: https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/
7. اډمین: https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/admin.html

F) د اډمین کارول
- د فلم/سریال نوم، ډول، کال، ژانر، درجه، کیسه.
- د پوسټر URL یا د موبایل څخه JPG/PNG/WebP تر 5MB upload.
- د YouTube ټرېلر لینک: په detail modal کې ښکاري او هلته پلی کېږي.
- د هر فلم خپل Telegram URL: https://t.me/...؛ د فلم د معلوماتو پاڼه کې تڼۍ پرې ځي.
- Featured checkbox: یو فلم د کورپاڼې په لوی سرلیک کې ښکاره کوي.
- د خپرېدو حالت: «خپور شوی» یا «ژر راځي...» ټاکي.
- د عامه ښکاره کېدو خانه: د فلم کارت په ویب‌سایټ کې ښکاره/پټوي؛ د ژر راتلونکي پوسټر د ښودلو لپاره یې نښه پرېږدئ.
- د نوي حالت لپاره یو ځل supabase-coming-soon-migration.sql په Supabase SQL Editor کې اجرا کړئ؛ پخواني فلمونه په اتومات ډول «خپور شوی» ګڼل کېږي.
- سمون او حذف د اډمین له لېسته کېږي.

امنیتي یادښتونه
- RLS policies د Database په کچه اجازه کنټرولوي؛ د HTML پټول امنیت نه دی.
- Publishable/anon key د browser لپاره دی؛ RLS باید فعال پاتې شي.
- service_role/secret key هېڅکله په front-end کې مه کاروه.
- یوازې د باور وړ کسانو ته admin رول ورکړه.
- د کاروونکو لپاره public signup نه دی فعال شوی؛ اډمینان د مالک له خوا بلل کېږي.
- دا نسخه د فلمونو metadata او poster مدیریت کوي؛ د ویډیو فایلونه نه upload کوي.
- YouTube embed د YouTube د اجازه لرونکي embed لینکونو لپاره دی.
- د Storage حذف کې د پخوانیو poster فایلونو پاکول په دې starter کې اتومات نه دي؛ بې‌کاره فایلونه له Storage څخه په Dashboard کې پاک کړه.
- د معلوماتو backup په منظم ډول واخلئ.

\nG) د فونټونو او ډیزاین یادښت
- GulabIzhar-Bold.ttf د سرلیکونو او Bold متنونو لپاره کارېږي.
- GulabIzhar-Smal.ttf د عادي متنونو لپاره کارېږي.
- فونټونه د assets/fonts/ له لارې محلي لوډېږي؛ د Google Fonts انټرنېټي تړاو ته اړتیا نشته.
- د ژانرونو د فلټر ارزښتونه په Frontend کې دي؛ د Database جدول یا SQL بدل شوی نه دی.
- د فلمونو موجود genre متنونه نه بدلېږي؛ فلټر د Pashto او عامو English ژانر نومونو دواړو سره پرتله کوي.


H) د وروستۍ ظاهري نسخې یادښت
- د دواړو محلي فونټونو وزنونه په عامه او اډمین پاڼو کې یو شان تطبیق شوي دي.
- د ژانرونو آیکونونه په واحد SVG سټایل بدل شوي دي.
- د WhatsApp، Telegram، Facebook او YouTube لینکونه په عامه پاڼه کې ساتل شوي دي.
- د Supabase URL، publishable key، جدولونه، RLS او اډمین رولونه په دې ظاهري اصلاح کې نه دي بدل شوي.


I) د «ژر راځي...» فلمونو فعالول
1. د Supabase Dashboard > SQL Editor ته لاړ شئ.
2. د supabase-coming-soon-migration.sql ټول کوډ اجرا کړئ.
3. په اډمین پاڼه کې د فلم د خپرېدو حالت «ژر راځي...» وټاکئ.
4. د عامه ښکاره کېدو خانه نښه پرېږدئ او فلم خوندي کړئ.
5. پوسټر به په عامه پاڼه کې د «ژر راځي...» نښې سره ښکاره شي. د خپرېدو پر ورځ یې حالت «خپور شوی» ته واړوئ.
یادونه: موجود فلمونه، اډمین حسابونه، Storage او RLS پالیسۍ نه حذفېږي. د migration له اجرا مخکې د Database backup اخیستل سپارښتنه کېږي.
