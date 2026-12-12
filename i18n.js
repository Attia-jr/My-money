/* Manny: theme + Arabic. Runs in <head> before the app draws. */
(function(){
var get=function(k){try{return localStorage.getItem(k)||''}catch(e){return ''}};
var L=get('manny-lang')==='ar'?'ar':'en',T=get('manny-theme')||'auto',R=document.documentElement;
function applyTheme(t){if(t==='light'||t==='dark')R.setAttribute('data-theme',t);else R.removeAttribute('data-theme');
  var dark=t==='dark'||(t!=='light'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelectorAll('meta[name=theme-color]').forEach(function(m){m.removeAttribute('media');m.content=dark?'#0d0e1a':'#f3f4fb'})}
applyTheme(T);
document.addEventListener('DOMContentLoaded',function(){applyTheme(T)});
window.MANNY={lang:L,theme:T,loc:L==='ar'?'ar-EG-u-nu-latn':'en-GB',
  setTheme:function(t){T=t;try{localStorage.setItem('manny-theme',t)}catch(e){}applyTheme(t);window.MANNY.theme=t},
  setLang:function(l){try{localStorage.setItem('manny-lang',l)}catch(e){}location.reload()}};
if(L!=='ar')return;
R.lang='ar';R.dir='rtl';
var EGP='ج.م';
var D={
'Home':'الرئيسية','For you':'ليك','Bank SMS':'رسائل البنك','Add':'إضافة','Accounts':'الحسابات','Setup':'الإعدادات',
'Loading…':'جاري التحميل…','Hide amounts':'إخفاء المبالغ','Undo':'تراجع','Close':'إغلاق','EGP':EGP,'Copy':'نسخ',
'Saved on this device':'محفوظ على الجهاز','Synced':'متزامن','Syncing…':'جاري المزامنة…','Offline':'بدون إنترنت','Not synced':'مش متزامن','Not signed in.':'مش مسجل دخول.',
'Previous month':'الشهر اللي فات','Next month':'الشهر الجاي','Spent this month':'صرفت الشهر ده','Spent today':'صرفت النهارده','Listening… tap the mic when you finish':'بسمعك… دوس على المايك لما تخلص','Writing it down…':'بكتبها…','Voice service is not set up yet. Using the phone’s own voice typing':'خدمة الصوت لسه متفعّلتش. هستخدم كتابة الصوت بتاعة التليفون','No internet. Try again':'مفيش نت. جرّب تاني','Didn’t catch that. Tap the mic and talk again':'مسمعتش كويس. دوس على المايك واتكلم تاني','Allow the microphone for this site, then try again':'اسمح للموقع يستخدم المايك وجرّب تاني','Spent 200 cash on supermarket':'صرفت 200 كاش على السوبر ماركت','How much?':'بكام؟','Cash, CIB, card…':'كاش، CIB، كارت…','Supermarket, food, fuel…':'سوبر ماركت، أكل، بنزين…','Paid from which account?':'دفعت من أنهي حساب؟','From where?':'منين؟','On what?':'على إيه؟','Pick a category':'اختار النوع','Cancel':'إلغاء','Quick setup, 2 steps':'تفعيل سريع في خطوتين','Add the Manny shortcut':'ضيف Shortcut مانّي','Open Shortcuts':'افتح Shortcuts','Set it up by hand instead':'أو اعمله بإيدك','Code copied. Paste it when Shortcuts asks.':'الكود اتنسخ. الصقه لما Shortcuts يسألك.','Card payment already saved':'سداد الكارت متسجّل بالفعل','Card statement: add your credit card first':'كشف حساب كارت: ضيف الكريديت كارد الأول','I paid the card':'دفعت الكارت',"The limit is the bank's money, not yours. Manny only counts what you spent with the card and haven't paid back yet.":'الـ limit دي فلوس البنك مش فلوسك. Manny بيحسب بس اللي صرفته بالكارت ولسه مادفعتوش.','Card payment':'سداد الكارت','Every bank SMS. Understood.':'كل رسالة من البنك… مفهومة.','All your banks. One app.':'كل بنوكك في تطبيق واحد.',"Today's spend at a glance.":'مصروف النهارده في نظرة.','Private. Locked with Face ID.':'خاص بيك، ومقفول بـ Face ID.','Log in':'دخول','Register':'حساب جديد','Welcome back':'أهلًا بيك تاني','Create your account':'اعمل حسابك','Log in to see your money on all your devices.':'ادخل وشوف فلوسك على كل أجهزتك.','Your data stays yours. Each person sees only their own money.':'بياناتك ليك لوحدك. كل واحد بيشوف فلوسه بس.','I already have an account':'عندي حساب بالفعل','Create an account':'اعمل حساب جديد','Try it with demo data':'جرّبه ببيانات تجريبية','Demo data. Nothing you do here is saved.':'دي بيانات تجريبية. مفيش حاجة هتتحفظ.','Exit':'خروج','Demo':'تجربة','Income':'دخل','Net':'الصافي','Entries':'العمليات',
'Available money':'الفلوس المتاحة','Savings (gold, currency)':'المدخرات (دهب وعملة)','Other':'أخرى','Not counted':'مش محسوب',
'No spending logged this month yet. Tap Add, or paste a bank SMS.':'مفيش مصاريف الشهر ده لسه. دوس إضافة، أو الصق رسالة البنك.',
'Search merchant, category, amount':'دور بالمكان أو الفئة أو المبلغ','Nothing here.':'مفيش حاجة هنا.','Transfer':'تحويل','SMS':'رسالة','Entry':'عملية','entry':'عملية',
'New entry':'عملية جديدة','Edit entry':'تعديل العملية','Expense':'مصروف','Amount (EGP)':'المبلغ (ج.م)','From':'من','Account':'الحساب','To':'إلى','Date':'التاريخ',
'Category':'الفئة','Where / merchant':'فين / المكان','Employer, person…':'الشغل، شخص…','Carrefour, Uber, Talabat…':'كارفور، أوبر، طلبات…','Note':'ملاحظة','Optional':'اختياري',
'Save':'حفظ','Save changes':'حفظ التعديلات','Delete entry':'حذف العملية','Cancel':'إلغاء','Enter an amount':'اكتب المبلغ','Pick two different accounts':'اختار حسابين مختلفين',
'Saved':'اتحفظ','Updated':'اتعدل','Entry deleted':'العملية اتحذفت',
'Food & dining':'أكل ومطاعم','Groceries':'سوبرماركت','Transport & fuel':'مواصلات وبنزين','Bills & phone':'فواتير وموبايل','Shopping':'مشتريات','Health':'صحة',
'Home & rent':'بيت وإيجار','Entertainment':'ترفيه','Family':'العيلة','Education':'تعليم','Salary':'المرتب','Transfers in':'تحويلات جاية','Other income':'دخل تاني','Cash':'كاش',
'Paste one or more bank or InstaPay messages. Leave an empty line between messages. Press and hold in the box, then tap Paste.':'الصق رسالة أو أكتر من البنك أو إنستاباي. سيب سطر فاضي بين كل رسالة والتانية. دوس مطولًا جوه المربع وبعدين Paste.',
'Read messages':'اقرأ الرسائل','Paste a message first':'الصق رسالة الأول','Cash withdrawal':'سحب كاش','Save as transfer':'احفظها كتحويل','Saved as transfer':'اتحفظت كتحويل',
'Looks like you already saved this one.':'شكلك حفظت الرسالة دي قبل كده.','Edit':'تعديل','Already saved':'محفوظة قبل كده','Transfer fee':'رسوم تحويل','Mobile recharge':'شحن رصيد موبايل','Already saved from your bank message':'محفوظة قبل كده من رسالة البنك',
'No amount found in this message. Add it by hand, or send me this format so I can teach the app.':'مش لاقي مبلغ في الرسالة دي. ضيفها بإيدك.',
'Ignored: that looks like an ad, not a bank message':'اتجاهلت: دي شكلها إعلان مش رسالة بنك',
'Everything together':'كله على بعضه','Bank account':'حساب بنكي','Credit card':'كريديت كارد','Wallet / InstaPay':'محفظة / إنستاباي','Installments':'أقساط',
'Not counted in Total':'مش محسوب في الإجمالي','I have':'معايا','I owe':'عليا','Profit so far':'مكسب لحد دلوقتي','Loss so far':'خسارة لحد دلوقتي','e.g. 70.5':'مثلًا 70.5','Due':'مستحق','incl. all debts':'شامل كل الديون','Card limit (EGP)':'ليمت الكارت (ج.م)','e.g. 50000':'مثلًا 50000','I owe this month':'عليا الشهر ده','Total':'الإجمالي','This month: paid':'الشهر ده: اتدفع','Add account':'إضافة حساب','Purchase':'مشتريات',
'Balances start from the opening balance you set, then add every entry. For SMS, put the bank name and the last 4 digits of the card or account in "SMS match" so messages land in the right account.':'الرصيد بيبدأ من الرصيد اللي كتبته وبعدين بتتضاف عليه كل عملية. علشان الرسائل تروح للحساب الصح، اكتب اسم البنك وآخر 4 أرقام من الكارت في "كلمات الرسائل".',
'Edit account':'تعديل الحساب','New account':'حساب جديد','Name':'الاسم','CIB, NBE, Cash, InstaPay…':'CIB، الأهلي، كاش، إنستاباي…','Type':'النوع',
'Loan / installments (car, Souhoola, valU…)':'قرض / أقساط (عربية، سهولة، ڤاليو…)','Amount you owe today (EGP)':'المبلغ اللي عليك النهارده (ج.م)','Balance today (EGP)':'الرصيد النهارده (ج.م)',
'Paying it in installments? (optional)':'بتدفعه أقساط؟ (اختياري)','I pay a month (EGP)':'بدفع في الشهر (ج.م)','Months left':'الشهور الباقية','Payment day of the month':'يوم الدفع في الشهر','e.g. 25':'مثلًا 25',
"I already paid this month's installment":'دفعت قسط الشهر ده خلاص',
'Fill one of the two, I work out the other from what you owe. Each month on that day the amount comes off what you owe, unless you already logged a payment to this account that month.':'اكتب واحدة من الاتنين وأنا أحسب التانية من المبلغ اللي عليك. كل شهر في اليوم ده القسط بيتخصم من اللي عليك، إلا لو سجلت تحويل للحساب ده في نفس الشهر.',
'SMS match words':'كلمات الرسائل','e.g. CIB, 1234':'مثلًا CIB, 1234','Comma separated. A message containing any of these words goes to this account. The last 4 digits of your card work best.':'افصل بينهم بفاصلة. أي رسالة فيها كلمة منهم بتروح للحساب ده. آخر 4 أرقام من الكارت أحسن حاجة.',
'Delete account':'حذف الحساب','Give it a name':'اكتب اسم','This account has entries. Rename it instead.':'الحساب ده عليه عمليات. غير اسمه بدل ما تحذفه.',
'Categories':'الفئات','Add expense category':'فئة مصروف جديدة','Add income category':'فئة دخل جديدة','Bank SMS, automatic (iPhone)':'رسائل البنك أوتوماتيك (آيفون)',
'Set this up once. Each bank SMS is then saved in the background, without opening the app. Open the app any time and it is there.':'اعملها مرة واحدة، وبعد كده كل رسالة بنك بتتحفظ لوحدها من غير ما تفتح الأبلكيشن.',
'The token is your private key for adding messages. Do not share it. If it leaks, tap New token below and update the automations.':'التوكن ده مفتاحك الخاص لإضافة الرسائل، ماتديهوش لحد. لو اتسرب دوس توكن جديد وحدّث الأوتوميشن.',
'New token':'توكن جديد','Your data':'بياناتك','Copy all entries as CSV':'انسخ كل العمليات CSV','Copy backup':'انسخ نسخة احتياطية','Restore from backup':'استرجاع نسخة احتياطية',
'Security':'الأمان','Lock with Face ID':'قفل بالـ Face ID','Asks for Face ID when you open the app.':'بيطلب Face ID لما تفتح الأبلكيشن.',
'Blurs the numbers until you tap the eye at the top.':'بيخفي الأرقام لحد ما تدوس على العين اللي فوق.','Change password':'تغيير الباسورد','Sign out':'تسجيل خروج',
'Copied':'اتنسخ','Press and hold to copy':'دوس مطولًا علشان تنسخ','New token. Update your automations.':'توكن جديد. حدّث الأوتوميشن.','Backup copied. Keep it in Notes.':'النسخة اتنسخت. احفظها في Notes.',
'Copy was blocked':'النسخ اتمنع','Sign out of Manny on this device?':'تسجيل خروج من Manny على الجهاز ده؟','Face ID lock is off':'قفل Face ID اتقفل',
'Copied. Paste into Excel or Notes.':'اتنسخ. الصقه في Excel أو Notes.','Copy was blocked by the browser':'المتصفح منع النسخ',
'Edit category':'تعديل الفئة','New category':'فئة جديدة','Delete category':'حذف الفئة','Type a name first':'اكتب اسم الأول','Used by entries. Rename it instead.':'عليها عمليات. غير اسمها بدل ما تحذفها.',
'Set up in a minute':'جهّز في دقيقة','Tap what you have. Cash is already there. Last 4 digits are optional: they help when you have more than one card in the same bank.':'اختار اللي عندك. الكاش موجود أصلًا. آخر 4 أرقام اختياري، بيفيد لو عندك أكتر من كارت في نفس البنك.',
'Your banks':'بنوكك','Account / debit card':'حساب / ديبت كارد','Account or debit card last 4 (optional)':'آخر 4 أرقام الحساب أو الديبت (اختياري)','Credit card last 4 (optional)':'آخر 4 أرقام الكريديت (اختياري)',
'Installments and wallets':'أقساط ومحافظ','Savings you keep':'مدخراتك','Gold':'دهب','Foreign currency':'عملة أجنبية','Grams':'جرامات','Amount':'المبلغ','Start':'يلا نبدأ',
'All set. Bank messages will land in the right account.':'كله تمام. رسائل البنك هتروح للحساب الصح.',
'What I own':'اللي أملكه','Your value':'قيمتك','Add gold, dollars or anything else you keep.':'ضيف دهب أو دولارات أو أي حاجة تانية عندك.','Add gold, currency or other':'إضافة دهب أو عملة أو غيره',
'Currency':'العملة','What is it':'إيه هو','Car, certificate, money lent…':'عربية، شهادة، فلوس سلف…','Value in EGP':'القيمة بالجنيه','How many pounds':'كام جنيه دهب','Karat':'العيار',
'Gold pound (8 g 21K)':'جنيه دهب (8 جم عيار 21)','Your price in EGP (leave empty to use today’s)':'سعرك بالجنيه (سيبه فاضي لسعر النهارده)','Delete':'حذف',
'Locked':'مقفول','Unlock with Face ID':'افتح بالـ Face ID','Use my password instead':'استخدم الباسورد','Face ID lock is not available on this device':'قفل Face ID مش متاح على الجهاز ده',
'Face ID lock is on':'قفل Face ID اشتغل','Face ID lock was not turned on':'قفل Face ID ماشتغلش','Not unlocked. Try again.':'مااتفتحش. جرب تاني.',
'Paste a backup you copied from this app or from the old page. Entries with the same id are replaced, your accounts and categories are taken from the backup.':'الصق النسخة الاحتياطية اللي نسختها. الحسابات والفئات هتتاخد من النسخة.',
'Paste here':'الصق هنا','Restore':'استرجاع','That is not a backup':'دي مش نسخة احتياطية','That link did not carry your data. Use Copy backup instead.':'اللينك ماجابش بياناتك. استخدم انسخ نسخة احتياطية.',
'Bring your data from the old app?':'تجيب بياناتك من الأبلكيشن القديم؟','Bring my data':'هات بياناتي','Not now':'مش دلوقتي',
'Set a new password':'باسورد جديد','New password':'الباسورد الجديد','Save password':'حفظ الباسورد','Use at least 8 characters.':'استخدم 8 حروف على الأقل.','Password changed':'الباسورد اتغير',
'Sign in to keep your money in one place on all your devices. Each person who signs in sees only their own data.':'سجل دخول علشان فلوسك تبقى في مكان واحد على كل أجهزتك. كل واحد بيشوف بياناته بس.',
'Email':'الإيميل','Password':'الباسورد','Show':'إظهار','Hide':'إخفاء','Sign in':'تسجيل الدخول','Create account':'حساب جديد','Forgot password?':'نسيت الباسورد؟',
'Type your email first.':'اكتب إيميلك الأول.','We sent you an email. Open the link in it to set a new password.':'بعتنالك إيميل، افتح اللينك اللي فيه وغير الباسورد.',
'Type your email and a password of at least 6 characters.':'اكتب الإيميل وباسورد 6 حروف على الأقل.','Check your email to confirm, then sign in here.':'افتح إيميلك وأكد، وبعدين سجل دخول هنا.',
'Invalid login credentials':'الإيميل أو الباسورد غلط','User already registered':'الإيميل ده عنده حساب بالفعل','Email not confirmed':'الإيميل لسه متأكدش',
'Could not save online. Check your internet and try again.':'ماتحفظش أونلاين. اتأكد من النت وجرب تاني.',
'Investments':'استثمارات','Stocks':'أسهم','Add stocks':'إضافة أسهم','Market':'البورصة','Ticker':'رمز السهم','Shares':'عدد الأسهم','Type the ticker':'اكتب رمز السهم','No price yet':'لسه مفيش سعر','Add the stocks you hold. Prices update by themselves.':'ضيف الأسهم اللي معاك، والأسعار بتتحدث لوحدها.','Delete':'حذف','EGX':'البورصة المصرية','US':'أمريكا','Appearance':'الشكل','Language':'اللغة','Theme':'الوضع','Auto':'تلقائي','Light':'فاتح','Dark':'غامق'
};
var N='([−+\\-]?[\\d,.]+)';
window.MANNY.t=function(x){return D[x]||x};
var P=[
[new RegExp('^'+N+' EGP$'),'$1 '+EGP],
[/^From Siri: (\d+) entries added$/,'من Siri: اتضاف $1'],[/^From Siri: (.+)$/,'من Siri: $1'],[/^Card payment saved: (.+) to (.+)$/,'اتسجّل سداد $1 لـ $2'],[/^Statement noted: (.+?) due (.+)$/,'اتسجّل كشف الحساب: $1 مستحق $2'],[/^Pay (.+) by (.+)$/,'ادفع $1 قبل $2'],
[/^this month (.+) due$/,'الشهر ده $1 مستحق'],[/^this month paid$/,'الشهر ده اتدفع'],
[/^This month: (.+?) due (.+)$/,'الشهر ده: $1 مستحق $2'],
[/^(.+) a month, (\d+) left$/,'$1 في الشهر، فاضل $2'],
[/^SMS match: (.+)$/,'كلمات الرسائل: $1'],[/^Next on (.+)$/,'الجاي $1'],[/^(\d+) left$/,'فاضل $1'],[/^last on (.+)$/,'آخر قسط $1'],
[/^about (\d+) left of (.+)$/,'تقريبًا فاضل $1 من $2'],
[/^About (.+) EGP a month in installments\..*$/,'حوالي $1 ج.م في الشهر أقساط. القسط بيتخصم لوحده يوم الدفع، ولو سجلت تحويل للحساب ده في الشهر بيتحسب هو الدفعة.'],
[/^Save all (\d+) new$/,'احفظ الـ $1 الجداد'],[/^Saved: (.+)$/,function(s,a){return 'اتحفظ: '+(D[a]||a)}],
[/^Transfer to (.*)$/,function(s,a){return 'تحويل إلى '+(D[a]||a)}],[/^Bal (.+)$/,'الرصيد $1'],
[/^Looks like a transfer from (.+) to (.+)\.$/,function(s,a,b){return 'شكلها تحويل من '+(D[a]||a)+' إلى '+(D[b]||b)+'.'}],
[/^Installments: (.+) EGP a month from (.+)$/,'أقساط: $1 ج.م في الشهر من $2'],
[/^(\d+) of (\d+) messages saved$/,'اتحفظ $1 من $2 رسالة'],[/^(\d+) need a look$/,'$1 محتاجة مراجعة'],
[new RegExp('^'+N+' EGP saved as transfer$'),'اتحفظ $1 ج.م كتحويل'],[new RegExp('^'+N+' EGP saved$'),'اتحفظ $1 ج.م'],
[/^Saved category: (.+)$/,'اتحفظت الفئة: $1'],[/^Saved (.+)$/,'اتحفظ $1'],
[/^Signed in as (.*?)\. Saved online.*$/,'مسجل دخول بـ $1. بياناتك محفوظة أونلاين وهي هي على أي جهاز تسجل منه.'],
[/^Your data is here: (\d+) accounts, (\d+) entries$/,'بياناتك وصلت: $1 حساب و $2 عملية'],
[/^Could not reach your saved data: (.*)$/,'مش قادر أوصل لبياناتك: $1'],
[/^(\d+) accounts with their balances, your savings and (\d+) entries\..*$/,'$1 حساب بأرصدتهم، ومدخراتك، و $2 عملية. ده هيستبدل الحسابات والفئات اللي هنا.'],
[/^(.+) g gold (\d+)K$/,'$1 جم دهب عيار $2'],[/^(.+) gold pounds?$/,'$1 جنيه دهب'],
[/^(Your price|Today) (.+) EGP (a gram|each)$/,function(s,a,b,c){return (a==='Today'?'النهارده ':'سعرك ')+b+' ج.م '+(c==='each'?'للواحد':'للجرام')}],
[/^Prices on (\S+): 21K (.+)$/,'أسعار $1: عيار 21 $2'],[/^USD (.+) EGP\. Tap an item to set your own price\.$/,'الدولار $1 ج.م. دوس على أي حاجة وحط سعرك.'],
[/^(.+) credit card$/,'$1 كريديت كارد'],[/^(\d+)K$/,'عيار $1'],[/^Limit (.+)$/,'الليمت $1'],[/^Due (.+)$/,'مستحق $1'],[/^Bought at (.+)$/,'اشتريت بـ $1'],[/^I bought at \(price per share(, USD)?\)$/,function(s,u){return 'اشتريت بكام (سعر السهم'+(u?' بالدولار':'')+')'}],[/^Left (.+)$/,'المتاح $1'],[/^(Your price|Today) (.+) (EGP|USD|[A-Z]{3}) each$/,function(s,a,b,c){return (a==='Today'?'النهارده ':'سعرك ')+b+' '+(c==='EGP'?'ج.م':c)+' للسهم'}]
];
function one(s){if(Object.prototype.hasOwnProperty.call(D,s))return D[s];for(var i=0;i<P.length;i++){if(P[i][0].test(s))return s.replace(P[i][0],P[i][1])}return null}
function tr(s){var m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),c=m[2];if(!c||!/[A-Za-z…]/.test(c))return s;var o=one(c);
  if(o==null&&c.indexOf(' · ')>=0){var ps=c.split(' · '),ch=false,t=ps.map(function(p){var x=one(p);if(x!=null){ch=true;return x}return p});if(ch)o=t.join(' · ')}
  return o==null?s:m[1]+o+m[3]}
var SKIP='.raw,textarea,code,script,style,.wm,[data-nt]';
function okEl(e){return e&&!e.closest(SKIP)}
function attrs(e){['placeholder','aria-label'].forEach(function(a){var v=e.getAttribute(a);if(v){var t=tr(v);if(t!==v)e.setAttribute(a,t)}})}
function walk(n){if(n.nodeType===3){if(okEl(n.parentElement)){var t=tr(n.data);if(t!==n.data)n.data=t}return}
  if(n.nodeType!==1||!okEl(n))return;attrs(n);
  var w=document.createTreeWalker(n,5,null),x;while((x=w.nextNode())){if(x.nodeType===1){if(okEl(x))attrs(x)}else if(okEl(x.parentElement)){var t=tr(x.data);if(t!==x.data)x.data=t}}}
window.MANNY.t=tr;
new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='childList')m.addedNodes.forEach(walk);else if(m.type==='characterData')walk(m.target);else if(m.target.nodeType===1&&okEl(m.target))attrs(m.target)})})
  .observe(R,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label']});
})();
