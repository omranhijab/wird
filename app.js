'use strict';
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ar=String; // interface numbers
const end=n=>'\u06dd'+String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]); // ayah-end sign
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const plus=n=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()+n);return day(d)};
const ICON={home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',wird:'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14',quran:'M5 3h11a3 3 0 013 3v15H8a3 3 0 01-3-3zM9 8h6M9 12h6',tajweed:'M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4',adhkar:'M12 3a3 3 0 110 6 3 3 0 010-6zM5 11a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM19 11a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM12 16a2.5 2.5 0 110 5 2.5 2.5 0 010-5z',play:'M7 4l13 8-13 8z',stop:'M6 6h12v12H6z',pause:'M8 5v14M16 5v14',gear:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',back:'M9 5l7 7-7 7',compass:'M12 2a10 10 0 110 20 10 10 0 010-20zM15.5 8.5l-2 5-5 2 2-5z',check:'M4 12l6 6L20 6',list:'M4 6h16M4 12h16M4 18h16',x:'M5 5l14 14M19 5L5 19'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

/* ---------- saved state ---------- */
const KEY='wird.v1';
const RECITERS={husary:['الحصري','Husary_128kbps'],husaryT:['الحصري، المصحف المعلّم','Husary_Muallim_128kbps'],minshawi:['المنشاوي','Minshawy_Murattal_128kbps'],minshawiM:['المنشاوي، مجوّد','Minshawy_Mujawwad_192kbps'],basit:['عبد الباسط عبد الصمد','Abdul_Basit_Murattal_192kbps'],basitM:['عبد الباسط، مجوّد','Abdul_Basit_Mujawwad_128kbps']};
const PLACES=[['جديدة المكر',32.929,35.142],['عكا',32.928,35.076],['حيفا',32.794,34.99],['الناصرة',32.7,35.303],['القدس',31.778,35.235]];
let S={per:3,order:'down',focus:0,known:{},done:[],cur:null,log:{},reciter:'husary',reps:5,runs:3,gap:true,fs:29,colors:true,review:false,place:PLACES[0],adj:{},hijri:0,adh:{},setup:false};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('تعذّر الحفظ على هذا الجهاز')}};
let Q,Z,RI;

/* ---------- small ui ---------- */
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.className='on';clearTimeout(tt);tt=setTimeout(()=>t.className='',2800)};
let sheetFrom;
const sheet=h=>{sheetFrom=document.activeElement;const b=$('#sheet section');b.innerHTML=h;$('#sheet').hidden=false;b.scrollTop=0;b.focus()};
const closeSheet=()=>{$('#sheet').hidden=true;$('#sheet section').innerHTML='';sheetFrom?.focus?.()};
$('#sheet .shade').onclick=closeSheet;addEventListener('keydown',e=>e.key==='Escape'&&closeSheet());

/* ---------- quran ---------- */
const sur=s=>Q.surahs[s-1],len=s=>sur(s)[2].length,txt=(s,a)=>sur(s)[2][a-1][0];
const marks=(s,a)=>{const m=sur(s)[2][a-1][1],o=[];for(let i=0;i<m.length;i+=3)o.push([m[i],m[i+1],Q.rules[m[i+2]]]);return o};
const HL={},canHL=!!(self.CSS&&CSS.highlights&&self.Highlight);
if(canHL)['silent','idg','qal','arid','ikhfa','ghunna','madd','lazim','pick'].forEach((c,i)=>{HL[c]=new Highlight();HL[c].priority=i;CSS.highlights.set(c,HL[c])});
const wipe=()=>{for(const c in HL)HL[c].clear()};
const range=(n,a,l)=>{const r=new Range();r.setStart(n,a);r.setEnd(n,Math.min(a+l,n.length));return r};
// Colours are painted over whole text, so the letters of a word are never split apart.
const paint=(root=document)=>{if(canHL&&S.colors)$$('[data-t]',root).forEach(e=>{if(e.dataset.p)return;e.dataset.p=1;const[s,a]=e.dataset.t.split(':').map(Number);for(const[b,l,r]of marks(s,a)){const c=RULES[r].c;if(c)HL[c].add(range(e.firstChild,b,l))}})};
const ayah=(s,a,cls='')=>`<span class="ay ${cls}" data-a="${s}:${a}"><span data-t="${s}:${a}">${txt(s,a)}</span> ${end(a)}</span> `;
const word=(t,b,l)=>{let i=b,j=b+l;while(i>0&&t[i-1]!==' ')i--;while(j<t.length&&t[j]!==' ')j++;return[i,j]};
const ayahSheet=(s,a,at)=>{
  const t=txt(s,a),m=marks(s,a);let hit=[];
  if(at!=null){const[i,j]=word(t,at,1);hit=m.filter(([b,l])=>b<j&&b+l>i)}
  const seen=new Set,show=(hit.length?hit:m).filter(x=>{const k=x[2]+(hit.length?x[0]:'');return!seen.has(k)&&seen.add(k)});
  sheet(`<div class="row"><h2 class="f">${sur(s)[0]}، آية ${ar(a)}</h2><button class="icon" data-do="close" aria-label="إغلاق">${ic('x')}</button></div>
  <div class="row" style="margin:14px 0"><button class="go f" data-do="play1" data-v="${s}:${a}">سماع الآية</button><button class="f" data-do="playfrom" data-v="${s}:${a}">من هنا لآخر السورة</button></div>
  <p class="soft">${hit.length?'أحكام الكلمة التي ضغطت عليها':'أحكام هذه الآية'}</p>
  ${show.map(([b,l,r])=>{const[i,j]=word(t,b,l);return`<div class="rule"><div class="ex"><span class="w" data-pick="${b-i},${l}">${t.slice(i,j)}</span></div><h3>${RULES[r].n}</h3><p>${RULES[r].d}</p></div>`}).join('')||'<p>لا يوجد حكم مسجّل هنا.</p>'}`);pick($('#sheet'))};
