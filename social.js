/* ================= つうしん（ソーシャル） ================= */
const STAMPS=['あそびにきたよ！','また あそぼうね','いいおへやだね！','おみやげ どうぞ','みっくちゅ しよ？','げんき？','おやすみ〜','ありがとう！','💗','🎉','🌰','✨'];
const TREASURE={forest:{i:'🍁',n:'もみじ'},lake:{i:'🐚',n:'かいがら'},sky:{i:'☁️',n:'わたぐも'}};
const SEASON_ITEMS={winter:'snowman',spring:'sakuratree',summer:'furin',autumn:'pumpkin'};
const EVENTS=[
 {n:'どんぐり だいしゅうかく',d:'みんなで どんぐりを あつめよう',goal:2000,reward:'trophy'},
 {n:'もりの おまつり',d:'みんなで どんぐりを あつめて おまつりを ひらこう',goal:2000,reward:'tent'},
 {n:'いずみを つくろう',d:'どんぐりを あつめて もりに いずみを ほろう',goal:2000,reward:'fountain'},
 {n:'ひみつの いせき',d:'どんぐりを あつめて いせきを しらべよう',goal:2000,reward:'moai'},
];
SHOP.push(
 {id:'snowman',t:'deco',i:'⛄',n:'ゆきだるま（ふゆ げんてい）',p:15,d:'ふゆだけ かえる',x:14,y:30,season:'winter'},
 {id:'sakuratree',t:'deco',i:'🌸',n:'さくらの えだ（はる げんてい）',p:15,d:'はるだけ かえる',x:14,y:30,season:'spring'},
 {id:'furin',t:'deco',i:'🎐',n:'ふうりん（なつ げんてい）',p:15,d:'なつだけ かえる',x:14,y:30,season:'summer'},
 {id:'pumpkin',t:'deco',i:'🎃',n:'かぼちゃ（あき げんてい）',p:15,d:'あきだけ かえる',x:14,y:30,season:'autumn'},
 {id:'rainbowobj',t:'deco',i:'🌈',n:'にじの オブジェ',p:0,d:'3つの たからもので もらえる',x:50,y:36,hidden:true},
 {id:'trophy',t:'deco',i:'🏆',n:'トロフィー',p:0,d:'イベントの ごほうび',x:30,y:34,hidden:true},
 {id:'tent',t:'deco',i:'🎪',n:'おまつりテント',p:0,d:'イベントの ごほうび',x:30,y:34,hidden:true},
 {id:'fountain',t:'deco',i:'⛲',n:'ふんすい',p:0,d:'イベントの ごほうび',x:30,y:34,hidden:true},
 {id:'moai',t:'deco',i:'🗿',n:'いせきの せきぞう',p:0,d:'イベントの ごほうび',x:30,y:34,hidden:true},
);
const season=()=>{const m=new Date().getMonth()+1;return m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn'};
const weekId=()=>{const d=new Date();const t=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());const w=Math.floor((t/DAY+3)/7);return 'w'+w};
const weekEvent=()=>EVENTS[parseInt(weekId().slice(1))%EVENTS.length];
const today=()=>new Date().toDateString();
const NG=['しね','ころす','ばか','あほ','うんこ','ちんこ','まんこ','きもい','fuck','shit','sex','http','www','line','@'];
function ngClean(s){s=String(s||'').slice(0,8);const l=s.toLowerCase();if(NG.some(w=>l.includes(w))||/\d{4,}/.test(s))return '＊＊＊';return s}
const N=()=>S.net;
function netMig(s){s.net??={};const n=s.net;n.pid??=('p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8));n.friends??={};n.handled??=[];n.diary??=[];n.foot??=[];n.bestCatch??=0;n.evClaimed??={};n.likesGiven??={};n.visitDay??={};n.giftDay??='';n.giftCnt??=0;n.treasure??={};n.evMine??={};s.tangle??=0;return s}

/* ---------- 公開プロフィール ---------- */
let pubT=0,pubTimer=null;
function profile(){return{dead:!!S.dead,pid:N().pid,name:ngClean(S.name),code:NET.code,stage:S.stage,key:curKey(),hue:S.hue,rainbow:!!S.rainbow,field:S.field,gen:S.gen,maxGen:S.gen,placed:S.placed.slice(0,12),adult:stg().k==='final',form:S.form||'',zukan:S.seen.length,genes:S.genes||null,wear:S.wear||{},bestCatch:N().bestCatch||0,sleeping:!!S.sleeping}}
let pubSig='';
function publishSoon(force){if(!NET.ready||!S)return;const now=Date.now();const sig=[!!S.dead,curKey(),S.hue,S.rainbow,S.field,S.placed.join(),S.name,S.gen,S.sleeping,JSON.stringify(S.genes),JSON.stringify(S.wear)].join('|');if(sig!==pubSig){pubSig=sig;force=true}clearTimeout(pubTimer);if(force||now-pubT>60000){pubT=now;NET.publish(profile()).catch(e=>console.warn(e))}else pubTimer=setTimeout(()=>publishSoon(true),60000-(now-pubT))}
let evBuf=0,evTimer=null;
function gainAcorn(n){S.acorns+=n;S.stats.acorn=(S.stats.acorn||0)+n;N().evMine[weekId()]=(N().evMine[weekId()]||0)+n;evBuf+=n;if(NET.ready&&!evTimer)evTimer=setTimeout(()=>{const b=Math.min(60,evBuf);evBuf=0;evTimer=null;NET.eventAdd(weekId(),b).catch(()=>{})},20000)}
function diary(t){N().diary.unshift({t,at:Date.now()});N().diary=N().diary.slice(0,40)}
function netOk(){if(!NET.ready){toast('つうしん できないよ'+(NET.err?'（'+NET.err+'）':''));return false}return true}

/* ---------- 受信箱 ---------- */
let INBOX=[];
function onInbox(list){
  INBOX=list;let changed=false;
  for(const m of list.slice().reverse()){
    if(N().handled.includes(m.id))continue;
    const fn=ngClean(m.fromName||'だれか');
    if(m.type==='visit'){N().handled.push(m.id);changed=true;addNetLove(m.from,m.auto?5:10);N().foot.unshift({id:m.id,name:fn,stamp:m.stamp||'',at:m.at});N().foot=N().foot.slice(0,6);diary(`${fn} が あそびにきた${m.stamp?'「'+m.stamp+'」':''}`);toast(`🐾 ${fn} が あそびにきたよ`);beep([988,784])}
    else if(m.type==='letter'){N().handled.push(m.id);changed=true;if(m.date)addDateMemory(m,fn);if(m.dateOk)dateAccepted(m,fn);if(m.prank)applyPrank(m,fn);if(m.birth&&!(N().birthQ||[]).some(x=>x.id===m.id)){(N().birthQ??=[]).push({id:m.id,from:m.from,fromName:m.fromName,key:m.key,hue:m.hue,rainbow:m.rainbow,genes:m.genes,wear:m.wear,partner:m.partner,gen:m.gen});N().birthQ=N().birthQ.slice(-10);diary(`🎉 ${fn} に こどもが うまれた`)}if(m.acorn){const n=Math.min(10,m.acorn|0);S.acorns+=n;diary(`${fn} から おいわいの どんぐり ${n}こ`)}if(m.dateNo){toast(`💔 ${fn} は いま デートに いけないみたい`);diary(`${fn} に デートを ことわられた…`)}N().foot.unshift({id:m.id,name:fn,stamp:m.stamp||'',at:m.at});N().foot=N().foot.slice(0,6);toast(`💌 ${fn}「${m.stamp}」`)}
    else if(m.type==='gift'){N().handled.push(m.id);changed=true;receiveGift(m.item,fn);addNetLove(m.from,5)}
    else if(m.type==='friendOk'){N().handled.push(m.id);changed=true;addFriend(m.from,m.fromName,m.fromCode);toast(`🤝 ${fn} と ともだちに なった！`);diary(`${fn} と ともだちに なった`)}
    else if(m.type==='like'){N().handled.push(m.id);changed=true;toast(`👍 ${fn} が いいね してくれた`)}
    else if(m.type==='breedRes'){N().handled.push(m.id);changed=true;applyBreedRes(m)}
    else if(m.type==='moved'){N().handled.push(m.id);changed=true;const o=N().friends[m.oldUid];if(o){N().friends[m.from]={...o,code:m.fromCode||o.code};delete N().friends[m.oldUid];toast(`📦 ${fn} が ひっこしてきたよ`)}}
    else if(m.type==='death'&&!N().notedDeath?.includes(m.id)){(N().notedDeath??=[]).push(m.id);N().notedDeath=N().notedDeath.slice(-50);changed=true;const f=N().friends[m.from];if(f){f.lost=(f.lost||0)+1;f.dead=Date.now()}diary(`🕊 ${fn}（${m.form||'もふもふ'}）が いのちを おえた…`);toast(`🕊 ${fn} から かなしい おしらせが とどいたよ`)}
    else if(m.type==='unfriend'){N().handled.push(m.id);changed=true;delete N().friends[m.from]}
  }
  N().handled=N().handled.slice(-300);
  if(changed){save();render()}
  updMail();
}
function pending(){return INBOX.filter(m=>['friendReq','breedReq','invite','death'].includes(m.type)&&!N().handled.includes(m.id)&&!(m.type==='invite'&&Date.now()-m.at>5*MIN))}
function updMail(){const n=pending().length+(N().birthQ||[]).length;const e=$('#mail');if(!e)return;e.style.display=NET.ready?'inline':'none';e.textContent=n?`📬${n}`:'📭'}
function mailbox(){
  if(!netOk())return;
  const desc=m=>{const fn=ngClean(m.fromName||'だれか');return({friendReq:`🤝 ${fn} から ともだち しんせい`,breedReq:`🧶 ${fn} から みっくちゅの おさそい`,invite:m.kind==='date'?`💕 ${fn} から デートの おさそい`:`🎮 ${fn} から「${GAME_N[m.game]||'ゲーム'}」の おさそい`,visit:`🐾 ${fn} が あそびにきた${m.stamp?'「'+esc(m.stamp)+'」':''}`,letter:`💌 ${fn}「${esc(m.stamp)}」`,gift:`🎁 ${fn} から ${giftName(m.item)}`,friendOk:`🤝 ${fn} と ともだちに なった`,like:`👍 ${fn} が いいね`,breedRes:`🧶 ${fn} と みっくちゅ`,unfriend:`👋 ${fn}`,death:`🕊 ${fn} から かなしい おしらせ`})[m.type]||m.type};
  const pend=pending();
  const opts=[...(N().birthQ||[]).map(m=>({i:'🎉',t:`🎉 ${ngClean(m.fromName||'だれか')} から うれしい おしらせ`,s:'タップして よむ',f:()=>readBirth(m)})),...pend.map(m=>m.type==='death'?{i:'🕊',t:desc(m),s:'タップして よむ',f:()=>readDeath(m)}:{i:'📩',t:desc(m),s:'タップして へんじ',f:()=>answerReq(m)})];
  const log=INBOX.filter(m=>!pend.includes(m)).slice(0,15).map(m=>`<div class="fl" style="font-size:12px">${desc(m)}<small style="margin-left:auto;font-size:10px">${new Date(m.at).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'})}</small></div>`).join('');
  menu('📬 ゆうびんばこ',(opts.length?'':'<p>へんじが ひつような おてがみは ないよ</p>')+(log?'<div class="menuScroll" style="max-height:34vh;display:block">'+log+'</div>':''),[...opts,{i:'🗑',t:'よんだ おてがみを けす',f:()=>{INBOX.filter(m=>N().handled.includes(m.id)).forEach(m=>NET.delMsg(m.id));toast('けしたよ')}},{i:'👌',t:'とじる'}]);
}
function answerReq(m){
  const fn=ngClean(m.fromName||'だれか');const done=()=>{N().handled.push(m.id);save();updMail();NET.delMsg(m.id).catch(()=>{})};
  if(m.type==='friendReq')menu('🤝 ともだち しんせい',`<b>${fn}</b>（コード ${esc(m.fromCode||'')}）から ともだち しんせいが きたよ。`,[
    {i:'⭕',t:'ともだちに なる',f:()=>{addFriend(m.from,m.fromName,m.fromCode);NET.send(m.from,{type:'friendOk',fromName:ngClean(S.name),fromCode:NET.code});done();toast(`🤝 ${fn} と ともだちに なった！`);diary(`${fn} と ともだちに なった`);save()}},
    {i:'❌',t:'ことわる',f:done}]);
  if(m.type==='breedReq'){
    const ok=stg().k==='final'&&!isEgg()&&!weakLv();
    menu('🧶 みっくちゅの おさそい',`<b>${fn}</b>（${colorName(m)}の ${FINALS[m.form]?.n||'もふもふ'}）が みっくちゅ しようと いっているよ。<br><small>${ok?`うけると あたらしい 玉が うまれて、${esc(S.name)} は もりへ たびだちます。<br>あいしょうが わるいと しっぱいして けが からまることも…`:'おとなの すがたに なってから うけられるよ'}</small>`,[
      ...(ok?[{i:'🧶',t:'みっくちゅ する',f:()=>{done();resolveBreed(m)}}]:[]),{i:'❌',t:ok?'ことわる':'とじる',f:ok?done:null}]);
  }
  if(m.type==='invite'&&m.kind==='date'){const sp=DATES.find(d=>d.id===m.spot)||DATES[0];const why=dateWhy('u:'+m.from,true);const old=Date.now()-(m.at||Date.now())>DAY;
    menu('💕 デートの おさそい',`<div class="gImg" id="dInvImg" style="position:relative;background:url(${IMG[sp.img]}) center/cover;border-radius:12px;aspect-ratio:9/12"><div id="dInvMofu" style="position:absolute;width:56%;left:22%;bottom:8%"></div></div><b>${fn}</b> が <b>${sp.i} ${sp.n}</b> に<br>デートに さそってくれたよ！${old?'<br><small>（きのうより まえの おさそいだよ）</small>':''}${why?`<br><small>${why}</small>`:''}`,[
      ...(why?[]:[{i:'💕',t:'いく',f:()=>{done();acceptDate(m,sp,fn)}}]),
      {i:'❌',t:'ことわる',f:()=>{done();NET.send(m.from,{type:'letter',fromName:ngClean(S.name),stamp:'🙇 ごめんね また こんど',dateNo:1}).catch(()=>{})}},
      ...(why?[{i:'⏳',t:'あとで',f:null}]:[])]);
    if(m.look)drawMofu($('#dInvMofu'),m.look);return}
  if(m.type==='invite')menu('🎮 あそびの おさそい',`<b>${fn}</b> が「${GAME_N[m.game]}」に さそってくれたよ！`,[
    {i:'▶️',t:'あそぶ',f:()=>{done();joinRoom(m.room,m.game,m.from,fn)}},{i:'❌',t:'ことわる',f:done}]);
}

/* ---------- デート ＆ ふたりの おもいで ---------- */
const DATES=[
 {id:'cafe',  n:'もりの カフェ',  img:'d_cafe',  i:'☕',lines:['ケーキ はんぶんこ しよ','ココア あったかいね','また こようね']},
 {id:'cinema',n:'えいがかん',    img:'d_cinema',i:'🎬',lines:['ポップコーン どうぞ','どきどき したね…！','さいごで ないちゃった']},
 {id:'park',  n:'ゆうえんち',    img:'d_park',  i:'🎡',lines:['かんらんしゃ のろう！','わたあめ ふわふわ','ゆうやけ きれいだね']},
 {id:'aqua',  n:'すいぞくかん',  img:'d_aqua',  i:'🐠',lines:['クラゲ きれい…','おさかな いっぱい！','くじら おおきいね']},
 {id:'fes',   n:'なつまつり',    img:'d_fes',   i:'🎆',lines:['はなび あがった！','たこやき たべよう','また らいねんも こようね']},
 {id:'hill',  n:'ほしぞらの おか',img:'d_hill',  i:'🌙',lines:['ながれぼし！','ほたるが ひかってる','ずっと いっしょに いようね']}];
const DATE_CD=60*MIN;
function myLook(){const p=profile();return{name:p.name,key:p.key,hue:p.hue,rainbow:p.rainbow,genes:p.genes,wear:p.wear,stage:p.stage}}
function dateWhy(key,incoming){
  if(S.dead||isEgg()||S.stage<3)return 'ベビーモフ いじょうに なったら デートできるよ';
  if(S.sleeping)return 'いまは ねているよ';
  if(S.sick)return 'びょうきが なおってからに しよう';
  if(S.energy<15)return 'つかれていて でかけられないよ…';
  if(!incoming){const t=(N().dateAt??={})[key]||0;if(Date.now()-t<DATE_CD)return `さっき さそったよ。あと ${Math.ceil((DATE_CD-(Date.now()-t))/MIN)}ふん まってね`}
  return '';
}
function dateCheck(key,incoming){if(!incoming&&busy())return false;const w=dateWhy(key,incoming);if(w){toast(w);return false}return true}
function datePick(partner){
  if(!dateCheck(partner.key))return;
  menu('💕 どこへ いく？',`<b>${esc(partner.name)}</b> と デートに いこう！<br><small>げんきを すこし つかうよ</small>`,[
    ...DATES.map(d=>({i:d.i,t:d.n,f:()=>partner.uid?sendDateInvite(d,partner):playDate(d,partner)})),{i:'✖️',t:'やめる'}]);
}
function dateLayer(){let v=$('#dateView');if(!v){v=document.createElement('div');v.id='dateView';v.style.cssText='position:fixed;inset:0;z-index:60;display:none;background:#000 center/cover no-repeat;overflow:hidden';$('#app').appendChild(v)}return v}
function dateScene(v,spot,me,you,still){
  v.style.backgroundImage=`url(${IMG[spot.img]})`;v.style.display='block';
  v.innerHTML=`<div class="dm" id="dmMe" style="position:absolute;width:30%;bottom:17%;left:${still?'22%':'-35%'};transition:left 1.6s ease-out"></div>
  <div class="dm" id="dmYou" style="position:absolute;width:30%;bottom:17%;left:${still?'50%':'105%'};transition:left 1.6s ease-out"></div>
  <div id="dHearts" style="position:absolute;inset:0;pointer-events:none"></div>
  <div id="dCap" style="position:absolute;left:50%;top:7%;transform:translateX(-50%);background:#fff8ecee;border-radius:16px;padding:8px 16px;font-weight:800;color:#4a2e1c;font-size:15px;white-space:nowrap;box-shadow:0 3px 0 #c99a63">${spot.i} ${spot.n}</div>
  <div id="dSay" style="position:absolute;left:50%;bottom:44%;transform:translateX(-50%);background:#fff;border-radius:14px;padding:6px 12px;font-weight:800;font-size:14px;color:#4a2e1c;opacity:0;transition:opacity .3s;white-space:nowrap"></div>
  <div id="dBtns" style="position:absolute;left:0;right:0;bottom:4%;display:flex;flex-direction:column;gap:8px;align-items:center"></div>`;
  drawMofu($('#dmMe'),me);drawMofu($('#dmYou'),you);
  $('#dmYou').style.transform='scaleX(-1)';
  if(!still)requestAnimationFrame(()=>requestAnimationFrame(()=>{$('#dmMe').style.left='22%';$('#dmYou').style.left='50%'}));
}
function dateHearts(n){const h=$('#dHearts');if(!h)return;for(let i=0;i<n;i++)setTimeout(()=>{const e=document.createElement('div');e.textContent=pick(['💕','💗','💞','✨']);e.style.cssText=`position:absolute;left:${rnd(25,70)}%;bottom:30%;font-size:${rnd(18,30)}px;transition:transform 2.4s ease-out,opacity 2.4s;opacity:1`;h.appendChild(e);requestAnimationFrame(()=>{e.style.transform=`translateY(-${rnd(120,260)}px)`;e.style.opacity=0});setTimeout(()=>e.remove(),2600)},i*220)}
function sendDateInvite(spot,partner){
  if(!netOk()||!dateCheck(partner.key))return;
  (N().dateAt??={})[partner.key]=Date.now();save();
  NET.send(partner.uid,{type:'invite',kind:'date',spot:spot.id,fromName:ngClean(S.name),look:myLook()}).then(()=>{toast(`💌 ${partner.name} に ${spot.n}デートの おさそいを おくったよ`);diary(`${partner.name} を ${spot.n}デートに さそった`)},()=>{N().dateAt[partner.key]=0;toast('おくれなかった…')});
}
function acceptDate(m,sp,fn){
  NET.send(m.from,{type:'letter',fromName:ngClean(S.name),stamp:`💕 ${sp.n} いこう！`.slice(0,20),dateOk:{spot:sp.id,look:myLook()}}).catch(()=>{});
  playDate(sp,{name:fn,key:'u:'+m.from,uid:m.from,look:m.look||{key:'kids'},incoming:true});
}
function dateAccepted(m,fn){
  const sp=DATES.find(d=>d.id===m.dateOk.spot);if(!sp)return;
  diary(`💕 ${fn} が デートに きてくれた`);
  const go=()=>{if(dateWhy('u:'+m.from,true)){addDateMemory({id:m.id,from:m.from,at:m.at,date:{spot:sp.id,look:m.dateOk.look}},fn);save();toast(`💕 ${fn} と ${sp.n}デート！ おもいでに のこしたよ`);return}playDate(sp,{name:fn,key:'u:'+m.from,uid:m.from,look:{...m.dateOk.look,name:fn},incoming:true})};
  if(busy()||document.querySelector('.panel.on')||$('#dateView')?.style.display==='block'){toast(`💕 ${fn} が デートに きてくれた！`);setTimeout(()=>{if(!busy())go()},2500)}else go();
}
function playDate(spot,partner){
  if(!dateCheck(partner.key,partner.incoming))return;
  (N().dateAt??={})[partner.key]=Date.now();
  S.energy=clamp(S.energy-10);S.mood=clamp(S.mood+15);addW(15);
  if(partner.uid)addNetLove(partner.uid,8);else if(partner.npc)S.friends[partner.npc]=Math.min(100,(S.friends[partner.npc]||0)+10);
  save();
  const v=dateLayer(),me=myLook();dateScene(v,spot,me,partner.look,false);beep([659,784,988]);
  let k=0;const say=()=>{const d=$('#dSay');if(!d)return;d.textContent=spot.lines[k%spot.lines.length];d.style.opacity=1;dateHearts(4);k++};
  setTimeout(say,1800);setTimeout(say,3600);setTimeout(say,5400);
  setTimeout(()=>{const b=$('#dBtns');if(!b)return;
    b.innerHTML=`<button id="dSnap" style="padding:12px 22px;border-radius:14px;font-weight:800;font-size:15px;background:#fff8ec;box-shadow:0 4px 0 #b8875a">📸 きねんしゃしんを とる</button>`;
    $('#dSnap').onclick=()=>{
      const mem={id:Date.now().toString(36),spot:spot.id,at:Date.now(),me,you:{...partner.look,name:partner.name}};
      (N().album??=[]).unshift(mem);N().album=N().album.slice(0,60);
      diary(`💕 ${partner.name} と ${spot.n}で デートした`);
      save();v.style.filter='brightness(2.2)';setTimeout(()=>v.style.filter='',180);beep([1200]);
      b.innerHTML=`<div style="background:#fff8ecee;border-radius:12px;padding:6px 12px;font-weight:800;font-size:13px">📸 ふたりの おもいでに のこしたよ</div><button id="dHome" style="padding:12px 22px;border-radius:14px;font-weight:800;font-size:15px;background:#fff8ec;box-shadow:0 4px 0 #b8875a">🏡 おうちに かえる</button>`;
      $('#dHome').onclick=()=>{v.style.display='none';v.innerHTML='';render()};
    }},6600);
}
function addDateMemory(m,fn){const sp=DATES.find(d=>d.id===m.date.spot);if(!sp)return;(N().album??=[]).unshift({id:m.id,spot:sp.id,at:m.at||Date.now(),me:myLook(),you:{...m.date.look,name:fn}});N().album=N().album.slice(0,60);addNetLove(m.from,4);diary(`💕 ${fn} と ${sp.n}で デートした`)}
function albumMenu(){
  const al=N().album||[];
  if(!al.length){menu('📸 ふたりの おもいで','<p>まだ おもいでが ないよ。<br>ともだちや もりの なかまを デートに さそってみよう！</p>',[{i:'👌',t:'とじる'}]);return}
  menu('📸 ふたりの おもいで',`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-height:52vh;overflow:auto">${al.map((m,i)=>{const sp=DATES.find(d=>d.id===m.spot)||DATES[0];return `<button data-al="${i}" style="position:relative;aspect-ratio:9/14;border-radius:10px;overflow:hidden;padding:0;background:url(${IMG[sp.img]}) center/cover"><div class="am" style="position:absolute;width:42%;left:8%;bottom:14%"></div><div class="ay" style="position:absolute;width:42%;left:48%;bottom:14%;transform:scaleX(-1)"></div><small style="position:absolute;left:0;right:0;bottom:0;background:#fff8ecdd;font-size:9px;font-weight:800">${esc(m.you.name||'')}</small></button>`}).join('')}</div>`,[{i:'👌',t:'とじる'}]);
  document.querySelectorAll('#menuText [data-al]').forEach(b=>{const m=al[+b.dataset.al];drawMofu(b.querySelector('.am'),m.me);drawMofu(b.querySelector('.ay'),m.you);b.onclick=()=>showMemory(m)});
}
function showMemory(m){
  const sp=DATES.find(d=>d.id===m.spot)||DATES[0],v=dateLayer();$('#pMenu').classList.remove('on');
  dateScene(v,sp,m.me,m.you,true);const d=new Date(m.at);
  $('#dCap').innerHTML=`${sp.i} ${sp.n}<br><small style="font-size:11px">${esc(m.me.name||'')} ＆ ${esc(m.you.name||'')}・${d.getMonth()+1}/${d.getDate()}</small>`;$('#dCap').style.textAlign='center';
  dateHearts(5);
  $('#dBtns').innerHTML=`<button id="dBack" style="padding:12px 22px;border-radius:14px;font-weight:800;font-size:15px;background:#fff8ec;box-shadow:0 4px 0 #b8875a">↩️ もどる</button>`;
  $('#dBack').onclick=()=>{v.style.display='none';v.innerHTML='';albumMenu()};
}

/* ---------- ふこうの おしらせ ---------- */
function notifyDeath(){
  const D=S.dead;if(!D)return;
  const msg={type:'death',fromName:ngClean(S.name),fromCode:NET.code||'',key:D.old.key,hue:D.old.hue||0,rainbow:!!D.old.rainbow,form:keyName(D.old.key),days:D.days,gen:D.old.gen||1,sick:!!D.sick};
  N().outbox=(N().outbox||[]).concat(Object.keys(N().friends).map(u=>({to:u,msg})));save();flushOutbox();
}
// みっくちゅ せいこう → ともだちみんなに うれしい おしらせ（type は letter を つかう）
function notifyBirth(P){if(!P)return;const fr=Object.keys(N().friends||{});if(!fr.length)return;
  const msg={type:'letter',birth:1,fromName:ngClean(P.name),fromCode:NET.code||'',key:P.key,hue:P.hue||0,rainbow:!!P.rainbow,genes:P.genes||{},wear:P.wear||{},partner:ngClean(P.partner||''),gen:(P.gen||1)+1,stamp:'🍼 こどもが うまれたよ！'};
  N().outbox=(N().outbox||[]).concat(fr.filter(u=>!N().friends[u]?.dead).map(u=>({to:u,msg})));save();flushOutbox()}
const BIRTH_WORDS=['おめでとう！🎉','すくすく そだってね🍼','かわいい こに なるね💕','こんど いっしょに あそぼうね🌸'];
function readBirth(m){const fn=ngClean(m.fromName||'だれか');
  const done=()=>{N().birthQ=(N().birthQ||[]).filter(x=>x.id!==m.id);save();updMail()};
  menu('🎉 うれしい おしらせ',`<div class="gImg" id="brImg" style="position:relative;margin:0 auto 6px"></div>ともだちの <b>${esc(fn)}</b> に${m.partner?`<br><b>${esc(m.partner)}</b> との`:''} こどもが うまれたよ！<br><small>${m.gen||2}だいめの たまごが ころん🥚</small>`,[
    {i:'💌',t:'おいわいの ことばを おくる',f:()=>menu('💌 おいわいの ことば','どの ことばを おくる？',[...BIRTH_WORDS.map(w=>({i:'💬',t:w,f:()=>{NET.send(m.from,{type:'letter',fromName:ngClean(S.name),stamp:w}).catch(()=>{});addNetLove(m.from,5);diary(`${fn} に おいわいを おくった`);toast('💌 おいわいを おくったよ');readBirth(m)}})),{i:'↩️',t:'もどる',f:()=>readBirth(m)}])},
    {i:'🌰',t:'おいわいの どんぐりを おくる',s:`いま 🌰${S.acorns}`,f:()=>menu('🌰 おいわいの どんぐり','いくつ おくる？',[...[3,5,10].map(n=>({i:'🌰',t:`${n}こ おくる`,f:()=>{if(S.acorns<n){toast('どんぐりが たりないよ');return}S.acorns-=n;NET.send(m.from,{type:'letter',fromName:ngClean(S.name),stamp:`🌰 おいわいの どんぐり ${n}こ`,acorn:n}).catch(()=>{});addNetLove(m.from,5);save();render();diary(`${fn} に おいわいの どんぐりを ${n}こ おくった`);toast(`🌰 ${n}こ おくったよ`);readBirth(m)}})),{i:'↩️',t:'もどる',f:()=>readBirth(m)}])},
    {i:'👌',t:'よんだ（とじる）',f:done}]);
  const im=document.createElement('div');im.style.cssText='width:70%;margin:0 auto';$('#brImg').appendChild(im);drawMofu(im,{key:m.key,hue:m.hue,rainbow:m.rainbow,genes:m.genes||{},wear:m.wear||{},stage:6});
  const e=document.createElement('img');e.style.cssText='position:absolute;width:34%;right:2%;bottom:0';setImg(e,IMG.egg,m.rainbow?0:(m.hue||0));$('#brImg').appendChild(e)}
function flushOutbox(){
  if(!NET.ready||!(N().outbox||[]).length)return;
  const q=N().outbox;N().outbox=[];save();
  for(const o of q)NET.send(o.to,o.msg).catch(()=>{N().outbox.push(o);save()});
}
function readDeath(m){
  const fn=ngClean(m.fromName||'だれか');
  const done=()=>{N().handled.push(m.id);save();updMail();NET.delMsg(m.id).catch(()=>{})};
  menu('🕊 かなしい おしらせ',`<div class="gImg" id="dthImg" style="position:relative;margin:0 auto 6px"></div>ともだちの <b>${fn}</b>（${esc(m.form||'もふもふ')}・${m.gen||1}だいめ）が、<br>${m.days||0}にちの いのちを おえました…<br><small>${m.sick?'びょうきが なおらなかった みたい':'さみしくて おなかが すいていた みたい'}</small>`,[
    {i:'💐',t:'おはなを そなえる',s:'おくやみの おてがみを おくるよ',f:()=>{NET.send(m.from,{type:'letter',fromName:ngClean(S.name),stamp:'💐 おはなを そなえたよ'}).catch(()=>{});addNetLove(m.from,5);diary(`${fn} に おはなを そなえた`);toast('💐 おはなを そなえたよ');done()}},
    {i:'🙏',t:'そっと とじる',f:done}]);
  const im=document.createElement('img');im.style.width='100%';im.src=IMG.grave;$('#dthImg').appendChild(im);
  const g=document.createElement('img');g.style.cssText='position:absolute;width:42%;right:-6%;top:-8%;opacity:.85';setImg(g,IMG.ghost,0);$('#dthImg').appendChild(g);
}

/* ---------- フレンド ---------- */
function addFriend(uid,name,code){if(uid===NET.uid)return;N().friends[uid]={name:ngClean(name),code:code||'',love:N().friends[uid]?.love||20,since:Date.now()};save()}
function addNetLove(uid,v){const f=N().friends[uid];if(f)f.love=Math.min(100,(f.love||0)+v)}
let fTab='net';
function friends(){
  const tabs=`<div class="shopTab"><button data-t="net" class="${fTab==='net'?'on':''}">🌐 ともだち</button><button data-t="npc" class="${fTab==='npc'?'on':''}">🌲 もりの なかま</button></div>`;
  if(fTab==='npc'){
    menu('💌 ともだち',tabs+'<div id="flist">'+FRIENDS.map(f=>`<button class="fl" data-npc="${f.id}" style="width:100%;flex-direction:row;justify-content:flex-start;align-items:center;gap:10px;text-align:left;padding:6px 10px"><img data-fid="${f.id}" alt=""><div>${f.n}<small>${love(f.id)?heartStr(love(f.id)):'まだ あったことがない'}</small></div></button>`).join('')+'</div><p style="font-size:11px">もりの なかまは ときどき ロッジに あそびにくるよ</p>',[{i:'👌',t:'とじる'}]);
    document.querySelectorAll('#flist img').forEach(el=>{const f=fr(el.dataset.fid);setImg(el,IMG[f.img],f.hue)});
    document.querySelectorAll('#flist [data-npc]').forEach(b=>b.onclick=()=>npcSheet(b.dataset.npc));
  }else{
    const fl=Object.entries(N().friends);
    const html=tabs+(NET.ready?`<div class="fl" style="justify-content:space-between">あなたの コード<b style="font-size:18px;letter-spacing:2px">${NET.code}</b><button id="cpCode" style="padding:6px 10px;font-size:11px">コピー</button></div>
      <div style="display:flex;gap:6px;margin-bottom:8px"><input id="addCode" maxlength="6" placeholder="ともだちの コード" style="margin:0;font-size:15px;text-transform:uppercase"><button id="addBtn" style="flex:none;padding:8px 12px;font-size:12px">しんせい</button></div>`:`<p>つうしん できません<br><small style="font-size:10px">${esc(NET.err||'')}</small></p>`)+
      (fl.length?'<div class="menuScroll" style="max-height:30vh">'+fl.map(([u,f])=>`<button data-u="${u}"><b class="fic">${f.dead?'🪦':'🧸'}</b><div>${esc(f.name)}<small>${f.dead?'てんごくへ いったよ…':heartStr(f.love||0)}</small></div></button>`).join('')+'</div>':'<p style="font-size:12px">コードを おしえあって ともだちに なろう！<br>🌳ひろば でも ともだちを さがせるよ</p>')+
      (NET.mode==='test'?'<p style="font-size:10px;color:#8a5a33">テスト通信モード：おなじ ブラウザの べつタブ（URLの さいごに #p2）と つうしん できます</p>':'');
    menu('💌 ともだち',html,[{i:'📸',t:'ふたりの おもいで',f:albumMenu},{i:'⚔️',t:'ライバル せんせき',f:rivalList},{i:'👌',t:'とじる'}]);
    const cp=$('#cpCode');if(cp)cp.onclick=()=>{try{navigator.clipboard.writeText(NET.code).then(()=>toast('コピーしたよ'),()=>toast(NET.code))}catch(e){toast(NET.code)}};
    const ab=$('#addBtn');if(ab)ab.onclick=()=>sendFriendReq(($('#addCode').value||'').trim().toUpperCase());
    $('#menuText').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>friendSheet(b.dataset.u));
    refreshFriendStatus();
  }
  $('#menuText').querySelectorAll('.shopTab [data-t]').forEach(b=>b.onclick=()=>{fTab=b.dataset.t;friends()});
}
// あいての モフが かわった（しんで うまれかわった・せだいが かわった）ら、こちらの ハートも 0 に もどす
function friendSeen(f,p){if(!f||!p)return false;let ch=false;
  const changed=(f.dead&&!p.dead)||(f.pgen!=null&&p.gen!=null&&p.gen!==f.pgen);
  if(changed&&(f.love||0)>0){f.love=0;ch=true;toast(`🥚 ${ngClean(p.name||f.name)} は あたらしい モフに なったよ（ハート 0 から）`)}
  if(p.gen!=null&&p.gen!==f.pgen){f.pgen=p.gen;ch=true}return ch}
async function refreshFriendStatus(){
  const ids=Object.keys(N().friends).slice(0,30);let ch=false;
  await Promise.all(ids.map(async u=>{let p=null;try{p=await Promise.race([NET.getProfile(u),new Promise(r=>setTimeout(()=>r(undefined),6000))])}catch(e){}
    if(p===undefined||!p)return;const f=N().friends[u];if(!f)return;if(friendSeen(f,p))ch=true;
    const d=p.dead?(f.dead||Date.now()):0;if(!!d!==!!f.dead){f.dead=d;ch=true}if(p.name&&!p.dead&&p.name!==f.name){f.name=ngClean(p.name);ch=true}
    const b=document.querySelector(`#menuText [data-u="${u}"]`);if(b){b.querySelector('.fic').textContent=f.dead?'🪦':'🧸';b.querySelector('small').textContent=f.dead?'てんごくへ いったよ…':heartStr(f.love||0)}}));
  if(ch)save();
}
async function sendFriendReq(code,uid){
  if(!netOk())return;
  try{
    const p=uid?await NET.getProfile(uid):await NET.findByCode(code);
    if(!p){toast('その コードの ひとは みつからないよ');return}
    if(p.uid===NET.uid){toast('それは じぶんの コードだよ');return}
    if(N().friends[p.uid]){toast('もう ともだちだよ');return}
    await NET.send(p.uid,{type:'friendReq',fromName:ngClean(S.name),fromCode:NET.code});toast(`📨 ${ngClean(p.name)} に しんせいを おくったよ`);
  }catch(e){toast('おくれなかった…')}
}
function npcSheet(id){
  const f=fr(id),lv=love(id),met=lv>0,cool=Date.now()-(S.npcCallAt||0)<60*MIN;
  const why=!met?'まだ あったことが ないよ。ときどき ロッジに くるのを まってね':S.visitor?'いま ほかの なかまが きているよ':!canVisit()?'いまは よべないよ（よる・ねている・びょうき など）':cool?'さっき よんだばかり。すこし まってね':'';
  menu(f.n,`<div class="gImg" id="npcImg"></div><b>${f.n}</b><div class="hearts">${met?heartStr(lv):'？？？'}</div><small>${why||'ロッジに あそびに よべるよ'}</small>`,[
    {i:'📣',t:'あそびに よぶ',dis:!!why,f:why?null:()=>{S.npcCallAt=Date.now();spawnVisitor(id)}},
    {i:'💕',t:'デートに さそう',dis:!met,s:met?'':'あったことが ある なかまと いけるよ',f:met?()=>datePick({name:f.n,key:'n:'+id,npc:id,look:{name:f.n,key:f.img,hue:f.hue}}):null},
    {i:'↩️',t:'もどる',f:()=>friends()},{i:'👌',t:'とじる'}]);
  const im=document.createElement('img');im.style.width='100%';setImg(im,IMG[f.img],f.hue);$('#npcImg').appendChild(im);
}
async function friendSheet(uid){
  const f=N().friends[uid];if(!f)return;
  menu(f.name+' と','<p>よみこみちゅう…</p>',[{i:'↩️',t:'もどる',f:()=>friends()}]);
  let p=null;try{p=await Promise.race([NET.getProfile(uid),new Promise(r=>setTimeout(()=>r(null),6000))])}catch(e){}
  if(p&&p.dead){f.dead=f.dead||Date.now();save();
    menu(f.name+' 🪦',`<div class="gImg" id="fsImg"><img src="${IMG.grave}" style="width:100%" alt=""></div><b>${esc(f.name)}</b> は てんごくへ いったよ…<br><small>あたらしい たまが うまれたら また あそべるよ</small>`,[
      {i:'💐',t:'おはなを そなえる',f:()=>{NET.send(uid,{type:'letter',fromName:ngClean(S.name),stamp:'💐 おはなを そなえたよ'}).catch(()=>{});toast('💐 おはなを そなえたよ')}},
      {i:'↩️',t:'もどる',f:()=>friends()}]);return}
  if(p)friendSeen(f,p);if(p&&!p.dead&&f.dead)f.dead=0;if(p)save();
  const adult=stg().k==='final', pAdult=p&&p.adult;
  const lv=f.love||0;
  const info=p?`<div class="gImg" id="fsImg"></div><b>${esc(ngClean(p.name))}</b>（${colorName(p)}の ${keyName(p.key)}）<br>${FIELDS[p.field]?.icon||''}${FIELDS[p.field]?.n||''}・${p.gen}せだい・最終ログイン ${agoText(p.lastSeen)}<div class="hearts">${heartStr(lv)}</div>${rivalLine(uid)?`<small>${rivalLine(uid)}</small>`:''}`:'<p>じょうほうが よめなかった</p>';
  menu(f.name+' と',info,[
    {i:'🏡',t:'あそびに いく',s:'あいての ロッジを たずねる',f:()=>p&&visit(p)},
    {i:'💕',t:'デートに さそう',s:'いっしょに おでかけして おもいでを つくる',f:()=>p&&datePick({name:f.name,key:'u:'+uid,uid,look:{name:p.name,key:p.key,hue:p.hue,rainbow:p.rainbow,genes:p.genes,wear:p.wear,stage:p.stage}})},
    {i:'🎁',t:'おくりもの',f:()=>giftMenu(uid)},
    {i:'😈',t:'いたずら',s:'らくがき・けだま・びっくりばこ',f:()=>prankMenu(uid,f.name)},
    {i:'💌',t:'スタンプを おくる',f:()=>stampMenu(uid,'letter')},
    {i:'🎮',t:'いっしょに あそぶ',s:'あいてが ゲームを ひらいている ときに',f:()=>inviteMenu(uid)},
    ...(adult&&pAdult&&lv>=100?[{i:'🧶',t:'みっくちゅに さそう',s:'あいてが うけると 玉が うまれる',f:()=>{NET.send(uid,{type:'breedReq',fromName:ngClean(S.name),hue:S.hue,rainbow:!!S.rainbow,form:S.form,genes:S.genes});toast('🧶 おさそいを おくったよ')}}]:[{i:'🧶',t:'みっくちゅ',s:'おたがい おとなで なかよし💗5つに なったら',dis:true}]),
    {i:'👋',t:'ともだちを やめる',f:()=>menu('ほんとうに やめる？',`${esc(f.name)} と ともだちを やめるよ`,[{i:'👋',t:'やめる',f:()=>{delete N().friends[uid];NET.send(uid,{type:'unfriend',fromName:ngClean(S.name)}).catch(()=>{});save();toast('ともだちを やめたよ')}},{i:'✖️',t:'もどる'}])},
    {i:'👌',t:'とじる'}]);
  if(p)drawMofu($('#fsImg'),p);
}
function agoText(t){if(!t)return '－';const m=Math.floor((Date.now()-t)/MIN);return m<5?'いま':m<60?m+'ふんまえ':m<1440?Math.floor(m/60)+'じかんまえ':Math.floor(m/1440)+'にちまえ'}
function stampMenu(uid,type,extra={}){
  menu('💌 スタンプを えらんでね','',[...STAMPS.map(s=>({i:'💬',t:s,f:()=>{NET.send(uid,{type,stamp:s,fromName:ngClean(S.name),...extra}).then(()=>toast('💌 おくったよ'),()=>toast('おくれなかった…'))}})),{i:'✖️',t:'やめる'}]);
}

/* ---------- おくりもの・たからもの ---------- */
function giftName(it){if(!it)return '？';if(it.kind==='acorn')return `🌰 どんぐり ${it.n}こ`;if(it.kind==='treasure')return `${TREASURE[it.id].i} ${TREASURE[it.id].n}`;const s=shopItem(it.id);return s?`${s.i} ${s.n}`:'？'}
function giftMenu(uid){
  if(N().giftDay!==today()){N().giftDay=today();N().giftCnt=0}
  if(N().giftCnt>=5){toast('おくりものは 1日 5かいまで');return}
  const send=(it,take)=>{take();N().giftCnt++;save();NET.send(uid,{type:'gift',item:it,fromName:ngClean(S.name)}).then(()=>{toast('🎁 '+giftName(it)+' を おくったよ');addNetLove(uid,5);save()},()=>toast('おくれなかった…'))};
  const o=[];
  if(S.acorns>=5)o.push({i:'🌰',t:'どんぐり 5こ',f:()=>send({kind:'acorn',n:5},()=>S.acorns-=5)});
  for(const id of ['soup','cake','medi'])if(S.inv[id]>0){const s=shopItem(id);o.push({i:s.i,t:s.n,s:`もってる ×${S.inv[id]}`,f:()=>send({kind:'inv',id},()=>S.inv[id]--)})}
  for(const k in TREASURE)if(N().treasure[k]>0)o.push({i:TREASURE[k].i,t:TREASURE[k].n,s:`もってる ×${N().treasure[k]}（${FIELDS[k].n}の たからもの）`,f:()=>send({kind:'treasure',id:k},()=>N().treasure[k]--)});
  menu('🎁 なにを おくる？',o.length?'':'<p>おくれる ものが ないよ</p>',[...o,{i:'✖️',t:'やめる'}]);
}
function receiveGift(it,fn){
  if(!it)return;
  if(it.kind==='acorn')S.acorns+=Math.min(10,it.n|0);
  else if(it.kind==='inv'&&shopItem(it.id))S.inv[it.id]=(S.inv[it.id]||0)+1;
  else if(it.kind==='treasure'&&TREASURE[it.id])addTreasure(it.id);
  toast(`🎁 ${fn} から ${giftName(it)}！`);diary(`${fn} から ${giftName(it)} を もらった`);beep([784,988,1319]);
}
function addTreasure(k){N().treasure[k]=(N().treasure[k]||0)+1;
  if(Object.keys(TREASURE).every(t=>N().treasure[t]>0)&&!S.owned.includes('rainbowobj')){S.owned.push('rainbowobj');S.placed.push('rainbowobj');setTimeout(()=>menu('🌈 たからものが そろった！','🍁 もみじ・🐚 かいがら・☁️ わたぐも が そろって、<b>にじの オブジェ</b> が ロッジに あらわれた！<br><small>にじいろの 玉が すこし うまれやすく なるよ</small>',[{i:'🎉',t:'やったね！'}]),500)}}

/* ---------- 訪問 ---------- */
let visiting=null;
function visit(p){
  visiting=p;const v=$('#visitView');
  const svg=$('#scene svg').cloneNode(true);svg.querySelectorAll('[id]').forEach(e=>{e.dataset.id=e.id;e.removeAttribute('id')});
  const show=(id,on)=>{const e=svg.querySelector(`[data-id="${id}"]`);if(e)e.style.display=on?'':'none'};
  show('vForest',p.field==='forest');show('vLake',p.field==='lake');show('vSky',p.field==='sky');
  const vf=svg.querySelector('[data-id="stars"]');if(vf)vf.setAttribute('opacity',isNight()?1:0);
  v.innerHTML=`<div class="vsc"></div><div class="vdeco">${bigDecorHTML(p.placed)}${(p.placed||[]).filter(id=>shopItem(id)?.t!=='big').map(id=>{const it=shopItem(id);return it?`<div class="dc" style="left:${it.x}%;bottom:${it.y}%">${it.i}</div>`:''}).join('')}</div>
   <div class="vpet" id="vPet"></div><div class="vme" id="vMe"></div>
   <div class="vtitle">🏡 ${esc(ngClean(p.name))} の ロッジ ${p.sleeping?'💤':''}</div>
   <div class="vbar"><button id="vPlay"><b>🎾</b>あそぶ</button><button id="vStamp"><b>💌</b>おてがみ</button><button id="vLike"><b>👍</b>いいね</button><button id="vBack"><b>🏡</b>かえる</button></div>`;
  v.querySelector('.vsc').appendChild(svg);
  const rb=document.createElement('div');rb.className='roomBg';rb.innerHTML='<div class="blur"></div><img alt="">';rb.style.zIndex=0;v.querySelector('.vsc').appendChild(rb);if(placeRoom(rb,p.field))svg.style.visibility='hidden';
  drawMofu($('#vPet'),p);drawMofu($('#vMe'),{key:curKey(),hue:S.hue,rainbow:S.rainbow,stage:S.stage,genes:S.genes,wear:S.wear});
  v.classList.add('on');
  const isF=!!N().friends[p.uid];
  $('#vBack').onclick=()=>{v.classList.remove('on');visiting=null};
  $('#vPlay').onclick=()=>{
    if(isEgg()||S.sleeping){toast('いまは あそべないよ');return}
    const k=p.uid+today();if(N().visitDay[k]){toast('きょうは もう いっぱい あそんだよ');return}
    N().visitDay[k]=1;if(isF)addNetLove(p.uid,15);S.mood=clamp(S.mood+15);S.care++;
    [$('#vPet'),$('#vMe')].forEach(e=>{e.style.animation='none';void e.offsetWidth;e.style.animation='jump .6s ease-out 3'});
    for(let i=0;i<5;i++)setTimeout(()=>fx(['💗','🎵','✨'][i%3]),i*250);
    NET.send(p.uid,{type:'visit',stamp:'あそびにきたよ！',fromName:ngClean(S.name)}).catch(()=>{});
    diary(`${ngClean(p.name)} の ロッジで あそんだ`);toast(isF?'💗 なかよし +15':'たのしかった！');save();
  };
  $('#vStamp').onclick=()=>stampMenu(p.uid,'letter');
  $('#vLike').onclick=()=>likeP(p);
}
function likeP(p){const k=p.uid+today();if(N().likesGiven[k]){toast('きょうは もう いいね したよ');return}N().likesGiven[k]=1;NET.like(p.uid).catch(()=>{});NET.send(p.uid,{type:'like',fromName:ngClean(S.name)}).catch(()=>{});toast('👍 いいね した！');save()}

/* ---------- みっくちゅ（通信） ---------- */
function resolveBreed(m){
  if(stg().k!=='final'){toast('おとなに なってから だよ');return}
  const f=N().friends[m.from], lv=f?.love||0;
  const okP=.6+lv/400+(cdist(S.hue,m.hue)<60?.1:0);
  const ok=Math.random()<okP;
  const hue=mixHue(S.hue,m.hue);
  const boost=S.owned.includes('rainbowobj')?.03:0;
  const rainbow=Math.random()<((S.rainbow||m.rainbow)?.3:RAINBOW_RATE+boost);
  const res={type:'breedRes',ok,hue,rainbow,fromName:ngClean(S.name),partnerHue:S.hue,partnerGenes:S.genes};
  NET.send(m.from,res).catch(()=>{});
  applyBreedRes({...res,from:m.from,fromName:m.fromName,partnerHue:m.hue,partnerGenes:m.genes});
}
function applyBreedRes(m){
  const fn=ngClean(m.fromName||'ともだち');
  if(!m.ok){S.tangle=Date.now()+DAY;S.clean=clamp(S.clean-30);diary(`${fn} と みっくちゅ… しっぱいして ボサボサに`);save();render();
    menu('あいしょうが わるかった…',`${fn} との みっくちゅに しっぱいして、<b>${esc(S.name)} の けが ボサボサ</b>に なっちゃった！<br><small>1にちで もとに もどるよ。なかよしを ふやして また ためしてね</small>`,[{i:'🌀',t:'しかたない…'}]);return}
  if(stg().k!=='final'){toast(`${fn} と みっくちゅ できなかった…`);return}
  diary(`${fn} と みっくちゅ した`);
  breed({n:fn,hue:m.partnerHue??m.hue,id:null,genes:m.partnerGenes},{hue:m.hue,rainbow:!!m.rainbow});
}

/* ---------- 通信ミニゲーム ---------- */
const GAME_N={catch:'どんぐりキャッチ たいせん',coop:'おおけダニ たいじ（きょうりょく）',lr:'どっちむき たいけつ',ttt:'まるばつ たいけつ',hl:'かずで ドン！ たいけつ'};
function inviteMenu(uid){
  if(busy())return;if(S.sick||S.energy<15){toast('いまは あそべないよ');return}
  menu('🎮 なにで あそぶ？','<small>あいてが ゆうびんばこで うけると はじまるよ</small>',[...Object.entries(GAME_N).map(([g,n])=>({i:g==='coop'?'🤝':g==='ttt'?'⭕':g==='hl'?'🔢':'⚔️',t:n,f:()=>createRoom(uid,g)})),{i:'✖️',t:'やめる'}]);
}
let roomUnsub=null;
async function createRoom(uid,game){
  try{
    const seed=Math.floor(Math.random()*1e9);
    const id=await NET.roomCreate({game,host:NET.uid,members:[NET.uid,uid],names:{[NET.uid]:ngClean(S.name)},state:'wait',seed,created:Date.now()});
    await NET.send(uid,{type:'invite',room:id,game,fromName:ngClean(S.name)});
    gameShell();$('#gMsg').innerHTML=`<div class="card"><h2>${GAME_N[game]}</h2><p>あいてを まっているよ…<br><small>（5ふんで きれます）</small></p><div class="opts"><button id="gCancel"><b>✖️</b><div>やめる</div></button></div></div>`;
    $('#gCancel').onclick=()=>{roomUnsub&&roomUnsub();$('#game').classList.remove('on');inGame=false;NET.roomSet(id,{state:'cancel'}).catch(()=>{})};
    roomUnsub=NET.onRoom(id,r=>{if(r&&r.state==='go'&&!r._started){roomUnsub();roomUnsub=null;runNetGame(id,r)}});
    setTimeout(()=>{if(roomUnsub&&inGame){roomUnsub();roomUnsub=null;$('#gMsg').innerHTML='<div class="card">こなかった みたい…<div class="opts"><button id="gX"><b>🏡</b><div>もどる</div></button></div></div>';$('#gX').onclick=()=>{$('#game').classList.remove('on');inGame=false}}},5*MIN);
  }catch(e){toast('へやを つくれなかった…')}
}
async function joinRoom(id,game,from,fn){
  try{const r=await NET.roomGet(id);if(!r||r.state!=='wait'){toast('もう おわっちゃった みたい');return}
    await NET.roomSet(id,{state:'go',[`names.${NET.uid}`]:ngClean(S.name)});runNetGame(id,{...r,state:'go'});
  }catch(e){toast('はいれなかった…')}
}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function runNetGame(id,r){
  gameShell({catch:'bg_g_catch',coop:'bg_g_coop',lr:'bg_g_lr',ttt:'bg_g_ttt',hl:'bg_g_hl'}[r.game]);const opp=r.members.find(u=>u!==NET.uid);
  let room=r,onUpd=null;const unsub=NET.onRoom(id,x=>{if(x)room=x;onUpd&&onUpd()});
  const oppName=()=>ngClean(room.names?.[opp]||'あいて');
  let fin=false;const finish=(html,mood,acorn,ex=0)=>{if(fin)return;fin=true;unsub();{const gd=(N().gameLove??={}),tk=today()+'|'+opp;for(const k in gd)if(!k.startsWith(today()))delete gd[k];if((gd[tk]||0)<2){gd[tk]=(gd[tk]||0)+1;addNetLove(opp,10)}}gameEnd(html+(ex?`<small>⚖️ たいじゅう -${2+ex}g</small>`:''),mood,acorn,2+ex);diary(`${oppName()} と「${GAME_N[r.game]}」で あそんだ`)};
  let n=3;$('#gMsg').innerHTML=`<div style="font-size:40px">${n}</div>`;
  const cd=setInterval(()=>{n--;if(n>0)$('#gMsg').innerHTML=`<div style="font-size:40px">${n}</div>`;else{clearInterval(cd);$('#gMsg').innerHTML='';start()}},1000);
  const start=()=>{
    if(r.game==='catch'){
      const rng=mulberry(r.seed);const fld=$('#gField');
      const p=document.createElement('img');p.id='gPlayer';p.alt='';setImg(p,IMG[stg().face?'e_jump':curKey()],S.hue);fld.appendChild(p);
      let px=50,score=0,time=20,items=[],alive=true,lastPush=0;
      const mv=e=>{const t=e.touches?e.touches[0]:e;const rc=fld.getBoundingClientRect();px=Math.max(6,Math.min(94,(t.clientX-rc.left)/rc.width*100));p.style.left=px+'%'};p.style.left='50%';
      fld.onpointerdown=mv;fld.onpointermove=e=>{if(e.buttons||e.pointerType==='touch')mv(e)};fld.ontouchmove=e=>{e.preventDefault();mv(e)};
      const hud=()=>{$('#gScore').textContent=`🌰 ${score}　vs ${oppName()} ${room.scores?.[opp]??0}`;$('#gTime').textContent='⏱ '+time};hud();onUpd=hud;
      let last=performance.now(),spawnT=0,timer=0;
      const loop=now=>{if(!alive)return;const dt=Math.min(50,now-last)/1000;last=now;timer+=dt;spawnT-=dt;
        if(timer>=1){timer-=1;time--;hud();if(time<=0){alive=false;items.forEach(i=>i.el.remove());NET.roomSet(id,{[`scores.${NET.uid}`]:score,[`done.${NET.uid}`]:1});
          $('#gMsg').innerHTML='けっかを まっているよ…';
          const wait=()=>{const o=room.scores?.[opp]??0;if(room.done?.[opp]){const win=score>o,draw=score===o;recordRival(opp,win?'w':draw?'d':'l');finish(`<h2>${win?'かち！🏆':draw?'ひきわけ！':'まけ…'}</h2><p>じぶん 🌰${score}　${oppName()} 🌰${o}<br>ごほうび：どんぐり <b>+${win?6:3}</b></p>`,win?25:12,win?6:3)}else setTimeout(wait,500)};
          setTimeout(()=>{wait();setTimeout(()=>{if(!$('#gBack'))finish(`<h2>おしまい！</h2><p>じぶん 🌰${score}<br>（あいての けっかが とどかなかった）</p>`,12,3)},8000)},300);return}}
        if(spawnT<=0){spawnT=.35+rng()*.35;const v=rng();const t=v<.18?'🪨':v<.27?'🍄':'🌰';const el=document.createElement('div');el.className='fall';el.textContent=t;fld.appendChild(el);items.push({el,t,x:6+rng()*88,y:-8,v:28+rng()*18})}
        const pr=p.getBoundingClientRect(),fr0=fld.getBoundingClientRect();
        items=items.filter(it=>{it.y+=it.v*dt;it.el.style.left=it.x+'%';it.el.style.top=it.y+'%';it.el.style.transform='translateX(-50%)';const rc=it.el.getBoundingClientRect();
          if(rc.bottom>pr.top+pr.height*.3&&rc.top<pr.bottom&&rc.right>pr.left+10&&rc.left<pr.right-10){if(it.t==='🪨'){score=Math.max(0,score-2);p.classList.remove('hit');void p.offsetWidth;p.classList.add('hit')}else score+=it.t==='🍄'?3:1;hud();it.el.remove();return false}
          if(rc.top>fr0.bottom){it.el.remove();return false}return true});
        if(now-lastPush>700){lastPush=now;NET.roomSet(id,{[`scores.${NET.uid}`]:score}).catch(()=>{})}
        requestAnimationFrame(loop)};requestAnimationFrame(loop);
    }
    if(r.game==='coop'){
      const HP=120;const fld=$('#gField');const rng=mulberry(r.seed);
      fld.innerHTML='<div id="boss" style="position:absolute;font-size:110px;transition:left .9s,top .9s;cursor:pointer;left:40%;top:30%;filter:drop-shadow(0 6px 4px #0005)">🕷️</div><div style="position:absolute;left:10%;right:10%;top:calc(env(safe-area-inset-top) + 48px);height:16px;background:#fff8;border-radius:8px;overflow:hidden"><i id="bossHp" style="display:block;height:100%;background:#e5634f;width:100%"></i></div>';
      let mine=0,time=25,alive=true,lastPush=0;const boss=$('#boss');
      const hp=()=>Math.max(0,HP-mine-(room.hits?.[opp]||0));
      const hud=()=>{$('#bossHp').style.width=hp()/HP*100+'%';$('#gScore').textContent=`じぶん ${mine}　${oppName()} ${room.hits?.[opp]||0}`;$('#gTime').textContent='⏱ '+time;if(hp()<=0&&alive)end(true)};onUpd=hud;hud();
      boss.onpointerdown=e=>{if(!alive)return;mine++;boss.style.transform=`scale(${.9+Math.random()*.1}) rotate(${rnd(-10,10)}deg)`;fx('💥',e.clientX-$('#app').getBoundingClientRect().left,e.clientY-30);hud();const t=Date.now();if(t-lastPush>400){lastPush=t;NET.roomSet(id,{[`hits.${NET.uid}`]:mine}).catch(()=>{})}};
      const mvT=setInterval(()=>{boss.style.left=(5+rng()*60)+'%';boss.style.top=(18+rng()*45)+'%'},1000);
      const tm=setInterval(()=>{time--;hud();if(time<=0)end(hp()<=0)},1000);
      function end(win){if(!alive)return;alive=false;clearInterval(mvT);clearInterval(tm);NET.roomSet(id,{[`hits.${NET.uid}`]:mine}).catch(()=>{});
        finish(`<h2>${win?'たいじ せいこう！🎉':'にげられた…'}</h2><p>じぶん ${mine}かい　${oppName()} ${room.hits?.[opp]||0}かい<br>ごほうび：どんぐり <b>+${win?6:2}</b></p>`,win?25:10,win?6:2)}
    }
    if(r.game==='ttt'){
      // まるばつ：ホストが ⭕（さきこう）、あいてが ❌。マスは room.c0〜c8 に いれる
      const host=r.host===NET.uid,me=host?'o':'x',ic={o:'⭕',x:'❌'};let over=false;
      const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      const cells=()=>Array.from({length:9},(_,i)=>room['c'+i]||'');
      const turnOf=c=>c.filter(Boolean).length%2===0?'o':'x';
      const judge=c=>{for(const l of LINES)if(c[l[0]]&&c[l[0]]===c[l[1]]&&c[l[1]]===c[l[2]])return{w:c[l[0]],l};return c.every(Boolean)?{w:'d'}:null};
      $('#gField').innerHTML='<div id="tttB" class="tttB"></div>';
      const LIMIT=45;let left=LIMIT,sig='';
      const tmr=setInterval(()=>{if(over){clearInterval(tmr);return}const c=cells(),k=c.join();if(k!==sig){sig=k;left=LIMIT}else left--;
        const my=turnOf(c)===me;$('#gTime').textContent=(my?'👉 あなたの ばん':`⏳ ${oppName()} の ばん`)+`　⏱${Math.max(0,left)}`;
        if(left<=0){over=true;clearInterval(tmr);recordRival(opp,my?'l':'w');
          finish(my?'<h2>じかんぎれ…</h2><p>ちょっと まよいすぎちゃった<br>ごほうび：どんぐり <b>+2</b></p>':`<h2>かち！🏆</h2><p>${oppName()} が いなく なっちゃった みたい<br>ごほうび：どんぐり <b>+4</b></p>`,my?8:15,my?2:4)}},1000);
      const draw=()=>{if(over)return;const c=cells(),j=judge(c),t=turnOf(c),my=t===me;
        $('#gScore').textContent=`じぶん ${ic[me]}　${oppName()} ${ic[me==='o'?'x':'o']}`;$('#gTime').textContent=j?'':my?'👉 あなたの ばん':`⏳ ${oppName()} の ばん`;
        $('#tttB').innerHTML=c.map((v,i)=>`<button data-i="${i}" class="${j?.l?.includes(i)?'win':''}" ${v||!my||j?'disabled':''}>${v?ic[v]:''}</button>`).join('');
        $('#tttB').querySelectorAll('button:not([disabled])').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;room['c'+i]=me;beep([880]);draw();NET.roomSet(id,{['c'+i]:me}).catch(()=>{})});
        $('#gMsg').innerHTML='';
        if(j){over=true;clearInterval(tmr);const win=j.w===me,dr=j.w==='d';recordRival(opp,win?'w':dr?'d':'l');
          setTimeout(()=>finish(`<h2>${win?'かち！🏆':dr?'ひきわけ！':'まけ…'}</h2><p>${win?'3つ ならんだ！':dr?'マスが うまったよ':`${oppName()} が 3つ ならべた…`}<br>ごほうび：どんぐり <b>+${win?6:dr?4:3}</b></p>`,win?25:12,win?6:dr?4:3),1200)}};
      onUpd=draw;draw();
    }
    if(r.game==='hl'){
      // おなじ たねで おなじ カードの ならび。ふたりとも こたえたら めくる。あたった ほうに 1てん
      const rng=mulberry(r.seed),R=5,LIM=25;const nums=[1+Math.floor(rng()*9)];
      while(nums.length<=R){let n;do{n=1+Math.floor(rng()*9)}while(n===nums.at(-1));nums.push(n)}
      $('#gField').innerHTML='<img id="hlMofu" alt="" style="position:absolute;left:50%;top:34%;width:110px;transform:translateX(-50%)"><div id="hlCards" style="position:absolute;left:0;right:0;top:51%;display:flex;justify-content:center;gap:18px"></div>';
      setImg($('#hlMofu'),IMG[stg().face?'e_idle':curKey()],S.hue);
      const card=(n,hide,f)=>`<div class="hlCard${hide?' back':''}${f?' flip':''}">${hide?'？':n}</div>`;
      let rd=1,me=0,op=0,shown=0,left=LIM,lastRd=0,done=false;
      const ans=(u,k)=>room['h'+k+'_'+u];
      const draw=()=>{if(done)return;const cur=nums[rd-1],nx=nums[rd],a=ans(NET.uid,rd),b=ans(opp,rd);
        if(lastRd!==rd){lastRd=rd;left=LIM}
        $('#gScore').textContent=`${rd}/${R}かいめ`;$('#gTime').textContent=`じぶん ${me} - ${op} ${oppName()}　⏱${Math.max(0,left)}`;
        if(a&&(b||left<=0)){if(shown===rd)return;shown=rd;
          const okA=a!=='-'&&(nx>cur)===(a==='H'),okB=!!b&&b!=='-'&&(nx>cur)===(b==='H');if(okA)me++;if(okB)op++;beep(okA?[988,1319]:[300]);
          $('#hlCards').innerHTML=card(cur)+card(nx,false,true);
          $('#gMsg').innerHTML=`<div style="margin-top:calc(51vh + 140px);font-size:20px">じぶん ${a==='-'?'💤':okA?'⭕':'❌'}　${oppName()} ${b&&b!=='-'?(okB?'⭕':'❌'):'💤'}</div>`;
          setTimeout(()=>{if(rd>=R){done=true;clearInterval(tm);const win=me>op,dr=me===op;recordRival(opp,win?'w':dr?'d':'l');finish(`<h2>${win?'かち！🏆':dr?'ひきわけ！':'まけ…'}</h2><p>じぶん ${me}　${oppName()} ${op}<br>ごほうび：どんぐり <b>+${win?6:dr?4:3}</b></p>`,win?25:12,win?6:dr?4:3,Math.min(5,me))}else{rd++;draw()}},1600);return}
        $('#hlCards').innerHTML=card(cur)+card(0,true);
        $('#gMsg').innerHTML=a?`<div style="margin-top:calc(51vh + 140px)">${oppName()} を まっているよ…</div>`:`<div style="margin-top:calc(51vh + 140px)">つぎの かずは <b>${cur}</b> より…<div class="lr"><button data-d="H">⬆️<br><small>おおきい</small></button><button data-d="L">⬇️<br><small>ちいさい</small></button></div></div>`;
        $('#gMsg').querySelectorAll('[data-d]').forEach(bt=>bt.onclick=()=>{room['h'+rd+'_'+NET.uid]=bt.dataset.d;draw();NET.roomSet(id,{['h'+rd+'_'+NET.uid]:bt.dataset.d}).catch(()=>{})})};
      // じぶんが こたえないまま じかんぎれ → この かいは ❌ あつかい
      const tm=setInterval(()=>{if(done){clearInterval(tm);return}left--;if(left<=0&&!ans(NET.uid,rd)){room['h'+rd+'_'+NET.uid]='-';NET.roomSet(id,{['h'+rd+'_'+NET.uid]:'-'}).catch(()=>{})}draw()},1000);
      onUpd=draw;draw();
    }
    if(r.game==='lr'){
      const host=r.host===NET.uid;const R=6;let rd=1,me=0,op=0,shown=0;
      const img=document.createElement('img');img.alt='';img.style.cssText='position:absolute;left:50%;top:22%;width:150px;transform:translateX(-50%)';$('#gField').appendChild(img);
      const turner=n=>(n%2===1)===host;
      const draw=()=>{const mv=room.moves?.['r'+rd]||{};const iT=turner(rd);
        $('#gScore').textContent=`${rd}/${R}かいめ`;$('#gTime').textContent=`じぶん ${me} - ${op} ${oppName()}`;
        if(mv.turn&&mv.guess){if(shown===rd)return;shown=rd;const ok=mv.turn===mv.guess;if(iT){if(!ok)me++;else op++}else{if(ok)me++;else op++}
          const k=iT?curKey():null;setImg(img,IMG[stg().face?'o_side':curKey()],S.hue);img.style.transform=`translateX(-50%) ${mv.turn==='R'?'scaleX(-1)':''}`;
          $('#gMsg').innerHTML=`<div style="margin-top:230px;font-size:24px">${iT?(ok?'あてられた…':'よけた！⭕'):(ok?'あたり！⭕':'はずれ…')}</div>`;
          setTimeout(()=>{if(rd>=R){const win=me>op,dr=me===op;recordRival(opp,win?'w':dr?'d':'l');finish(`<h2>${win?'かち！🏆':dr?'ひきわけ！':'まけ…'}</h2><p>じぶん ${me}　${oppName()} ${op}<br>ごほうび：どんぐり <b>+${win?6:3}</b></p>`,win?25:12,win?6:3,Math.min(5,me))}else{rd++;draw()}},1300);return}
        setImg(img,IMG[stg().face?'e_idle':curKey()],S.hue);img.style.transform='translateX(-50%)';
        const mineDone=iT?mv.turn:mv.guess;
        $('#gMsg').innerHTML=mineDone?`<div style="margin-top:230px">${oppName()} を まっているよ…</div>`:`<div style="margin-top:230px">${iT?'どっちを むかせる？':'どっちを むくかな？'}<div class="lr"><button data-d="L">⬅️</button><button data-d="R">➡️</button></div></div>`;
        $('#gMsg').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{NET.roomSet(id,{[`moves.r${rd}.${iT?'turn':'guess'}`]:b.dataset.d}).catch(()=>{});$('#gMsg').innerHTML=`<div style="margin-top:230px">${oppName()} を まっているよ…</div>`});
      };onUpd=draw;draw();
    }
  };
}

/* ---------- ひろば ---------- */
const pKey=p=>p.pid||('n:'+(p.name||'')+'|'+(p.key||'')+'|'+(p.hue||0));
const DEF_NAME='もふもふ';const idKey3=p=>{const n=ngClean(p.name||'').trim();return n&&n!==DEF_NAME?'n:'+n:null};
function dedupe(list){const seen=new Set(),me=N().pid,mine=idKey3({...profile()}),out=[];
  for(const p of [...list].sort((a,b)=>(b.lastSeen||0)-(a.lastSeen||0))){const k3=idKey3(p);if(p.uid===NET.uid||(me&&p.pid===me)||(k3&&k3===mine))continue;
    const k=pKey(p);if(seen.has(k)||(k3&&seen.has(k3)))continue;seen.add(k);if(k3)seen.add(k3);out.push(p)}return out}
async function plaza(){
  if(!netOk())return;
  const v=$('#plazaView');v.innerHTML='<div class="vtitle">🌳 もりの ひろば</div><div class="ptxt">よみこみちゅう…</div><div class="vbar"><button id="pzBack"><b>🏡</b>かえる</button><button id="pzElder"><b>🍂</b>おとなの もり</button></div>';v.classList.add('on');
  $('#pzBack').onclick=()=>v.classList.remove('on');$('#pzElder').onclick=()=>{v.classList.remove('on');eldersView()};
  publishSoon(true);
  v.style.backgroundImage=`url(${IMG.bg_plaza})`;
  let list=[];try{list=dedupe((await NET.plaza()).filter(p=>p.key&&p.key!=='grave'&&!p.dead&&!N().friends[p.uid]?.dead&&Date.now()-(p.lastSeen||0)<DAY))}catch(e){}
  list.sort((a,b)=>isFr(b)-isFr(a)||(b.lastSeen||0)-(a.lastSeen||0));
  plazaList=list;plazaPage=0;drawPlaza();
}
let plazaList=[],plazaPage=0;const isFr=p=>p&&!p.me&&N().friends[p.uid]?1:0;
// ひろばの ばしょ：おく（ちいさく）→ てまえ（おおきく）。かさならない ように わくを きめておく
const PZ_AREA=['もりの ひろば','いずみの ひろば','おはなの ひろば','こもれびの ひろば','どんぐりの ひろば'];const PZ_ICON=['🌳','🌊','🌷','🌿','🌰'];
let pzMoving=false;
function goNextPlaza(){if(pzMoving)return;pzMoving=true;const v=$('#plazaView'),me=v.querySelector('.pzme'),per=PZ_SLOTS.length;
  const next=(plazaPage+1)%Math.max(1,Math.ceil(plazaList.length/per));
  if(me){me.style.transition='left 1s ease-in';me.style.animation='none';me.style.left='112%';me.classList.add('walk')}
  toast(`${esc(S.name)} は ${PZ_AREA[next%PZ_AREA.length]} へ あるいていった…`);
  let f=v.querySelector('.pzFade');if(!f){f=document.createElement('div');f.className='pzFade';v.appendChild(f)}
  setTimeout(()=>f.classList.add('on'),700);
  setTimeout(()=>{plazaPage=next;drawPlaza(true);f.classList.remove('on');setTimeout(()=>{pzMoving=false},900)},1300)}