const pick=root=>{HL.pick?.clear();if(canHL)$$('[data-pick]',document).forEach(e=>{const[b,l]=e.dataset.pick.split(',').map(Number);HL.pick.add(range(e.firstChild,b,l))})};
const caret=e=>{const p=document.caretPositionFromPoint?.(e.clientX,e.clientY)||(()=>{const r=document.caretRangeFromPoint?.(e.clientX,e.clientY);return r&&{offsetNode:r.startContainer,offset:r.startOffset}})();return p&&p.offsetNode.parentElement?.dataset.t?Math.min(p.offset,p.offsetNode.length-1):null};

/* ---------- audio ---------- */
const au=new Audio();au.preload='auto';const pre=new Audio();pre.preload='auto';
let list=[],pos=0,gapT,playing=false,label='';
const url=(s,a)=>`https://everyayah.com/data/${(RECITERS[S.reciter]||RECITERS.husary)[1]}/${String(s).padStart(3,'0')}${String(a).padStart(3,'0')}.mp3`;
const bar=()=>{const p=$('#player');p.hidden=!list.length;document.body.classList.toggle('playing',!!list.length);if(!list.length)return;const x=list[pos];p.innerHTML=`<button class="icon" data-do="toggle" aria-label="${playing?'إيقاف مؤقت':'تشغيل'}">${ic(playing?'pause':'play')}</button><span class="f">${sur(x[0])[0]}، آية ${ar(x[1])}${x[2]?`<br>${x[2]}`:''}</span><button class="icon" data-do="stop" aria-label="إنهاء">${ic('x')}</button>`};
const mark=()=>{$$('.ay.on').forEach(e=>e.classList.remove('on'));if(!list.length)return;const x=list[pos],e=$(`#view .ay[data-a="${x[0]}:${x[1]}"]`);if(e){e.classList.add('on');const r=e.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight-160)e.scrollIntoView({block:'center',behavior:'smooth'})}};
const step=()=>{const x=list[pos];if(!x)return stop();playing=true;const u=url(x[0],x[1]);if(au.src!==u)au.src=u;else au.currentTime=0;au.play().catch(e=>{if(e.name==='NotAllowedError'){playing=false;bar()}});const n=list.slice(pos+1).find(y=>y[1]!==x[1]);if(n)pre.src=url(n[0],n[1]);bar();mark()};
const play=l=>{clearTimeout(gapT);list=l;pos=0;step()};
const stop=()=>{clearTimeout(gapT);au.pause();list=[];playing=false;bar();mark()};
au.onended=()=>{const g=list[pos]?.[3]?Math.min(au.duration||3,25)*1050:0;const go=()=>{pos++;pos<list.length?step():stop()};if(g){$('#player .f').innerHTML='دورك: ردّد الآية';gapT=setTimeout(go,g)}else go()};
au.onerror=()=>{if(!list.length)return;stop();toast('الصوت بحاجة إلى إنترنت. جرّب مرة ثانية أو غيّر القارئ.')};
const toggle=()=>{if(playing){clearTimeout(gapT);au.pause();playing=false;bar()}else if(au.ended||!au.src){pos=Math.min(pos+(au.ended?1:0),list.length-1);step()}else{playing=true;au.play();bar()}};

/* ---------- memorisation plan ---------- */
const learned=()=>{const L={};for(const d of S.done){L[d.s]??=new Set;for(let a=d.a;a<=d.b;a++)L[d.s].add(a)}return L};
const orderList=()=>{const all=Array.from({length:114},(_,i)=>i+1);if(S.order==='down')all.reverse();return S.focus?[S.focus,...all.filter(x=>x!==S.focus)]:all};
const nextPart=()=>{const L=learned();for(const s of orderList()){if(S.known[s])continue;for(let a=1;a<=len(s);a++)if(!L[s]?.has(a)){let b=a;while(b-a+1<S.per&&b<len(s)&&!L[s]?.has(b+1))b++;return{s,a,b}}}return null};
const today=()=>{if(S.cur&&S.cur.d===day()&&S.cur.ok)return S.cur;const n=nextPart();S.cur=n&&{...n,d:day(),ok:false};return S.cur};
const STEP=[1,3,7,14,30,60,120];
const due=()=>{const t=day(),r=S.done.filter(x=>x.due<=t&&x.last!==t);if(S.review){const k=Object.keys(S.known).map(Number).filter(s=>S.known[s]);if(k.length){const n=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),s=k[n%k.length];if(S.oldDone!==t)r.push({s,a:1,b:len(s),old:true})}}return r};
const streak=()=>{let n=0,i=S.log[day()]?0:-1;while(S.log[plus(i)]){n++;i--}return n};
const part=x=>`${sur(x.s)[0]}، ${x.a===x.b?'آية '+ar(x.a):`الآيات ${ar(x.a)} إلى ${ar(x.b)}`}`;