const PZ_SLOTS=[[8,44,.68],[40,43,.68],[71,44,.68],[1,55,.84],[27,56,.84],[52,55,.84],[76,56,.84],[5,69,1],[73,69,1]];
function drawPlaza(enter){
  const v=$('#plazaView');v.querySelectorAll('.pz').forEach(e=>e.remove());const list=plazaList,per=PZ_SLOTS.length,pages=Math.max(1,Math.ceil(list.length/per));
  const shown=list.slice(plazaPage*per,plazaPage*per+per);
  v.querySelector('.ptxt').innerHTML=list.length?`いま ひろばに <b>${list.length+(S.dead?0:1)}にん</b>${pages>1?`（${plazaPage+1}/${pages}）`:''}<br><small>タップで ぴょん！ もういちど タップで プロフィール</small>`:'いまは ほかに だれも いないみたい…';
  v.querySelector('.vtitle').textContent=PZ_ICON[plazaPage%PZ_AREA.length]+' '+PZ_AREA[plazaPage%PZ_AREA.length];{const ai=plazaPage%PZ_AREA.length,bk=ai?'bg_plaza'+(ai+1):'bg_plaza';v.style.backgroundImage=`url(${IMG[bk]||IMG.bg_plaza})`}
  let nb=v.querySelector('#pzNext');if(pages>1&&!nb){nb=document.createElement('button');nb.id='pzNext';nb.innerHTML='<b>🚶</b>となりの ひろばへ';v.querySelector('.vbar').appendChild(nb);nb.onclick=goNextPlaza}
  const me={...profile(),uid:NET.uid,me:true};
  const items=[...(S.dead?[]:[[me,[40,70,1]]]),...shown.map((p,i)=>[p,PZ_SLOTS[i]])];
  items.forEach(([p,[lx,ty,sc]])=>{const d=document.createElement('div');d.className='pz';d.style.left=lx+'%';d.style.top=ty+'%';d.style.width=Math.round(88*sc)+'px';d.style.zIndex=Math.round(ty);d.style.animationDelay=(-Math.random()*8)+'s';
    if(p.me){d.classList.add('pzme');if(enter){d.style.left='-30%';d.style.animation='none';d.classList.add('walk');requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.transition='left 1.1s ease-out';d.style.left=lx+'%';setTimeout(()=>{d.classList.remove('walk');d.style.animation='';d.style.transition=''},1150)}))}}if(isFr(p))d.classList.add('pzfr');
    d.innerHTML=`<div class="pzm"></div><span>${isFr(p)?'💛':''}${esc(ngClean(p.name))}${p.me?'（あなた）':''}</span>`;drawMofu(d.querySelector('.pzm'),p);
    let last=0;d.onclick=()=>{const now=Date.now();if(now-last<2500){last=0;p.me?myPlazaCard():plazaCard(p);return}last=now;
      const cur=parseFloat(d.style.left);let dir=Math.random()<.5?-1:1;if(cur<14)dir=1;if(cur>66)dir=-1;
      d.style.left=Math.max(2,Math.min(76,cur+dir*rnd(14,22)))+'%';d.classList.remove('hop');void d.offsetWidth;d.classList.add('hop');beep([660,880]);
      const s=d.querySelector('span');if(!d._hint){d._hint=1;const o=s.innerHTML;s.innerHTML='もういちど タップで<br>プロフィール';setTimeout(()=>s.innerHTML=o,2400)}};
    v.appendChild(d)});
}
function myPlazaCard(){
  const p={...profile(),uid:NET.uid};
  menu(ngClean(p.name)+'（あなた）',`<div class="gImg" id="pcImg"></div><b>${colorName(p)}の ${keyName(p.key)}</b><br><small>ひろばの みんなには この すがたで みえているよ</small>`,[{i:'👌',t:'とじる'}]);
  drawMofu($('#pcImg'),p);
}
function plazaCard(p){
  const isF=!!N().friends[p.uid];
  menu(ngClean(p.name),`<div class="gImg" id="pcImg"></div><b>${colorName(p)}の ${keyName(p.key)}</b><br>${FIELDS[p.field]?.icon||''}${FIELDS[p.field]?.n||''}・${p.gen}せだい・ずかん ${p.zukan||0}<br>👍 ${p.likes||0}　さいご ${agoText(p.lastSeen)}`,[
    {i:'🏡',t:'ロッジを のぞく',f:()=>{$('#plazaView').classList.remove('on');visit(p)}},
    {i:'👍',t:'いいね',f:()=>likeP(p)},
    ...(isF?[]:[{i:'🤝',t:'ともだち しんせい',f:()=>sendFriendReq(null,p.uid)}]),
    {i:'👌',t:'とじる'}]);
  drawMofu($('#pcImg'),p);
}

/* ---------- イベント・ランキング ---------- */
async function eventMenu(){
  const ev=weekEvent(),wid=weekId();let total=0;
  if(NET.ready)try{total=(await NET.eventGet(wid)).total||0}catch(e){}
  const pct=Math.min(100,total/ev.goal*100),done=total>=ev.goal,got=N().evClaimed[wid];const rw=shopItem(ev.reward);
  const si=shopItem(SEASON_ITEMS[season()]);
  menu('🏆 こんしゅうの イベント',`<b style="font-size:15px">${ev.n}</b><br>${ev.d}<div class="bar" style="height:14px;margin:8px 0"><i style="width:${pct}%;background:#7b5bb5"></i></div>🌰 ${total} / ${ev.goal}（あなた ${N().evMine[wid]||0}）<br>ごほうび：${rw.i} ${rw.n}<br><br><small>きせつ げんてい：${si.i} ${si.n} が 🛒おみせに ならんでいるよ</small>${NET.ready?'':'<br><small>オフラインです</small>'}`,[
    ...(done&&!got?[{i:'🎁',t:'ごほうびを もらう',f:()=>{N().evClaimed[wid]=1;if(!S.owned.includes(ev.reward)){S.owned.push(ev.reward);S.placed.push(ev.reward)}save();render();toast(`${rw.i} ${rw.n} を もらった！`)}}]:[]),
    {i:'📊',t:'ランキング',f:ranking},{i:'👌',t:'とじる'}]);
}
let rkTab='maxGen';
async function ranking(){
  if(!netOk())return;
  const T={maxGen:['🌳','せだい'],zukan:['📗','ずかん'],bestCatch:['🌰','キャッチ'],likes:['👍','いいね']};
  let list=[];try{const seen=new Set();list=(await NET.top(rkTab)).filter(p=>{if(p.dead)return false;const mine=p.uid===NET.uid||p.pid===N().pid;const k=mine?'me':pKey(p);if(seen.has(k))return false;seen.add(k);return true}).slice(0,10)}catch(e){}
  const tabs=`<div class="shopTab" style="flex-wrap:wrap">${Object.entries(T).map(([k,v])=>`<button data-t="${k}" class="${rkTab===k?'on':''}">${v[0]}${v[1]}</button>`).join('')}</div>`;
  menu('📊 ランキング',tabs+(list.length?list.map((p,i)=>`<div class="fl"><b style="width:22px">${i+1}</b><img data-k="${esc(p.key||'')}" data-h="${p.hue||0}" alt=""><div>${esc(ngClean(p.name))}${(p.uid===NET.uid||p.pid===N().pid)?'（あなた）':''}<small>${T[rkTab][0]} ${p[rkTab]||0}</small></div></div>`).join(''):'<p>まだ データが ないよ</p>'),[{i:'👌',t:'とじる'}]);
  $('#menuText').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{rkTab=b.dataset.t;ranking()});
  $('#menuText').querySelectorAll('img[data-k]').forEach(e=>setImg(e,IMG[e.dataset.k]||IMG.o_front,+e.dataset.h));
}
function diaryMenu(){menu('📔 にっき',N().diary.length?'<div class="menuScroll" style="display:block">'+N().diary.map(d=>`<div class="fl" style="font-size:12px;display:block">${esc(d.t)}<small style="font-size:10px">${new Date(d.at).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'})}</small></div>`).join('')+'</div>':'<p>まだ なにも かいてないよ</p>',[{i:'👌',t:'とじる'}])}