/* ---------- prayer times ---------- */
const PN={fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
const times=(d=new Date())=>{const p=adhan.CalculationMethod.Egyptian();for(const k in S.adj)p.adjustments[k]=+S.adj[k]||0;const t=new adhan.PrayerTimes(new adhan.Coordinates(S.place[1],S.place[2]),d,p);return Object.keys(PN).map(k=>[k,t[k]])};
const nextPrayer=()=>{const n=new Date(),t=times().filter(x=>x[0]!=='sunrise'&&x[1]>n)[0];if(t)return t;const m=new Date();m.setHours(12);m.setDate(m.getDate()+1);return times(m)[0]};
const hm=d=>d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const phase=()=>{const n=new Date(),t=Object.fromEntries(times());return n<t.fajr||n>=t.isha?'night':n<t.sunrise?'dawn':n<t.asr?'day':n<t.maghrib?'late':'dusk'};
const SKY={night:['#061a33','#12505f','#e9edd8'],dawn:['#26406f','#d98a83','#ffe2b8'],day:['#1b7fa6','#8fd3d8','#fff6cf'],late:['#2b7a98','#e8b27a','#fff0c2'],dusk:['#2a2a5e','#d9594c','#ffd09a']};
const scene=()=>{const p=phase(),[a,b,c]=SKY[p],nt=p==='night',sun={night:[62,150],dawn:[60,262],day:[62,140],late:[60,190],dusk:[60,262]}[p],wall=nt?'#0b2d38':'#e9e2d2',sh=nt?'#082430':'#cbbfa8',dome=nt?'#0e4f4c':'#2f8f7b',ds=nt?'#0a3b3b':'#1f6f63',w=nt?'#f4c766':'#5d6a68';
 const arch=(x,y,s)=>`<path d="M${x} ${y}v${-9*s}q${4*s} ${-8*s} ${8*s} 0v${9*s}z" fill="${w}"/>`;
 return`<svg class="sky" viewBox="0 0 400 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path fill="url(#g)" d="M0 0h400v420H0z"/>
 ${nt?[[40,40],[150,30],[210,95],[330,50],[370,130],[120,120],[260,28],[20,170]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join(''):''}
 <circle cx="${sun[0]}" cy="${sun[1]}" r="24" fill="${c}"/>${nt?`<circle cx="${sun[0]+11}" cy="${sun[1]-6}" r="21" fill="#0a2740"/>`:''}
 <path d="M0 330q60-26 130-16t150-12 120 6v60H0z" fill="${ds}" opacity=".45"/>
 <g transform="translate(-172 0)"><path d="M302 366V178h20v188z" fill="${wall}"/><path d="M313 366V178h9v188z" fill="${sh}"/><path d="M297 214h30v9h-30zM299 178h26v6h-26z" fill="${sh}"/><path d="M301 178l11-46 11 46z" fill="${dome}"/><path d="M312 132l11 46h-9z" fill="${ds}"/><path d="M312 132v-12" stroke="${c}" stroke-width="2"/></g>
 <path d="M168 366v-72h118v72z" fill="${wall}"/><path d="M250 294h36v72h-36z" fill="${sh}"/><path d="M186 294v-14h82v14z" fill="${sh}"/><path d="M188 280c-4-44 24-58 39-66 15 8 43 22 39 66z" fill="${dome}"/><path d="M227 214c15 8 43 22 39 66h-22c4-34-4-54-17-66z" fill="${ds}"/><path d="M227 214v-14" stroke="${c}" stroke-width="2.5"/>
 ${[196,214,232].map(x=>arch(x,292,.8)).join('')}${[180,204,228,256].map(x=>arch(x,350,1.7)).join('')}
 <path d="M0 366v-34h26v-12h30v12h34v-20h40v20h38v34zM330 366v-40h34v14h36v26z" fill="${wall}"/><path d="M90 312h40v54H90zM364 340h36v26h-36z" fill="${sh}"/>${[12,40,66,102,142,340,378].map(x=>arch(x,358,1)).join('')}
 <path d="M0 362h400v58H0z" fill="${nt?'#0a3f4c':'#117382'}"/><path d="M0 362h400v9H0z" fill="${sh}"/><path d="M30 388h60M130 398h90M270 385h70M200 380h30M20 408h80M300 406h60" stroke="${c}" stroke-width="2" stroke-linecap="round" opacity=".5"/></svg>`};
const hijri=()=>{const d=new Date();d.setDate(d.getDate()+(+S.hijri||0));try{return new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric'}).format(d)}catch{return''}};
let bellAt=null,ctx;
addEventListener('pointerdown',()=>{try{ctx??=new(self.AudioContext||self.webkitAudioContext)();ctx.resume()}catch{}});
const chime=()=>{if(!ctx||playing)return;[523,659,784].forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.45;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+1.4);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+1.5)})};
let np,lastTick=Date.now(),lastDay=day();
const tick=()=>{const n=new Date();if(lastDay!==day()){lastDay=day();np=null;if(cur[0]==='home')render()}np??=nextPrayer();if(n>=np[1]){if(n-np[1]<20*6e4){bellAt=np[0];chime()}np=nextPrayer();if(cur[0]==='home')render();else if(bellAt)toast('حان وقت صلاة '+PN[bellAt])}
 const e=$('#left');if(e){const s=Math.max(0,Math.floor((np[1]-n)/1e3)),h=Math.floor(s/3600);e.textContent='بعد '+(h?h+':':'')+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){np=null;if(cur[0]==='home')render()}});

/* ---------- views ---------- */
const V={};
const head=(t,back)=>`<header class="top">${back?`<button class="icon" data-go="${back}" aria-label="رجوع">${ic('back')}</button>`:''}<h1>${t}</h1><button class="icon" data-go="settings" aria-label="الإعدادات">${ic('gear')}</button></header>`;
const adhToday=()=>{if(S.adh.d!==day())S.adh={d:day()};return S.adh};
const catLeft=c=>c[2].reduce((n,z,i)=>n+((adhToday()[c[0]]?.[i]||0)<z.n?1:0),0);
V.home=()=>{
 np=nextPrayer();const t=times(),w=today(),r=due(),h=new Date().getHours(),c=Z.find(x=>x[0]===(h>=14||h<3?'evening':'morning')),left=catLeft(c),st=streak();
 return`${bellAt?`<div class="alert" style="padding-top:calc(14px + env(safe-area-inset-top))"><span>حان وقت صلاة ${PN[bellAt]}</span><button data-do="bell">تم</button></div>`:''}
 <section class="hero" style="--s1:${SKY[phase()][0]}">${scene()}<div class="in"><div class="row"><div class="f">${esc(S.place[0])}<br><span style="font-size:14px">${new Date().toLocaleDateString('ar-u-nu-latn',{weekday:'long',day:'numeric',month:'long'})}<br>${hijri()}</span></div><button class="icon" data-go="qibla" aria-label="القبلة">${ic('compass')}</button><button class="icon" data-go="settings" aria-label="الإعدادات">${ic('gear')}</button></div>
 <p class="next">${PN[np[0]]} ${hm(np[1])}</p><p class="left" id="left">&nbsp;</p></div></section>
 <div class="times">${t.map(([k,d])=>`<div class="${k===np[0]&&np[1].getDate()===d.getDate()?'on':''}">${PN[k]}<b>${hm(d)}</b></div>`).join('')}</div>
 <section class="band stack"><div><p class="soft">${w?.ok?'تم ورد اليوم':'ورد اليوم'}</p><h2>${w?part(w):'اكتمل حفظ القرآن'}</h2></div>
 ${w?w.ok?`<div class="row"><button class="f" data-go="wird">مراجعة ورد اليوم</button><button class="sea f" data-do="more">ورد إضافي</button></div>`:`<button class="go wide" data-go="wird">${S.setup?'ابدأ الورد':'ابدأ: حدّد السور المحفوظة'}</button>`:''}
 <div><div class="dots" aria-label="أيام الأسبوع الأخير">${[-6,-5,-4,-3,-2,-1,0].map(i=>{const d=new Date();d.setDate(d.getDate()+i);return`<i class="${S.log[plus(i)]?'y':''}">${i?d.toLocaleDateString('ar',{weekday:'short'}):'اليوم'}</i>`}).join('')}</div>${st>1?`<p class="soft" style="margin-top:8px">${ar(st)} أيام متتالية</p>`:''}</div></section>
 ${r.length?`<section class="band m stack"><div><h2>مراجعة اليوم</h2><p class="soft">${r.map(part).slice(0,3).join('، ')}${r.length>3?' وغيرها':''}</p></div><button class="sea wide" data-go="review">ابدأ المراجعة</button></section>`:''}
 <section class="band ${r.length?'':'m'} row"><div class="f"><h2>${c[1]}</h2><p class="soft">${left?`بقي ${ar(left)} من ${ar(c[2].length)}`:'مكتملة اليوم'}</p></div><button data-go="zikr" data-v="${c[0]}">${left?'فتح':'عرض'}</button></section>`};

V.setup=()=>`${head('السور المحفوظة','wird')}<div class="pad stack"><p>علّم على السور التي تحفظها. لن تدخل في الورد، ولن يسألك التطبيق عنها.</p><div class="grid2">${[...Array(37)].map((_,i)=>114-i).concat(1).map(s=>`<label class="chk"><input type="checkbox" data-known="${s}" ${S.known[s]?'checked':''}>${sur(s)[0]}</label>`).join('')}</div>
 <details><summary>باقي السور</summary><div class="grid2">${[...Array(76)].map((_,i)=>i+2).map(s=>`<label class="chk"><input type="checkbox" data-known="${s}" ${S.known[s]?'checked':''}>${sur(s)[0]}</label>`).join('')}</div></details><button class="go wide" data-do="setupok">تم</button></div>`;

let hide=0,shown={};
const maskAy=(s,a)=>{const t=txt(s,a),k=s+':'+a;if(!hide||shown[k])return`<span data-t="${k}">${t}</span>`;return t.split(' ').map((w,i)=>hide===1&&i<1?w:`<span class="mask">${w}</span>`).join(' ')};
const study=(x,foot)=>{const a=[];for(let i=x.a;i<=x.b;i++)a.push(i);return`<div class="pad stack"><div class="seg" role="group" aria-label="إظهار النص">${['النص ظاهر','أول كلمة','مخفي'].map((t,i)=>`<button data-do="hide" data-v="${i}" aria-pressed="${hide===i}">${t}</button>`).join('')}</div>${hide?'<p class="soft">الضغط على الآية يكشفها ويخفيها.</p>':S.colors&&canHL?'<p class="soft">الضغط على أي كلمة يشرح حكم التجويد فيها.</p>':''}
 <div>${a.map(i=>`<div class="card q" style="text-align:start;text-align-last:auto"><span class="ay" data-a="${x.s}:${i}" data-m="1">${maskAy(x.s,i)} ${end(i)}</span></div>`).join('')}</div>
 <div class="row"><label class="f">القارئ<select id="rec" data-set="reciter">${Object.entries(RECITERS).map(([k,v])=>`<option value="${k}" ${k===S.reciter?'selected':''}>${v[0]}</option>`).join('')}</select></label><label style="width:104px">تكرار الآية<select id="reps" data-set="reps">${[1,3,5,7,10,20].map(n=>`<option value="${n}" ${n==S.reps?'selected':''}>${n}</option>`).join('')}</select></label></div>
 <label class="chk"><input type="checkbox" id="gap" data-set="gap" ${S.gap?'checked':''}>وقفة بعد كل آية لأردّد وراء القارئ</label>
 <button class="sea wide" data-do="drill">استمع وردّد</button>${foot}</div>`};