/* ---------- るすちゅうの おでかけ ---------- */
async function autoOuting(awayMin){
  if(S.dead||awayMin<120||isEgg()||S.stage<3)return;
  const fl=Object.entries(N().friends);
  let name,field=null,uid=null;
  if(fl.length&&NET.ready&&Math.random()<.7){const [u,f]=pick(fl);uid=u;name=f.name;try{const p=await NET.getProfile(u);field=p?.field}catch(e){}}
  else{const f=pick(FRIENDS);name=f.n}
  let got;const r=Math.random();
  if(field&&r<.35){addTreasure(field);got=`${TREASURE[field].i} ${TREASURE[field].n}`}
  else if(r<.7){const n=Math.floor(rnd(2,7));gainAcorn(n);got=`🌰 どんぐり ${n}こ`}
  else{const id=pick(['soup','cake']);S.inv[id]=(S.inv[id]||0)+1;got=`${shopItem(id).i} ${shopItem(id).n}`}
  if(uid){addNetLove(uid,5);NET.send(uid,{type:'visit',auto:true,stamp:'あそびにきたよ！',fromName:ngClean(S.name)}).catch(()=>{})}
  diary(`るすの あいだに ${name} の ところへ おでかけ。${got} を もらってきた`);save();
  setTimeout(()=>menu('📔 おかえり！',`${esc(S.name)} は るすの あいだに<br><b>${esc(name)}</b> の ところへ おでかけして、<br><b>${got}</b> を もらってきたよ！`,[{i:'📔',t:'にっきを みる',f:diaryMenu},{i:'👌',t:'とじる'}]),2200);
}
function renderFoot(){
  const el=$('#foot');if(!el)return;const f=N().foot.slice(0,3);const k=f.map(x=>x.id).join();if(el.dataset.k===k)return;el.dataset.k=k;
  el.innerHTML=f.map((x,i)=>`<div class="ft" style="left:${12+i*12}%" data-i="${i}">🐾</div>`).join('');
  el.querySelectorAll('.ft').forEach(e=>e.onclick=ev=>{ev.stopPropagation();const x=N().foot[+e.dataset.i];if(!x)return;menu('🐾 あしあと',`<b>${esc(x.name)}</b> が あそびにきたよ<br>${x.stamp?'「'+esc(x.stamp)+'」':''}<br><small>${agoText(x.at)}</small>`,[{i:'👌',t:'みた！',f:()=>{N().foot.splice(+e.dataset.i,1);save();renderFoot()}}])});
}
async function netStart(){
  const ok=await NET.start();
  if(!ok){updMail();return}
  publishSoon(true);NET.onInbox(onInbox);updMail();
  afterNetStart();
  setInterval(()=>publishSoon(),60000);
}