let xs; // part on screen
V.wird=()=>{if(!S.setup)return V.setup();const w=today();if(!w)return head('الحفظ')+'<p class="pad">اكتمل حفظ القرآن، تقبّل الله.</p>';xs=w;
 return`${head('الحفظ')}<div class="pad" style="padding-bottom:0"><p class="soft">${w.ok?'ورد اليوم، تم حفظه':'ورد اليوم'}</p><h2>${part(w)}</h2></div>${study(w,w.ok?`<div class="row"><button class="f" data-do="undo">تراجع عن «حفظته»</button><button class="go f" data-do="more">ورد إضافي</button></div>`:'<button class="go wide" data-do="learn">حفظته</button>')}
 <div class="band m stack"><div class="row"><h2 class="f">خطة الحفظ</h2><button data-go="setup">السور المحفوظة</button></div><div class="row"><label class="f">آيات كل يوم<select id="per" data-set="per">${[1,2,3,4,5,7,10,15,20].map(n=>`<option ${n==S.per?'selected':''}>${n}</option>`).join('')}</select></label><label class="f">الترتيب<select id="order" data-set="order"><option value="down" ${S.order==='down'?'selected':''}>من الناس</option><option value="up" ${S.order==='up'?'selected':''}>من البقرة</option></select></label></div>
 <label>أحفظ الآن سورة<select id="focus" data-set="focus"><option value="0">حسب الترتيب</option>${Q.surahs.map((s,i)=>`<option value="${i+1}" ${S.focus===i+1?'selected':''}>${s[0]}</option>`).join('')}</select></label>
 <p class="soft">عدد الآيات المحفوظة داخل التطبيق: ${ar(S.done.reduce((n,d)=>n+d.b-d.a+1,0))}</p></div>`};
let rv=null;
V.review=()=>{const l=due();rv=l[0];if(!rv)return`${head('المراجعة','home')}<div class="pad stack"><h2>لا توجد مراجعة باقية اليوم</h2><button class="sea" data-go="home">الرئيسية</button></div>`;xs=rv;
 return`${head('المراجعة','home')}<div class="pad" style="padding-bottom:0"><p class="soft">باقي ${ar(l.length)}</p><h2>${part(rv)}</h2></div>${study(rv,`<p>كيف كان الحفظ؟</p><div class="grid3"><button data-do="rate" data-v="0">نسيت</button><button data-do="rate" data-v="1">تردّدت</button><button class="go" data-do="rate" data-v="2">متقن</button></div>`)}`};

V.quran=()=>`${head('المصحف')}<div class="pad" style="padding-top:8px">${S.last?`<button class="sea wide" data-go="surah" data-v="${S.last}">متابعة القراءة: ${sur(+S.last.split(':')[0])[0]}</button>`:''}<input type="search" id="find" placeholder="ابحث عن سورة" aria-label="ابحث عن سورة" style="margin-top:12px"><div class="list" id="surahs">${Q.surahs.map((s,i)=>`<button data-go="surah" data-v="${i+1}" class="${S.known[i+1]?'ok':''}"><span class="no">${ar(i+1)}</span><span class="f">${s[0]}<br><span class="soft">${s[1]?'مكية':'مدنية'}، ${ar(s[2].length)} آية${S.known[i+1]?'، محفوظة':''}</span></span></button>`).join('')}</div></div>`;
V.surah=v=>{const[s,at]=String(v).split(':').map(Number);const P=Q.pages;let h='',pg=null;const cmp=(p,a)=>p[0]<s||(p[0]===s&&p[1]<=a);let pi=0;
 for(let a=1;a<=len(s);a++){while(pi+1<P.length&&cmp(P[pi+1],a))pi++;if(pi!==pg){h+=(pg===null?'':`</p><small>صفحة ${ar(pg+1)}</small></div>`)+'<div class="page"><p class="q">';pg=pi}h+=ayah(s,a)}
 return`${head(sur(s)[0],'quran')}<div class="row wrap" style="padding:4px 18px"><button class="sea" data-do="playfrom" data-v="${s}:1">سماع السورة</button><button data-do="colors" aria-pressed="${S.colors}">${S.colors?'إخفاء الألوان':'ألوان التجويد'}</button><button data-do="fs" data-v="2" aria-label="تكبير الخط">خط أكبر</button><button data-do="fs" data-v="-2" aria-label="تصغير الخط">خط أصغر</button></div>
 ${s>1&&s!==9?`<p class="bas">${txt(1,1)}</p>`:''}${h}</p><small>صفحة ${ar(pg+1)}</small></div><div class="pad row">${s>1?`<button class="f" data-go="surah" data-v="${s-1}">${sur(s-1)[0]}</button>`:''}${s<114?`<button class="f" data-go="surah" data-v="${s+1}">${sur(s+1)[0]}</button>`:''}</div>`};

const examples=(r,n=3)=>{const o=[],ri=Q.rules.indexOf(r),used=new Set;const scan=[1,...Array.from({length:37},(_,i)=>114-i),...Array.from({length:76},(_,i)=>77-i)];for(const s of scan)for(let a=1;a<=len(s);a++){const m=sur(s)[2][a-1][1];for(let i=0;i<m.length;i+=3)if(m[i+2]===ri){const t=txt(s,a),[x,y]=word(t,m[i],m[i+1]),w=t.slice(x,y);if(used.has(w))continue;used.add(w);o.push([s,a,w,m[i]-x,m[i+1]]);if(o.length>=n)return o;break}}return o};
V.tajweed=()=>`${head('التجويد')}<div class="pad stack"><div class="key">${Object.entries(COLORS).map(([k,v])=>`<span style="--c:var(--${k})">${v}</span>`).join('')}</div>${canHL?'':'<p>الألوان بحاجة إلى تحديث الآيفون لإصدار 17.2 أو أحدث. الشرح عند الضغط يعمل على كل الإصدارات.</p>'}<button class="go wide" data-go="quiz">تمرين: ما الحكم؟</button>
 <div>${LESSONS.map((l,i)=>`<details data-l="${i}"><summary>${l[0]}</summary><p>${l[1]}</p><div></div></details>`).join('')}</div></div>`;
const openLesson=d=>{const b=$('div',d);if(b.innerHTML)return;b.innerHTML=LESSONS[d.dataset.l][2].map(r=>`<div class="rule"><h3>${RULES[r].n}</h3><p>${RULES[r].d}</p>${RULES[r].l?`<p class="soft">الحروف: ${RULES[r].l}</p>`:''}${examples(r).map(([s,a,w,b,l])=>`<div class="ex"><button class="icon" data-do="play1" data-v="${s}:${a}" aria-label="سماع الآية">${ic('play')}</button><span class="w" data-pick="${b},${l}">${w}</span><span class="soft">${sur(s)[0]} ${ar(a)}</span></div>`).join('')}</div>`).join('');pick()};
let qz={n:0,ok:0};
const QR=['izhar','idgham-ghunnah','idgham-bila','iqlab','ikhfa','ikhfa-shafawi','idgham-shafawi','izhar-shafawi','ghunnah','madd-muttasil','madd-munfasil','madd-arid','madd-lazim','qalqalah','laam-shamsiyyah'];
const rnd=a=>a[Math.floor(Math.random()*a.length)],mix=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
V.quiz=()=>{if(!qz.q){const r=rnd(QR),e=rnd(examples(r,30)),here=new Set(marks(e[0],e[1]).filter(m=>{const t=txt(e[0],e[1]),i=t.indexOf(e[2]);return m[0]<i+e[2].length&&m[0]+m[1]>i}).map(m=>m[2]));qz.q={r,e,o:mix([r,...mix(QR.filter(x=>!here.has(x)&&RULES[x].n!==RULES[r].n)).slice(0,3)])}}
 const{r,e,o,a}=qz.q;return`${head('ما الحكم؟','tajweed')}<div class="pad stack"><p class="soft">${ar(qz.ok)} صحيحة من ${ar(qz.n)}</p><p style="font:46px/2.1 Hafs;text-align:center"><span data-pick="${e[3]},${e[4]}">${e[2]}</span></p><p class="soft" style="text-align:center">${sur(e[0])[0]}، آية ${ar(e[1])}</p>
 ${o.map(x=>`<button data-do="ans" data-v="${x}" ${a?'disabled':''} style="${a?x===r?'background:var(--ghunna);color:var(--bg)':x===a?'background:var(--hot);color:var(--onhot)':'':''}">${RULES[x].n}</button>`).join('')}
 ${a?`<div aria-live="polite"><h3>${a===r?'صحيح':'الجواب: '+RULES[r].n}</h3><p>${RULES[r].d}</p></div><div class="row"><button class="f" data-do="play1" data-v="${e[0]}:${e[1]}">سماع الآية</button><button class="go f" data-do="nextq">التالي</button></div>`:''}</div>`};

V.adhkar=()=>`${head('الأذكار والأدعية')}<div class="pad list">${Z.map(c=>{const l=catLeft(c);return`<button data-go="zikr" data-v="${c[0]}" class="${l?'':'ok'}"><span class="no">${l?ar(l):ic('check')}</span><span class="f">${c[1]}</span></button>`}).join('')}</div>`;
const zText=z=>z.q?`<p class="q" style="text-align:start;text-align-last:auto">${Array.from({length:z.q[2]-z.q[1]+1},(_,i)=>txt(z.q[0],z.q[1]+i)+' '+end(z.q[1]+i)).join(' ')}</p>`:`<p>${esc(z.t)}</p>`;
const zIn=(z,n)=>`${zText(z)}<div class="meta"><span>${[z.note,z.q?sur(z.q[0])[0]:'',z.src].filter(Boolean).map(esc).join('، ')}</span><span class="cnt">${n>=z.n?'تم':ar(z.n-n)}</span></div>`;
V.zikr=v=>{const c=Z.find(x=>x[0]===v)||Z[0],d=adhToday()[c[0]]||[];return`${head(c[1],'adhkar')}<p class="pad soft" style="padding-block:0 6px">الضغط على الذكر يعدّ مرة. <button style="min-height:44px;padding:4px 12px" data-do="zreset" data-v="${c[0]}">من البداية</button></p>${c[2].map((z,i)=>`<button class="zk ${(d[i]||0)>=z.n?'fin':''}" data-do="z" data-v="${c[0]}:${i}">${zIn(z,d[i]||0)}</button>`).join('')}`};

let heading=null,oriOn=false;
const qdir=()=>adhan.Qibla(new adhan.Coordinates(S.place[1],S.place[2]));
V.qibla=()=>{const b=qdir();return`${head('القبلة','home')}<div class="pad" style="text-align:center"><p id="qmsg" aria-live="polite">${oriOn?'حرّك التلفون ببطء وهو مسطّح':'اتجاه القبلة من '+esc(S.place[0])}</p>
 <svg class="dial" viewBox="-110 -110 220 220" role="img" aria-label="بوصلة القبلة"><g class="rose"><circle r="100" fill="var(--mist)"/><g stroke="var(--soft)" stroke-width="1.5">${[...Array(36)].map((_,i)=>`<path d="M0-98v${i%9?7:13}" transform="rotate(${i*10})"/>`).join('')}</g><g fill="var(--ink)" font-size="13" text-anchor="middle" font-family="Readex"><text y="-68">شمال</text><text x="68" y="5">شرق</text><text y="76">جنوب</text><text x="-68" y="5">غرب</text></g><g transform="rotate(${b})"><path d="M-5 0L-5-62H5V0z" fill="var(--hot)"/><path d="M0-94l-15 32h30z" fill="var(--hot)"/></g></g><g><path d="M-13-11h26v24h-26z" fill="#15191a"/><path d="M-13-5h26v5h-26z" fill="#e0b64a"/></g><path d="M0-109l-7 0 7 11 7-11z" fill="var(--ink)"/></svg>
 <p><b>${ar(Math.round(b))}°</b> من الشمال باتجاه عقارب الساعة</p><div class="stack" style="margin-top:16px">${oriOn?'':'<button class="go" data-do="compass">تشغيل البوصلة</button>'}<button data-do="gps">تحديد موقعي بدقة</button><p class="soft">البوصلة تتأثر بالمعادن والمغناطيس، مثل غطاء التلفون المغناطيسي أو السيارة. إذا كان الاتجاه غريبًا، حرّك التلفون على شكل ٨.</p></div></div>`};
let rot=0;
const onOri=e=>{let h=e.webkitCompassHeading;if(h==null){if(!e.absolute||e.alpha==null)return;h=360-e.alpha}heading=h;const g=$('.rose');if(!g)return;let d=((-h-rot)%360+540)%360-180;rot+=d;g.setAttribute('style',`transform:rotate(${rot}deg)`);const df=((qdir()-h)%360+540)%360-180,m=$('#qmsg');if(Math.abs(df)<=4){m.textContent='هذا اتجاه القبلة';m.className='ok-q'}else{m.textContent=`لفّ ${ar(Math.abs(Math.round(df)))}° ${df>0?'لليمين':'لليسار'}`;m.className=''}};
const compass=async()=>{try{if(self.DeviceOrientationEvent?.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return toast('البوصلة بحاجة إلى إذن الحركة والاتجاه');addEventListener('deviceorientationabsolute',onOri);addEventListener('deviceorientation',onOri);oriOn=true;render();setTimeout(()=>{if(heading==null){oriOn=false;if(cur[0]==='qibla')render();toast('لا توجد بوصلة في هذا الجهاز')}},3000)}catch{toast('تعذّر تشغيل البوصلة')}};
const gps=()=>{if(!navigator.geolocation)return toast('الموقع غير متاح');toast('جاري تحديد الموقع…');navigator.geolocation.getCurrentPosition(p=>{S.place=['موقعي',+p.coords.latitude.toFixed(4),+p.coords.longitude.toFixed(4)];save();np=null;render();toast('تم تحديد الموقع')},()=>toast('لم يُسمح بالموقع. يمكن اختيار بلد من الإعدادات.'),{timeout:12000})};

V.settings=()=>`${head('الإعدادات','home').replace(/<button class="icon" data-go="settings".*?<\/button>/s,'')}<div class="pad stack"><h2>المكان والمواقيت</h2><label>البلد<select id="place"><option value="-1">${PLACES.some(p=>p[0]===S.place[0])?'اختر':esc(S.place[0])}</option>${PLACES.map((p,i)=>`<option value="${i}" ${p[0]===S.place[0]?'selected':''}>${p[0]}</option>`).join('')}</select></label><button data-do="gps">استعمال موقعي</button>
 <p class="soft">الحساب بطريقة الهيئة المصرية (الفجر 19.5°، العشاء 17.5°). إذا اختلف وقت عن تقويم المسجد عندكم، يمكن تعديله هنا بالدقائق.</p><div class="grid3">${Object.keys(PN).map(k=>`<label>${PN[k]}<input type="number" inputmode="text" id="adj-${k}" data-adj="${k}" min="-60" max="60" value="${+S.adj[k]||0}"></label>`).join('')}</div>
 <label>تعديل التاريخ الهجري<select id="hijri" data-set="hijri">${[-2,-1,0,1,2].map(n=>`<option value="${n}" ${n==S.hijri?'selected':''}>${n>0?'+':''}${n} يوم</option>`).join('')}</select></label>
 <h2>الحفظ</h2><label class="chk"><input type="checkbox" id="review" data-set="review" ${S.review?'checked':''}>أضف سورة محفوظة من قبل لمراجعة كل يوم</label><label>تكرار الورد كاملًا في آخر الاستماع<select id="runs" data-set="runs">${[0,1,2,3,5].map(n=>`<option ${n==S.runs?'selected':''}>${n}</option>`).join('')}</select></label>
 <h2>نسخة احتياطية</h2><p class="soft">التقدّم محفوظ على هذا التلفون فقط. النسخة نصّ يمكن حفظه في الملاحظات.</p><div class="row"><button class="f" data-do="copy">نسخ التقدّم</button><button class="f" data-do="restore">استرجاع</button></div><textarea id="bk" rows="3" aria-label="نص النسخة الاحتياطية" placeholder="الصق النسخة هنا ثم اضغط استرجاع"></textarea>
 <h2>المصادر</h2><p class="soft">نص القرآن والخط: مجمع الملك فهد لطباعة المصحف الشريف (رواية حفص)، عبر quran.ws. علامات التجويد: quran.ws وtajweed.quranpedia.net، رخصة CC BY 4.0. التلاوات: everyayah.com. الأذكار: حصن المسلم، بيانات kazishariar برخصة CC BY 4.0، مع تصحيح أخطاء كتابة. المواقيت: مكتبة adhan.</p></div>`;

/* ---------- navigation ---------- */
const TABS=[['home','اليوم'],['wird','الحفظ'],['quran','المصحف'],['tajweed','التجويد'],['adhkar','الأذكار']];
const OF={review:'wird',setup:'wird',surah:'quran',quiz:'tajweed',zikr:'adhkar',qibla:'home',settings:'home'};
let cur=['home'];
const render=()=>{const y=scrollY;wipe();document.documentElement.style.setProperty('--fs',S.fs+'px');$('#view').innerHTML=(V[cur[0]]||V.home)(cur[1]);paint($('#view'));pick();$('#tabs').innerHTML=TABS.map(([k,n])=>`<button data-go="${k}" ${(OF[cur[0]]||cur[0])===k?'aria-current="page"':''}>${ic(k)}${n}</button>`).join('');scrollTo(0,y);mark();tick();save()};
const go=(v,x)=>{closeSheet();if(v!==cur[0]){hide=v==='review'?1:0;shown={}}if(list.length&&v!=='surah')stop();cur=[v,x];if(v==='quiz')qz={n:0,ok:0};if(v==='surah')S.last=String(x);render();scrollTo(0,0);const a=v==='surah'&&String(x).includes(':')&&$(`[data-a="${x}"]`);if(a)a.scrollIntoView({block:'center'});const h=v+(x?'='+x:'');if(location.hash.slice(1)!==h)history.pushState(null,'','#'+h)};
addEventListener('popstate',()=>{const[v,x]=location.hash.slice(1).split('=');cur=[V[v]?v:'home',x];closeSheet();stop();render();scrollTo(0,0)});

const DO={close:closeSheet,toggle,stop,compass,gps,
 play1:v=>{closeSheet();const[s,a]=v.split(':').map(Number);play([[s,a]])},
 playfrom:v=>{closeSheet();const[s,a]=v.split(':').map(Number);play(Array.from({length:len(s)-a+1},(_,i)=>[s,a+i]))},
 drill(){const l=[];for(let a=xs.a;a<=xs.b;a++)for(let r=1;r<=+S.reps;r++)l.push([xs.s,a,`التكرار ${ar(r)} من ${ar(S.reps)}`,S.gap]);if(xs.b>xs.a)for(let r=1;r<=+S.runs;r++)for(let a=xs.a;a<=xs.b;a++)l.push([xs.s,a,`الورد كاملًا، ${ar(r)} من ${ar(S.runs)}`]);play(l)},
 hide:v=>{hide=+v;shown={};render()},
 learn(){const w=S.cur;w.ok=true;S.done.push({s:w.s,a:w.a,b:w.b,iv:0,due:plus(STEP[0]),d:day()});S.log[day()]=(S.log[day()]||0)+1;stop();render();scrollTo(0,0);toast('تقبّل الله. المراجعة الأولى غدًا.')},
 undo(){const w=S.cur,i=S.done.findIndex(d=>d.s===w.s&&d.a===w.a&&d.b===w.b);if(i>=0)S.done.splice(i,1);w.ok=false;S.log[day()]=(S.log[day()]||1)-1;if(!S.log[day()])delete S.log[day()];render()},
 more(){S.cur=null;hide=0;shown={};go('wird')},
 rate:v=>{if(rv.old)S.oldDone=day();else{rv.iv=v==='0'?0:v==='1'?Math.max(0,rv.iv):Math.min(rv.iv+1,STEP.length-1);rv.due=plus(STEP[rv.iv]);rv.last=day()}shown={};hide=1;stop();render();scrollTo(0,0)},
 setupok(){S.setup=true;S.cur=S.cur?.ok?S.cur:null;go('wird')},
 bell(){bellAt=null;render()},
 colors(){S.colors=!S.colors;render()},fs:v=>{S.fs=Math.max(21,Math.min(47,S.fs+ +v));render()},
 ans:v=>{qz.q.a=v;qz.n++;if(v===qz.q.r)qz.ok++;render()},nextq(){qz.q=null;render()},
 z(v,b){const[c,i]=v.split(':'),z=Z.find(x=>x[0]===c)[2][i],d=adhToday();d[c]??=[];if((d[c][i]||0)<z.n)d[c][i]=(d[c][i]||0)+1;const n=d[c][i];$('.cnt',b).textContent=n>=z.n?'تم':ar(z.n-n);b.classList.toggle('fin',n>=z.n);save()},
 zreset:v=>{delete adhToday()[v];render()},
 copy(){const t=JSON.stringify(S);$('#bk').value=t;(navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>toast('تم النسخ'),()=>toast('النص ظاهر في الخانة، يمكن نسخه يدويًا'))},
 restore(){try{const o=JSON.parse($('#bk').value);if(!Array.isArray(o.done)||typeof o.known!=='object')throw 0;Object.assign(S,o);save();np=null;go('home');toast('تم الاسترجاع')}catch{toast('النص غير صحيح')}}};
document.addEventListener('click',e=>{
 const g=e.target.closest('[data-go]');if(g)return go(g.dataset.go,g.dataset.v);
 const d=e.target.closest('[data-do]');if(d)return DO[d.dataset.do](d.dataset.v,d);
 const a=e.target.closest('.ay');if(a){const k=a.dataset.a;if(a.dataset.m&&hide){shown[k]=!shown[k];return render()}const[s,n]=k.split(':').map(Number);if(cur[0]==='surah')S.last=k,save();ayahSheet(s,n,caret(e))}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.known){if(t.checked)S.known[d.known]=true;else delete S.known[d.known];save()}
 else if(d.adj){S.adj[d.adj]=Math.max(-60,Math.min(60,parseInt(t.value)||0));t.value=S.adj[d.adj];np=null;save()}
 else if(t.id==='place'){if(t.value>=0){S.place=PLACES[t.value];np=null;save()}}
 else if(d.set){S[d.set]=t.type==='checkbox'?t.checked:/^-?\d+$/.test(t.value)?+t.value:t.value;save();if(['per','order','focus'].includes(d.set)){if(S.cur&&!S.cur.ok)S.cur=null;render()}else if(d.set==='reciter'&&list.length)stop()}});
document.addEventListener('input',e=>{if(e.target.id!=='find')return;const n=s=>s.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي'),v=n(e.target.value.trim());$$('#surahs button').forEach((b,i)=>b.hidden=!n(Q.surahs[i][0]).includes(v)&&String(i+1)!==v)});
document.addEventListener('toggle',e=>{if(e.target.matches?.('[data-l][open]'))openLesson(e.target)},true);

/* ---------- start ---------- */
(async()=>{try{[Q,Z]=await Promise.all(['data/quran.json','data/adhkar.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()})))}catch{$('#view').innerHTML='<div class="wait stack"><p>تعذّر تحميل البيانات. تأكد من الإنترنت.</p><button onclick="location.reload()">إعادة المحاولة</button></div>';return}
 const[v,x]=location.hash.slice(1).split('=');cur=[V[v]?v:'home',x];render();setInterval(tick,1000);
 navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
}
