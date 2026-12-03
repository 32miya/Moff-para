{
const IMG=__IMAGES__;
// 毛（水色〜紫）だけ色相をずらす。口・肉球（ピンク）・目（濃紺）・小物の赤や金はそのまま
const _rc=new Map(), _wait=new Set();
function recolorURL(src,shift,cb){
  shift=((Math.round(shift)%360)+360)%360;
  if(!shift)return src;
  const key=src.length+':'+src.slice(-40)+':'+shift;
  if(_rc.has(key))return _rc.get(key);
  if(!_wait.has(key)){_wait.add(key);
    const im=new Image();im.onload=()=>{
      const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
      const x=c.getContext('2d');x.drawImage(im,0,0);
      const d=x.getImageData(0,0,c.width,c.height),p=d.data;
      for(let i=0;i<p.length;i+=4){
        if(p[i+3]<8)continue;
        const r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),dl=mx-mn;
        if(mx<.38||dl<.08)continue;
        let h=mx===r?((g-b)/dl)%6:mx===g?(b-r)/dl+2:(r-g)/dl+4;h*=60;if(h<0)h+=360;
        // 毛の色域 165-295 度、端はなめらかに
        let w=h<150||h>310?0:h<170?(h-150)/20:h>290?(310-h)/20:1;
        if(w<=0)continue;
        const s=dl/mx,v=mx;let nh=(h+shift*w)%360;
        const C=v*s,X=C*(1-Math.abs((nh/60)%2-1)),m=v-C;let rr,gg,bb;
        if(nh<60)[rr,gg,bb]=[C,X,0];else if(nh<120)[rr,gg,bb]=[X,C,0];else if(nh<180)[rr,gg,bb]=[0,C,X];else if(nh<240)[rr,gg,bb]=[0,X,C];else if(nh<300)[rr,gg,bb]=[X,0,C];else [rr,gg,bb]=[C,0,X];
        p[i]=(rr+m)*255;p[i+1]=(gg+m)*255;p[i+2]=(bb+m)*255;
      }
      x.putImageData(d,0,0);_rc.set(key,c.toDataURL('image/webp',.9));_wait.delete(key);cb&&cb();
    };im.src=src;
  }
  return src;
}

const $=s=>document.querySelector(s);
__NET__
const KEY='mofupara_v1'+SLOT;
const MIN=60000, HOUR=60*MIN, DAY=24*HOUR;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ================= データ ================= */
const STAGES=[
 {k:'egg',  n:'もふもふの玉',at:0,       sc:.50,w:5},
 {k:'ball', n:'もふボール',  at:3*MIN,   sc:.48,w:8},
 {k:'horn', n:'もふもふ期',  at:30*MIN,  sc:.56,w:10},
 {k:'baby', n:'ベビーモフ',  at:2*HOUR,  sc:.64,w:14},
 {k:'child',n:'こども',      at:8*HOUR,  sc:.74,w:20},
 {k:'teen', n:'わかもの',    at:24*HOUR, sc:.86,w:30},
 {k:'final',n:'おとな',      at:60*HOUR, sc:1.0,w:42},
];
const CHILD={
 kids: {k:'kids',   n:'キッズモフ',   hint:'すくすく そだった'},
 maru: {k:'c_maru', n:'まんまるモフ', hint:'よく たべて まんまるに なった'},
 toge: {k:'c_toge', n:'とげとげモフ', hint:'たくさん あそんで げんき いっぱい'},
 long: {k:'c_long', n:'ながけモフ',   hint:'おふろと なでなでで けが のびた'},
 tsuno:{k:'c_tsuno',n:'つのモフ',     hint:'しつけと どんぐりあつめで ツノが のびた'},
 bad:  {k:'c_bosa', n:'ぼさぼさモフ', hint:'おせわが たりなかった'},
};
const TEENS={
 angel: {k:'t_angel', n:'てんしモフ',        hint:'やさしく なでられて そだった',   to:['gold','angel','sakura','snow']},
 king:  {k:'t_king',  n:'プリンスモフ',      hint:'どんぐりを たくさん あつめた',   to:['king','knight','gold']},
 wizard:{k:'t_wizard',n:'みならいまほうモフ',hint:'おかしや しらべものが すき',     to:['wizard','cyber','snow']},
 ninja: {k:'t_ninja', n:'しのびモフ',        hint:'よふかしと あそびが だいすき',   to:['ninja','knight','cyber']},
 devil: {k:'t_devil', n:'こあくまモフ',      hint:'おせわや しつけが たりなかった', to:['devil','dark','ninja']},
};
const SPECIAL={weak:'よわりモフ',critical:'きとくモフ',ghost:'おばけモフ',grave:'おはか'};
function keyName(k){if(!k)return '';if(k.startsWith('f_'))return FINALS[k.slice(2)]?.n||'';for(const c of Object.values(CHILD))if(c.k===k)return c.n;for(const t of Object.values(TEENS))if(t.k===k)return t.n;if(SPECIAL[k])return SPECIAL[k];return STAGES.find(s=>s.k===k)?.n||''}
const FINALS={
 gold:  {n:'ゴールドモフ',    hint:'かんぺきな おせわで そだった'},
 angel: {n:'エンジェルモフ',  hint:'たくさん なでられて そだった'},
 king:  {n:'キングモフ',      hint:'どんぐりを たくさん あつめた'},
 knight:{n:'ナイトモフ',      hint:'いっぱい あそんで きたえた'},
 ninja: {n:'ニンジャモフ',    hint:'よふかしばかり していた'},
 wizard:{n:'まほうつかいモフ',hint:'はちみつや おかしが だいすき'},
 cyber: {n:'サイバーモフ',    hint:'ゲームと しらべものが すき'},
 snow:  {n:'スノーモフ',      hint:'さむい ところで おとなになった'},
 sakura:{n:'さくらモフ',      hint:'はるの もりで おとなになった'},
 devil: {n:'デビルモフ',      hint:'おせわや しつけが たりなかった'},
 dark:  {n:'ダークモフ',      hint:'ずっと ほうっておかれた'},
 mermaid:{n:'マーメイドモフ',hint:'みずうみで いっぱい あそんだ',field:'lake'},
 jelly:{n:'クラゲモフ',hint:'みずうみで のんびり おやつを たべた',field:'lake'},
 lily:{n:'スイレンモフ',hint:'みずうみで きれいに そだった',field:'lake'},
 wing:{n:'つばさモフ',hint:'そらの しまで とびまわった',field:'sky'},
 cloud:{n:'くもモフ',hint:'そらの しまで ふわふわ すごした',field:'sky'},
 star:{n:'ほしモフ',hint:'そらの しまで よぞらを ながめた',field:'sky'},
 kinoko:{n:'キノコモフ',hint:'もりで たくさん たべた',field:'forest'},
 donguri:{n:'どんぐりモフ',hint:'もりで どんぐりを あつめた',field:'forest'},
 koke:{n:'こけモフ',hint:'もりで のんびり なでられた',field:'forest'},
 nekomata:{n:'ねこまたモフ',hint:'ねこみみ と ふたまたしっぽ を もって よふかしした',secret:1},
 kyubi:{n:'きゅうびモフ',hint:'きつねしっぽを もつ 3だいめ いじょうの もふもふ',secret:1},
 dragon:{n:'ドラゴンモフ',hint:'ドラゴンしっぽを うけついで げんきに そだった',secret:1},
 tsuki:{n:'つきうさモフ',hint:'うさみみを もって よるに おとなに なった',secret:1},
 yurei:{n:'ゆうれいモフ',hint:'まよなか（0〜3じ）に おとなに なった',secret:1},
 cake:{n:'ケーキモフ',hint:'くいしんぼうで おやつを たくさん たべた',secret:1},
 mochi:{n:'おもちモフ',hint:'のんびりやで おしょうがつに そだった',secret:1},
 plush:{n:'ぬいぐるみモフ',hint:'あまえんぼうで なでなでを いっぱい された',secret:1},
 toy:{n:'ゼンマイモフ',hint:'ミニゲームを たくさん あそんだ',secret:1},
 owl:{n:'フクロウモフ',hint:'よるに しらべものを たくさん した',secret:1},
 lion:{n:'ライオンモフ',hint:'げんきっこで たくさん あそんだ',secret:1},
 penguin:{n:'ペンギンモフ',hint:'さむい きせつに みずうみで そだった',secret:1},
 flame:{n:'ほのおモフ',hint:'なつに いっぱい あそんで あつく そだった',secret:1},
 golem:{n:'クリスタルモフ',hint:'つのを もち どんぐりを たくさん さがした',secret:1},
 thunder:{n:'かみなりモフ',hint:'わがままで あまり しつけられなかった',secret:1},
 cactus:{n:'サボテンモフ',hint:'おふろ ぎらいなのに げんきに そだった',secret:1},
};
const FIELDS={
 forest:{n:'もりの ロッジ',  icon:'🌲',d:'しずかな もりの なか。キング・ナイト・さくらに なりやすい',bonus:{king:15,knight:15,sakura:20}},
 lake:  {n:'みずうみの こや',icon:'🌊',d:'つめたい みずうみの ほとり。スノー・サイバーに なりやすい',bonus:{snow:25,cyber:15,wizard:8}},
 sky:   {n:'そらの しま',    icon:'☁️',d:'くもの うえの しま。エンジェル・ニンジャ・まほうつかいに なりやすい',bonus:{angel:20,ninja:15,wizard:12}},
};
const MOVE_COST=5;
const SHOP=[
 {id:'soup',  t:'food', i:'🍲',n:'きのこスープ',   p:5, d:'おなか +50・ごきげん +5'},
 {id:'cake',  t:'food', i:'🍰',n:'ふわふわケーキ', p:8, d:'ごきげん +40・ふとりやすい'},
 {id:'medi',  t:'food', i:'💊',n:'もふもふぐすり', p:6, d:'びょうきが すぐ なおる'},
 {id:'ball',  t:'toy',  i:'⚽',n:'ボール',         p:10,d:'ひとりで あそぶ ゆうぐ',x:24,y:4},
 {id:'block', t:'toy',  i:'🧱',n:'つみき',         p:15,d:'ひとりで あそぶ ゆうぐ',x:70,y:2},
 {id:'merry', t:'toy',  i:'🎠',n:'メリーゴーランド',p:30,d:'おおきな ゆうぐ。ごきげんが よくあがる',x:80,y:12},
 {id:'bear',  t:'deco', i:'🧸',n:'くまの ぬいぐるみ',p:12,d:'ねむりが ふかくなる',x:8,y:20},
 {id:'plant', t:'deco', i:'🪴',n:'かんようしょくぶつ',p:8, d:'へやの くうきが きれいに',x:86,y:4},
 {id:'lamp',  t:'deco', i:'🏮',n:'ちょうちん',     p:12,d:'よるも あんしん',x:4,y:44},
 {id:'flower',t:'deco', i:'🌻',n:'ひまわり',       p:6, d:'みているだけで にこにこ',x:58,y:20},
];
const shopItem=id=>SHOP.find(s=>s.id===id);
const FRIENDS=[
 {id:'pofu',  n:'ぽふ',  img:'f_angel', hue:100},
 {id:'watage',n:'わたげ',img:'f_wizard',hue:45},
 {id:'kururu',n:'くるる',img:'f_cyber', hue:305},
 {id:'fuwari',n:'ふわり',img:'f_sakura',hue:150},
 {id:'moko',  n:'もこ',  img:'f_knight',hue:250},
];
const fr=id=>FRIENDS.find(f=>f.id===id);
const VISIT_GAP=40*MIN, VISIT_LEN=15*MIN;
const COLORS=[
 {n:'そらいろ',  h:0,  w:30, c:'#7fd0f5'},
 {n:'ラベンダー',h:45, w:22, c:'#a99af0'},
 {n:'ミント',    h:305,w:18, c:'#7fe0c0'},
 {n:'ももいろ',  h:100,w:12, c:'#f3a0d8'},
 {n:'わかば',    h:250,w:9,  c:'#a8e070'},
 {n:'ゆうやけ',  h:150,w:5,  c:'#f5a08a'},
 {n:'ひだまり',  h:190,w:4,  c:'#f0c870'},
];
const RAINBOW_RATE=0.02;
const FIELD_FORMS={lake:['mermaid','jelly','lily'],sky:['wing','cloud','star'],forest:['kinoko','donguri','koke']};
const PARTS={
 horn:[['h_short','みじかツノ',1],['h_ram','ひつじツノ',1],['h_uni','ユニコーンツノ',0],['h_antler','しかツノ',1],['h_star','ほしツノ',0],['h_crystal','クリスタルツノ',1],['h_moon','みかづきツノ',0],['h_devil','こあくまツノ',1]],
 ear: [['e_cat','ねこみみ'],['e_bunny','うさみみ'],['e_dog','いぬみみ'],['e_bear','くまみみ'],['e_wing','はねみみ'],['e_fox','きつねみみ',0,'bottom:58%;width:80%'],['e_flop','たれみみ',0,'bottom:24%;width:112%'],['e_fin','ひれみみ',0,'bottom:46%;width:112%']],
 tail:[['t_puff','まるしっぽ'],['t_fox','きつねしっぽ'],['t_curl','くるりんしっぽ'],['t_dragon','ドラゴンしっぽ'],['t_twin','ふたまたしっぽ'],['t_squirrel','りすしっぽ',0,'right:-16%;bottom:8%;width:40%'],['t_mermaid','にんぎょしっぽ',0,'right:-22%;bottom:4%;width:46%'],['t_comet','ほうきぼししっぽ',0,'right:-30%;bottom:10%;width:52%']],
};
const WEAR=[
 {id:'w_straw',  s:'head',n:'むぎわらぼうし',p:10,css:'top:-17%;width:82%'},
 {id:'w_witch',  s:'head',n:'まじょの ぼうし',p:15,css:'top:-34%;width:76%'},
 {id:'w_ribbon', s:'head',n:'ピンクの リボン',p:8, css:'top:-8%;width:42%;margin-left:18%'},
 {id:'w_flower', s:'head',n:'はなかんむり',  p:10,css:'top:-5%;width:74%'},
 {id:'w_crown',  s:'head',n:'ちいさな おうかん',p:20,css:'top:-20%;width:42%'},
 {id:'w_santa',  s:'head',n:'サンタぼうし',  p:12,css:'top:-22%;width:66%'},
 {id:'w_phones', s:'head',n:'ヘッドホン',    p:15,css:'top:-6%;width:100%'},
 {id:'w_catband',s:'head',n:'ねこみみカチューシャ',p:10,css:'top:-16%;width:84%'},
 {id:'w_glasses',s:'face',n:'まるめがね',    p:8, css:'top:27%;width:60%'},
 {id:'w_sun',    s:'face',n:'サングラス',    p:12,css:'top:27%;width:62%'},
 {id:'w_bowtie', s:'neck',n:'ちょうネクタイ',p:8, css:'top:60%;width:34%'},
 {id:'w_scarf',  s:'neck',n:'しましまマフラー',p:10,css:'top:52%;width:62%'},
 {id:'w_choker', s:'neck',n:'くろい チョーカー',p:10,css:'top:65%;width:56%'},
 {id:'w_lace',   s:'neck',n:'レースの チョーカー',p:12,css:'top:66%;width:60%'},
 {id:'w_bell',   s:'neck',n:'すずの くびわ',  p:10,css:'top:67%;width:58%'},
 {id:'w_moon',   s:'neck',n:'つきの チョーカー',p:12,css:'top:66%;width:56%'},
 {id:'w_starc',  s:'neck',n:'ほしの チョーカー',p:12,css:'top:66%;width:56%'},
 {id:'w_pearl',  s:'neck',n:'しんじゅの ネックレス',p:18,css:'top:58%;width:54%'},
 {id:'w_acorn',  s:'neck',n:'どんぐりペンダント',p:14,css:'top:55%;width:52%'},
 {id:'w_ruff',   s:'neck',n:'おうじさまの えり',p:15,css:'top:54%;width:68%'},
 {id:'w_leafg',  s:'neck',n:'はっぱの くびかざり',p:10,css:'top:55%;width:60%'},
 {id:'w_beret',  s:'head',n:'あかい ベレーぼう',p:12,css:'top:-14%;width:68%'},
 {id:'w_tophat', s:'head',n:'シルクハット',  p:18,css:'top:-30%;width:56%'},
 {id:'w_tiara',  s:'head',keep:1,n:'ティアラ',      p:20,css:'top:-8%;width:52%'},
 {id:'w_starpin',s:'head',keep:1,n:'ほしの ヘアピン',p:6, css:'top:6%;width:30%;margin-left:24%'},
 {id:'w_bunny',  s:'head',n:'うさみみカチューシャ',p:10,css:'top:-30%;width:78%'},
 {id:'w_beanie', s:'head',n:'ニットぼう',    p:12,css:'top:-18%;width:74%'},
 {id:'w_heartsg',s:'face',n:'ハートの サングラス',p:12,css:'top:27%;width:64%'},
 {id:'w_monocle',s:'face',n:'モノクル',      p:14,css:'top:22%;width:30%;margin-left:16%'},
 {id:'w_cheek',  s:'face',n:'ほっぺハート',  p:6, css:'top:44%;width:76%'},
 {id:'w_cape',   s:'back',n:'ヒーローマント',p:15,css:'top:34%;width:112%'},
 {id:'w_angelw', s:'back',n:'てんしの はね',  p:20,css:'top:14%;width:150%'},
 {id:'w_batw',   s:'back',n:'こうもりの はね',p:18,css:'top:10%;width:150%'},
 {id:'w_butterw',s:'back',n:'ちょうちょの はね',p:22,css:'top:4%;width:150%'},
 {id:'w_fairyw', s:'back',n:'ようせいの はね',p:22,css:'top:2%;width:145%'},
 {id:'w_ladyw',  s:'back',n:'てんとうむしの はね',p:18,css:'top:8%;width:130%'},
 {id:'w_royal',  s:'back',n:'おうさまの マント',p:25,css:'top:20%;width:120%'},
 {id:'w_bag',    s:'back',n:'かわの リュック',p:15,css:'top:22%;width:52%;margin-left:36%'},
 {id:'w_turtle', s:'back',n:'こうらリュック',p:15,css:'top:22%;width:54%;margin-left:-36%'},
];
const wearItem=id=>WEAR.find(w=>w.id===id);
function randGenes(){const o={horn:-1,ear:-1,tail:-1};const k=pick(['horn','ear','tail']);o[k]=Math.floor(Math.random()*PARTS[k].length);return o} // しんだあと・いえで・はじめの モフは パーツ 1こ から
// みっくちゅで つづいた ちすじの ながさ（いまの モフ＝1、こども なら +1）
function bloodDepth(){const SP=['しんでしまった','いえで','ひとりだち','もりへ'];let d=1;const A=S.ancestors||[];for(let i=A.length-1;i>=0;i--){const p=A[i]?.partner;if(p&&!SP.includes(p))d++;else break}return d}
// せだいの パーツ：ぜんせ・ぜんぜんせ の パーツから えらぶ。かずは ちすじが つづいた せだいぶん（さいだい 3こ）
function inheritGenes(n=1){n=Math.max(1,Math.min(3,n));const pool=[];const add=g=>{if(!g)return;for(const k of ['horn','ear','tail'])if(g[k]>=0&&PARTS[k][g[k]])pool.push([k,g[k]])};
  add(S.genes);add((S.ancestors||[]).at(-1)?.genes);const o={horn:-1,ear:-1,tail:-1};
  const sh=pool.sort(()=>Math.random()-.5);for(const [k,v] of sh){if(['horn','ear','tail'].filter(x=>o[x]>=0).length>=n)break;if(o[k]<0)o[k]=v}
  // たりない ぶんは あたらしい パーツが めばえる
  while(['horn','ear','tail'].filter(x=>o[x]>=0).length<n){const k=pick(['horn','ear','tail'].filter(x=>o[x]<0));o[k]=Math.floor(Math.random()*PARTS[k].length)}
  return o}
function mixGenes(a,b){const o={};for(const k of ['horn','ear','tail']){o[k]=Math.random()<.1?(Math.random()<.5?-1:Math.floor(Math.random()*5)):(Math.random()<.5?(a?.[k]??-1):(b?.[k]??-1))}return o}
function geneName(gn){if(!gn)return 'なし';const t=['horn','ear','tail'].filter(k=>gn[k]>=0).map(k=>PARTS[k][gn[k]][1]);return t.length?t.join('・'):'なし'}
function noteParts(){try{notePartsFirst()}catch(e){}S.partsSeen??=[];for(const k of ['horn','ear','tail'])if(S.genes?.[k]>=0){const id=PARTS[k][S.genes[k]][0];if(!S.partsSeen.includes(id))S.partsSeen.push(id)}}
const FACE={idle:null,side:'o_side',back:'o_back',laugh:'o_laugh',wink:'o_wink',shy:'e_shy',eat:'e_eat',jump:'e_jump',angry:'e_angry',cry:'o_cry',sleep:'e_sleep',question:'o_question',surprised:'o_surprised',wave:'e_wave'};
const BADGE={angry:'💢',cry:'💧',sleep:'💤',question:'❓',surprised:'❗',laugh:'🎵',eat:'😋',shy:'💗',wink:'⭐',jump:'✨'};

/* ================= せいかく・すきなもの・せいかつリズム ================= */
const PERS={
 kuishinbo:{n:'くいしんぼう',d:'おなかが すきやすい。たべると とても よろこぶ',hunger:1.3,food:8},
 amaenbo: {n:'あまえんぼう',d:'さみしがりや。なでると とても よろこぶ',mood:1.3,pet:2},
 genki:   {n:'げんきっこ',  d:'あそぶのが だいすき。つかれやすい',play:1.5,energy:1.3},
 nonbiri: {n:'のんびりや',  d:'なにごとも ゆっくり。ねぼすけ',hunger:.8,mood:.8,play:.7,wake:1},
 kireizuki:{n:'きれいずき', d:'よごれると すぐ きげんが わるくなる。おふろが すき',dirty:2},
 wagamama:{n:'わがまま',    d:'いやいやが おおい。しつけが だいじ',iya:.15,fake:2},
 orikou:  {n:'おりこう',    d:'いうことを よく きく',iya:-.15,disc:1.5},
};
const FOODS={bread:{i:'🥐',n:'どんぐりパン'},berry:{i:'🍓',n:'もりのベリー'},honey:{i:'🍯',n:'はちみつ'},soup:{i:'🍲',n:'きのこスープ'},cake:{i:'🍰',n:'ふわふわケーキ'}};
const SLEEP={egg:[19,8],ball:[19,8],horn:[19,8],baby:[20,8],kids:[21,7],c_maru:[20,8],c_toge:[22,7],c_long:[21,8],c_tsuno:[21,6],c_bosa:[23,9],
 t_angel:[21,6],t_king:[22,7],t_wizard:[23,8],t_ninja:[1,9],t_devil:[0,10],
 f_gold:[22,7],f_angel:[21,6],f_king:[22,8],f_knight:[22,6],f_ninja:[2,10],f_wizard:[23,8],f_cyber:[1,9],f_snow:[21,7],f_sakura:[21,7],f_devil:[1,10],f_dark:[2,11],f_star:[1,9],f_cloud:[22,9],f_jelly:[23,8],f_wing:[21,6]};
const P=k=>(PERS[S.pers]||{})[k];
const RHY=[{id:'asa',n:'あさがた',b:20,w:5},{id:'std',n:'ふつう',b:21,w:7},{id:'late',n:'よふかし',b:23,w:8},{id:'yoru',n:'よるがた',b:1,w:10},{id:'shin',n:'しんや',b:3,w:12},{id:'yakin',n:'やきん（ひるに ねる）',b:9,w:17}];
const rhy=()=>(S&&S.rhythm)||{b:21,w:7};
const wrapH=h=>((h%24)+24)%24;
const offH=(h,base)=>{let d=wrapH(h-base);if(d>12)d-=24;return Math.max(-3,Math.min(3,d))};
function bedHours(){if(S&&S.rhythm)return [S.rhythm.b,S.rhythm.w];const b=SLEEP[curKey()]||[21,7];return [b[0],wrapH(b[1]+(P('wake')||0))]}
function isBed(d=new Date()){const [b,w]=bedHours();const h=d.getHours();return b<w?(h>=b&&h<w):(h>=b||h<w)}
const hh=h=>h+'じ';
function rollPers(){S.pers=pick(Object.keys(PERS));const f=Object.keys(FOODS);S.like=pick(f);S.hate=pick(f.filter(x=>x!==S.like));S.known=S.known||{}}

/* ================= 状態 ================= */
let S=null, override=null, walkTimer=0, idleFace='idle', evoBusy=false, zoom=2, inGame=false, soundOn=true;
try{soundOn=localStorage.getItem('mofupara_snd')!=='0'}catch(e){}

function load(){try{const t=localStorage.getItem(KEY);if(!t)return null;const s=JSON.parse(t);if(s.stage==null)return null;return migrate(s)}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(typeof publishSoon==='function')publishSoon()}
function migrate(s){
  s.hue??=0;s.colors??=[];s.gen??=1;s.ancestors??=[];s.friends??={};s.lastVisit??=Date.now();
  s.field??='forest';s.yarn??=0;s.inv??={};s.owned??=[];s.placed??=[];s.weight??=STAGES[s.stage].w;
  s.disc??=0;s.sick??=0;s.sickMin??=0;s.zeroMin??=0;s.call??=null;s.lastHunt??=0;s.lifeEnd??=null;
  netMig(s);
  s.weakMin??=0;s.genes??=randGenes();s.wear??={};s.wearOwned??=[];s.partsSeen??=[];s.digest??=[];s.known??={};if(!s.pers){const f=Object.keys(FOODS);s.pers=pick(Object.keys(PERS));s.like=pick(f);s.hate=pick(f.filter(x=>x!==s.like))}s.released??=[];s.daycare??=null;
  if(!s.ver){const o=s.stage;s.child='kids';if(o>=10){s.stage=6}else if(o>=5){s.stage=5;s._needTeen=true}else s.stage=Math.min(o,4);s.ver=2;s.mark=null}
  const st=s.stats||{};s.stats={neglect:0,night:0,play:0,pet:0,snack:0,info:0,feed:0,bath:0,miss:0,games:0,...st};
  return s;
}
function newPet(name,o={}){const n=Date.now();
  // せだいが かわったら、ほかの モフとの ハートは 0 に もどす（ともだちの つながりは のこす）
  if(o&&o.gen>1){if(o.friends)for(const k in o.friends)o.friends[k]=0;if(o.net?.friends)for(const k in o.net.friends)if(o.net.friends[k])o.net.friends[k].love=0}
const inh=S&&Math.random()<.4?S.pers:null;const r=migrate({hue:randomColor(),rainbow:Math.random()<RAINBOW_RATE,...o,name,born:n,last:n,hunger:80,mood:80,clean:100,energy:90,lights:true,sleeping:false,care:0,fluffs:[],acorns:o.acorns??0,snacks:0,snackDay:'',stage:0,form:null,seen:o.seen??['egg'],weight:5,visitor:null,lastVisit:n,disc:0,sick:0,call:null,lifeEnd:null,stats:null,ver:2,child:null,teen:null,mark:null,weakMin:0,pers:null,known:{},digest:[],persRolled:0});if(inh)r.pers=inh;return r}

const clamp=v=>Math.max(0,Math.min(100,v));
const isNight=(d=new Date())=>{const r=rhy(),h=d.getHours();return r.b<r.w?(h>=r.b&&h<r.w):(h>=r.b||h<r.w)};
const stg=()=>STAGES[S.stage];
const isEgg=()=>S.stage===0;
const curKey=()=>{const k=stg().k;return k==='final'?'f_'+S.form:k==='teen'?TEENS[S.teen||'angel'].k:k==='child'?CHILD[S.child]?.k||'kids':k};
const curName=()=>keyName(curKey());
function facePre(){const k=stg().k;if(k==='baby')return 'bx_';if(k==='child'&&(!S.child||S.child==='kids'))return 'kx_';const x='x_'+curKey()+'_';return IMG[x+'idle']?x:null}
function faceImg(f){const p=facePre();if(!p)return null;
  const m={laugh:'laugh',wink:'laugh',shy:'laugh',jump:'laugh',wave:'laugh',eat:'eat',angry:'angry',cry:'cry',sleep:'sleep'}[f];return m?p+m:null}
const faced=()=>!!facePre();
const weakLv=()=>isEgg()?0:S.weakMin>=360?2:S.weakMin>=120?1:0;
// たいちょうの かいふく ぐあい（ようす がめん よう）
function healthLine(){if(isEgg()||!S.weakMin)return '';const w=S.weakMin;
  const bad=S.hunger<=5||S.mood<=5||S.clean<=5||(S.sick&&S.sickMin>180);
  const why=[S.sick?'💊 びょうきを なおす':'',S.hunger<=5?'🍙 ごはん':'',S.mood<=5?'🤲 なでる・あそぶ':'',S.clean<=5?'🛁 おふろ':''].filter(Boolean).join('・');
  const fmt=m=>m<60?`やく${Math.max(1,Math.ceil(m/10)*10)}ぷん`:`やく${Math.round(m/60*2)/2}じかん`;
  if(bad)return `<div class="hl bad">⚠️ たいちょうが わるく なっているよ<br><small>${why||'おせわ'} を してあげてね</small></div>`;
  const toOk=w/2,toLv=weakLv()>=2?(w-359)/2:weakLv()?(w-119)/2:0;
  return `<div class="hl">🩹 たいちょう かいふくちゅう… あと${fmt(toOk)}${toLv>0?`<br><small>${weakLv()>=2?'きとく':'よわっている じょうたい'}から ぬけるまで ${fmt(toLv)}</small>`:''}${S.sleeping?'<br><small>💤 ねている あいだは かいふくが とまるよ</small>':S.sick?'<br><small>びょうきも はやく なおしてあげてね</small>':''}</div>`}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= 毛色 ================= */
const cdist=(a,b)=>{const d=Math.abs(((a-b)%360+360)%360);return Math.min(d,360-d)};
function nearColor(h){let best=COLORS[0];for(const c of COLORS)if(cdist(c.h,h)<cdist(best.h,h))best=c;return best}
function colorName(p){if(p.rainbow)return 'にじいろ';const c=nearColor(p.hue);return cdist(c.h,p.hue)>12?c.n+'っぽい いろ':c.n}
function randomColor(){let r=Math.random()*COLORS.reduce((a,c)=>a+c.w,0);for(const c of COLORS){if((r-=c.w)<0)return c.h}return 0}
function mixHue(a,b){const ra=a*Math.PI/180,rb=b*Math.PI/180;let m=Math.atan2(Math.sin(ra)+Math.sin(rb),Math.cos(ra)+Math.cos(rb))*180/Math.PI;if(cdist(a,b)>170)m+=Math.random()<.5?0:180;return Math.round(((m+rnd(-25,25))%360+360)%360)}
const rbShift=()=>Math.floor(Date.now()/350)%12*30;
const petShift=()=>(S.rainbow?rbShift():S.hue)+(S.tangle>Date.now()?60:0);
function setImg(el,src,shift){el.src=recolorURL(src,shift,()=>{if(el.isConnected)el.src=recolorURL(src,shift)})}
function noteColor(){const n=S.rainbow?'にじいろ':nearColor(S.hue).n;if(!S.colors.includes(n))S.colors.push(n)}

/* ================= 音 ================= */
let AC=null;
function beep(notes=[880,1175]){if(!soundOn)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();let t=AC.currentTime;for(const f of notes){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.13);t+=.14}}catch(e){}}

/* ================= 時間の流れ ================= */
const ideal=()=>stg().w;
function needs(){if(isEgg()||S.sleeping)return null;
  if(S.sick)return 'びょうき';if(S.hunger<20)return 'おなかすいた';if(S.clean<25||S.fluffs.length>=3)return 'よごれてる';if(S.mood<20)return 'さみしい';return null}
function simulate(now){
  if(S&&S.dead){S.last=now;return}
  if(S.daycare)return;
  let t=S.last; if(now<=t)return;
  const steps=Math.min(Math.floor((now-t)/MIN),60*24*3);
  for(let i=0;i<steps;i++){
    t+=MIN; if(isEgg())continue;
    const d=new Date(t);
    const bed=isBed(d);
    if(!S.sleeping&&(S.energy<=5||((S.energy<=20||bed)&&t>(S.awakeTill||0)))){S.sleeping=true;S.nap=!bed;S.lightMin=0} // げんきが 20を きったら じぶんで おひるね
    if(S.sleeping&&!bed&&!S.nap&&S.energy<50)S.nap=true; // げんきが たりない あさは ねぼう（95まで ねる）
    if(S.sleeping&&!bed&&(!S.nap||S.energy>=95)){S.sleeping=false;S.nap=false;S.lights=true}
    if(S.sleeping&&bed&&S.lights){S.lightMin=(S.lightMin||0)+1;if(S.lightMin===30){S.stats.miss++;S.mood=clamp(S.mood-10)}}
    const sl=S.sleeping, k=S.sick?1.5:1;
    if(S.debt>0){if(sl)S.debt=Math.max(0,S.debt-(S.lights?1:2));else if(S.debt>=180&&!S.debtMiss){S.debtMiss=1;S.stats.miss++}}else S.debtMiss=0;
    const dk=!sl&&S.debt>0?1.5:1;
    S.hunger=clamp(S.hunger-(sl?1/9:1/4)*k*(P('hunger')||1));
    S.energy=clamp(S.energy+(sl?(S.lights?0.6:1.2)*(S.placed.includes('bear')?1.25:1):-1/5*k*dk*(P('energy')||1)));
    let md=-1/5*(P('mood')||1); if(S.hunger<20)md-=1/3; if(S.clean<30)md-=1/4*(P('dirty')||1); if(S.sick)md-=1/4; if(sl)md=-1/12;
    S.mood=clamp(S.mood+md);
    if(S.stage===5){S.fmin??={};S.fmin[S.field]=(S.fmin[S.field]||0)+1}
    if(S.digest.length&&t>=S.digest[0]){S.digest.shift();if(S.fluffs.length<6)S.fluffs.push({x:rnd(10,85),y:rnd(0,14)})}
    if(!sl&&Math.random()<1/600&&S.fluffs.length<4)S.fluffs.push({x:rnd(10,85),y:rnd(0,14)});
    S.clean=clamp(S.clean-1/12-S.fluffs.length/20+(S.placed.includes('plant')?1/40:0));
    if(!sl&&!S.sick){
      let p=1/5000; if(S.clean<25)p+=1/250; if(S.weight>ideal()*1.5)p+=1/500; if(S.snacks>4)p+=1/800;
      if(Math.random()<p)getSick();
    }
    if(S.sick)S.sickMin++;
    if(!sl&&(S.hunger<20||S.clean<25||S.mood<20))S.stats.neglect++;
    if(!sl&&S.lights&&isNight(d))S.stats.night++;
    if(!sl){const bad=S.hunger<=5||S.mood<=5||S.clean<=5||(S.sick&&S.sickMin>180);S.weakMin=bad?S.weakMin+(S.sick&&S.sickMin>360?2:1):Math.max(0,S.weakMin-2)}
    // よびだし
    const nd=needs();
    if(S.call){S.call.min++;
      if(S.call.type==='need'&&!nd)S.call=null;
      else if(S.call&&S.call.min>15){if(S.call.type==='need'&&!S.call.missed){S.stats.miss++;S.call.missed=1}if(S.call.type==='fake')S.call=null}}
    else if(nd)S.call={type:'need',min:0,t};
    else if(!sl&&S.stage>=3&&Math.random()<(P('fake')||1)*(S.debt>0?2:1)/150)S.call={type:'fake',min:0,t};
  }
  S.last=t;
}
function getSick(){S.sick=1;S.sickMin=0;S.mites=Math.floor(rnd(5,9));}

/* ================= 進化・寿命 ================= */
function targetStage(){const age=Date.now()-S.born;let i=0;STAGES.forEach((s,j)=>{if(age>=s.at)i=j});return i}
function snap(){return{...S.stats,care:S.care,acorns:S.stats.acorn||0}}
function delta(){const m=S.mark||{};const d={};for(const k in S.stats)d[k]=(S.stats[k]||0)-(m[k]||0);d.care=S.care-(m.care||0);d.acorn=(S.stats.acorn||0)-(m.acorns||0);return d}
function decideChild(){const d=delta();if(d.miss>=2||d.neglect>=60)return 'bad';
  const sc={kids:4,maru:d.feed+d.snack*2+(S.weight>ideal()*1.2?5:0),toge:d.play*2+d.games*2,long:d.bath*2+d.pet,tsuno:S.disc/10+d.acorn*.5};
  return Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0]}
function decideTeen(){
  const d=delta();
  if(d.miss>=4||d.neglect>=240||(S.child==='bad'&&(d.miss>=2||d.neglect>=120)))return 'devil';
  const sc={angel:d.pet*1.2+d.bath*2,king:d.acorn*1.2,wizard:d.snack*3+d.info*2+d.games*2,ninja:d.night*.2+d.play*1.5};
  const cb={maru:'wizard',toge:'ninja',long:'angel',tsuno:'king'}[S.child];if(cb)sc[cb]+=6;
  if(S.field==='sky')sc.angel+=5;if(S.field==='forest')sc.king+=5;if(S.field==='lake')sc.wizard+=5;
  return Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0];
}
function decideFinal(){
  const d=delta(), m=new Date().getMonth()+1, to=TEENS[S.teen||'angel'].to;
  if(S.teen==='devil')return (d.neglect>=600||d.miss>=8)?'dark':(S.disc>=70&&d.miss<=1?'ninja':'devil');
  if(d.miss>=8||d.neglect>=900)return 'devil';
  if(to.includes('gold')&&d.neglect<60&&d.miss<=1&&S.disc>=60&&d.care>=120)return 'gold';
  {const g=S.genes||{},h=new Date().getHours(),P=S.pers;
   const sp=[['yurei',h<3,9],['nekomata',g.ear===0&&(g.tail===4||d.night>=120),8],['kyubi',g.tail===1&&(S.gen||1)>=3,8],['dragon',g.tail===3,6],['tsuki',g.ear===1&&(h>=19||h<5),6],
     ['penguin',S.field==='lake'&&(m===12||m<=2),5],['mochi',P==='nonbiri'&&(m===1||d.pet+d.feed>=40),5],['cake',P==='kuishinbo'&&d.snack>=8,5],['plush',P==='amaenbo'&&d.pet>=25,5],
     ['lion',P==='genki'&&d.play>=15,5],['flame',(m>=6&&m<=8)&&d.play>=20,5],['golem',g.horn>=0&&d.acorn>=20,5],['thunder',P==='wagamama'&&S.disc<40,6],['cactus',d.bath<=1&&d.neglect<60,4],['owl',d.info>=6&&d.night>=60,4],['toy',d.games>=12,4]].filter(x=>x[1]);
   if(sp.length&&Math.random()<.6)return sp.sort((a,b)=>b[2]-a[2])[0][0]}
  {const r=rareFinal(d);if(r)return r}
  const fm=S.fmin||{},tot=Object.values(fm).reduce((a,b)=>a+b,0);const main=Object.entries(fm).sort((a,b)=>b[1]-a[1])[0];
  if(main&&tot>0&&main[1]/tot>.6&&Math.random()<.5){const F=main[0],np=S.pers==='nonbiri'?20:0;
    if(NEW_FIELDS[F]){const nf=newFieldForm(F,d);if(nf)return nf}
    const fs={lake:{mermaid:d.play*2,jelly:d.snack*3+d.info*2+np,lily:d.bath*2+d.pet},sky:{wing:d.play*2,cloud:d.bath+d.feed*.5+np,star:d.night*.2+5},forest:{kinoko:d.feed*1.5,donguri:d.acorn*1.2,koke:d.pet*1.2+np}}[F];
    if(fs)return Object.entries(fs).sort((a,b)=>b[1]-a[1])[0][0]}
  const sc={king:d.acorn*1.2,knight:d.play*2+S.disc*.3,ninja:d.night*.15,wizard:d.snack*3+(S.weight>ideal()*1.3?15:0),cyber:d.info*2+d.games*3,angel:d.pet*1.2,snow:(m===12||m<=2)?30:0,sakura:(m>=3&&m<=5)?30:0,gold:0};
  const b=FIELDS[S.field].bonus;for(const k in b)sc[k]+=b[k];
  return Object.entries(sc).filter(([k])=>to.includes(k)).sort((a,b)=>b[1]-a[1])[0][0];
}
function enterStage(){
  const k=stg().k;
  if(k==='child')S.child=decideChild();
  if(k==='teen')S.teen=decideTeen();
  if(k==='final'){addW(20);S.form=decideFinal();S.lifeEnd=S.born+stg().at+rnd(5,9)*DAY}
  S.mark=snap();S.hinted=null;if(k==='baby')noteParts();if(k==='teen')S.fmin={};
  if(!S.seen.includes(curKey()))S.seen.push(curKey());
}
function checkEvolve(animate){
  if(evoBusy||inGame||S.daycare)return;
  if(S._needTeen){S._needTeen=false;S.teen=decideTeen();S.mark=snap();if(!S.seen.includes(curKey()))S.seen.push(curKey())}
  const tg=targetStage(); if(tg<=S.stage)return;
  if(weakLv()>=2&&animate)return;
  const from=curName(), oldIdeal=ideal();
  if(animate){S.stage++;enterStage()}else{while(S.stage<tg){S.stage++;enterStage()}}
  S.weight=Math.round(S.weight*ideal()/oldIdeal);
  S.sleeping=false; save();
  if(!animate){render();showEvo(from);return}
  evoBusy=true; override=null; setZoom(2);
  const w=$('#mofuWrap'); speak('…おや？ ようすが…！',2200); w.classList.add('evo');w.classList.remove('hint');
  setTimeout(()=>$('#evoFlash').classList.add('go'),900);
  setTimeout(()=>{evoBusy=false;render();evoBusy=true;w.classList.remove('evo')},1900);
  setTimeout(()=>{$('#evoFlash').classList.remove('go');evoBusy=false;showEvo(from)},3400);
}
function checkHint(){
  const nx=STAGES[S.stage+1];if(!nx||S.stage<3||evoBusy)return;
  if(weakLv()>=2){$('#mofuWrap').classList.remove('hint');return}
  const left=nx.at-(Date.now()-S.born);
  const on=left>0&&left<60*MIN;$('#mofuWrap').classList.toggle('hint',on);
  if(on&&S.hinted!==S.stage){S.hinted=S.stage;toast('✨ ようすが おかしい… もうすぐ しんかしそう！');speak('なんだか からだが むずむず…',2500);beep([660,990])}
}
function showEvo(from){
  $('#mofuWrap').classList.remove('silh','evo');
  const fin=stg().k==='final';
  if(S.stage===1)noteColor();
  $('#evoTitle').textContent=S.stage===1?'うまれた！':'しんかした！';
  setImg($('#evoImg'),IMG[curKey()],S.hue);
  const hint=stg().k==='child'?CHILD[S.child].hint:stg().k==='teen'?TEENS[S.teen].hint:'';
  $('#evoText').innerHTML=(S.stage===1?`もふもふの玉から <b>${esc(S.name)}</b> が うまれたよ！<br>けいろは <b>${S.rainbow?'🌈 ':''}${colorName(S)}</b>！`:`<b>${esc(S.name)}</b> は ${from} から<br>✨<b>${curName()}</b>✨ に しんかした！`)+(fin?`<br><small>${FINALS[S.form].hint}…</small>`:hint?`<br><small>${hint}…</small>`:'');
  $('#pEvo').classList.add('on'); beep([660,880,1320]);
  setTimeout(()=>setFace(faced()?'jump':'idle',2200),300);
}
function checkEnd(){
  if(S.dead||S.daycare||evoBusy||inGame||document.querySelector('#pMenu.on.end'))return;
  if(S.weakMin>=720){death();return}
  if(S.lifeEnd&&Date.now()>=S.lifeEnd)ending('life');
}
function ending(kind){
  S.__g=kind==='life'?inheritGenes():randGenes();
  const old={name:S.name,form:S.form,genes:S.genes,hue:S.hue,rainbow:!!S.rainbow,gen:S.gen,partner:kind==='life'?'ひとりだち':'いえで'};
  const life=kind==='life';
  const hue=life?Math.round(((S.hue+rnd(-20,20))%360+360)%360):randomColor();
  const rainbow=life?Math.random()<(S.rainbow?0.3:RAINBOW_RATE):Math.random()<RAINBOW_RATE;
  if(life){addReleased(S.field);toElder(parentSnap(),'')}
  setZoom(2);
  menu(life?'たびだちの とき':'いえで…',
    life?`<img class="evoImg" id="endImg" alt=""><b>${esc(S.name)}</b> は りっぱな ${curName()} に なって、<br>もりの おくへ たびだっていった。<br><br>あとには ちいさな <b>もふもふの玉</b> が のこされていたよ。`
        :`<img class="evoImg" id="endImg" alt="" style="opacity:.35"><b>${esc(S.name)}</b> は ${S.sickMin>=720?'びょうきが つらくて':'おなかも すいて さみしくて'}、<br>ロッジを でていってしまった…<br><br>しばらくして、もりの どうぶつが あたらしい <b>もふもふの玉</b> を とどけてくれた。`,
    [{i:'🧶',t:'あたらしい 玉を そだてる',f:()=>{
      const keep={seen:S.seen,colors:S.colors,acorns:S.acorns,friends:S.friends,gen:S.gen+1,hue,rainbow,ancestors:[...S.ancestors,old],field:S.field,yarn:S.yarn,inv:S.inv,owned:S.owned,placed:S.placed,net:S.net,released:S.released,partsSeen:S.partsSeen,wearOwned:S.wearOwned,genes:S.__g};
      const nm=S.name; S=newPet(nm,keep); save(); render(); closeMenu(); setTimeout(()=>{wobble();speak('…ころん',1500)},600); openRename(true);
    }}],'end');
  setImg($('#endImg'),IMG[curKey()],S.hue);
}

function death(){
  S.__g=randGenes();
  const old={name:S.name,form:S.form,genes:S.genes,key:curKey(),hue:S.hue,rainbow:!!S.rainbow,gen:S.gen,partner:'しんでしまった'};
  S.dead={old,sick:!!S.sick,days:Math.floor((Date.now()-S.born)/DAY)};save();
  try{notifyDeath()}catch(e){console.warn(e)}
  try{publishSoon(true)}catch(e){}
  setZoom(2);evoBusy=true;$('#mofuWrap').classList.remove('hint');
  render();
  beep([523,440,349,262]);
  setTimeout(deathScreen,1800);
}
function deathScreen(){
  const D=S.dead;if(!D)return;const old=D.old;evoBusy=true;
  {
    menu('さようなら…',`<img class="evoImg" id="endImg" alt=""><b>${esc(S.name)}</b> は ${D.sick?'びょうきが なおらなくて':'おなかが すいて さみしくて'}、<br>しんでしまった…<br><br><small>${keyName(old.key)}・${D.days}にち いきたよ</small>`,
     [{i:'🌼',t:'おはかに おはなを そなえる',stay:true,f:()=>{
       menu('おばけに なって…',`<img class="evoImg" id="ghostImg" alt="" style="animation:ghostUp 3s ease-in-out infinite">おはなを そなえると、<br><b>${esc(S.name)}</b> は おばけに なって<br>そっと てを ふってくれた。<br><br><small>こんどは いっぱい おせわしてあげてね</small>`,
        [{i:'🧶',t:'あたらしい 玉を むかえる',f:()=>{
          if(!S.seen.includes('ghost'))S.seen.push('ghost');
          const keep={seen:S.seen,colors:S.colors,acorns:S.acorns,friends:S.friends,gen:S.gen+1,hue:randomColor(),rainbow:Math.random()<RAINBOW_RATE,ancestors:[...S.ancestors,old],field:S.field,yarn:S.yarn,inv:S.inv,owned:S.owned,placed:S.placed,net:S.net,released:S.released,partsSeen:S.partsSeen,wearOwned:S.wearOwned,genes:S.__g};
          S=newPet(S.name,keep);evoBusy=false;save();render();closeMenu();setTimeout(()=>{wobble();speak('…ころん',1500)},600);openRename(true);
        }}],'end');
       setImg($('#ghostImg'),IMG.ghost,old.hue);
     }}],'end');
    $('#endImg').src=IMG.grave;
  }
}

/* ================= 表情 ================= */
function pickFace(){
  if(evoBusy)return 'idle';
  if(override&&Date.now()<override.until)return override.face;
  override=null;
  if(isEgg())return 'idle';
  if(S.sleeping)return 'sleep';
  if(S.sick)return 'cry';
  if(S.hunger<20)return 'angry';
  if(S.clean<25||S.mood<20)return 'cry';
  if(S.call&&S.call.type==='fake')return 'angry';
  if(S.energy<20)return 'question';
  if(walkTimer>Date.now())return 'side';
  return idleFace;
}
function setFace(f,ms=2200,say){override={face:f,until:Date.now()+ms};if(say)speak(say,ms);render()}
function speak(t,ms=2000){const b=$('#bubble');b.textContent=t;b.classList.add('show');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('show'),ms)}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),2000)}
function fx(ch,x,y){const e=document.createElement('div');e.className='fx';e.textContent=ch;const r=$('#mofuWrap').getBoundingClientRect(),a=$('#app').getBoundingClientRect();e.style.left=(x??(r.left-a.left+r.width/2+rnd(-40,40)))+'px';e.style.top=(y??(r.top-a.top+20))+'px';$('#app').appendChild(e);setTimeout(()=>e.remove(),1300)}
function wobble(){const w=$('#mofuWrap');w.classList.remove('wobble');void w.offsetWidth;w.classList.add('wobble');setTimeout(()=>w.classList.remove('wobble'),1600)}

/* ================= 描画 ================= */
const barColor=v=>v>60?'#7cc96b':v>30?'#f0b84a':'#e5634f';
function render(){
  for(const[k,id]of[['hunger','bHunger'],['mood','bMood'],['clean','bClean'],['energy','bEnergy']]){const e=$('#'+id);e.style.width=S[k]+'%';e.style.background=barColor(S[k])}
  const days=Math.floor((Date.now()-S.born)/DAY);
  $('#nmName').textContent=S.name; $('#nmAge').textContent=curName()+'・'+days+'日め';
  const d=new Date(); $('#clock').textContent=(isNight()?'🌙 ':'☀️ ')+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');
  $('#snd').textContent=soundOn?'🔔':'🔕';
  document.body.classList.toggle('night',isNight());
  document.body.classList.toggle('lightsoff',!S.lights);
  document.body.classList.toggle('calling',!!S.call);
  $('#sky1').setAttribute('stop-color',isNight()?'#0e1a46':'#8fd3ff');$('#sky2').setAttribute('stop-color',isNight()?'#2d3b7a':'#dff4ff');
  $('#stars').setAttribute('opacity',isNight()?1:0);$('#sun').setAttribute('opacity',isNight()?0:1);
  $('#bulb').setAttribute('fill',S.lights?'#fff4b8':'#555');
  $('#vForest').style.display=S.field==='forest'?'':'none';$('#vLake').style.display=S.field==='lake'?'':'none';$('#vSky').style.display=S.field==='sky'?'':'none';
  const f=pickFace(), st=stg();
  let src=IMG[curKey()], badge='';
  const wl=weakLv();
  const xp=facePre(), ownWeak=wl&&xp&&xp.startsWith('x_');
  if(ownWeak){src=IMG[xp+(wl>=2?'sleep':'cry')];badge=wl>=2?'⚠️':'💦'}
  else if(wl){src=IMG[wl>=2?'critical':'weak'];badge=wl>=2?'⚠️':''}
  else if(faceImg(f))src=IMG[faceImg(f)];
  if(!wl&&!faceImg(f)&&f!=='idle'&&f!=='side'&&f!=='back')badge=BADGE[f]||'';
  if(wl){}else if(S.sick&&!S.sleeping)badge='🤒';else if(S.tangle>Date.now()&&!badge)badge='🌀';
  if(!evoBusy){const w=$('#mofuWrap');if(w.classList.contains('silh')||w.classList.contains('evo'))w.classList.remove('silh','evo')}
  if(S.dead){const m=$('#mofu');if(m.dataset.s!=='grave'){m.src=IMG.grave;m.dataset.s='grave'}m.style.filter='';$('#badge').textContent='';$('#look').innerHTML='';$('#lookB').innerHTML='';return}
  if(evoBusy&&S.weakMin>=720)return;
  const m=$('#mofu'); const url=recolorURL(src,petShift(),render); if(m.dataset.s!==url){m.src=url;m.dataset.s=url}
  m.style.filter=(ownWeak?(wl>=2?'saturate(.35) brightness(.85) ':'saturate(.6) '):'')+(f==='sleep'&&!faced()?'brightness(.85) ':'')+(S.sick?'saturate(.7) ':'')+'drop-shadow(0 2px 2px #0002)';
  const bd=$('#badge'); if(bd.textContent!==badge)bd.textContent=badge;
  const w=$('#mofuWrap'); w.style.width=`min(${52*st.sc}vw,${230*st.sc}px)`;
  w.classList.toggle('sleep',f==='sleep'); w.classList.toggle('walk',f==='side'&&walkTimer>Date.now());
  const fat=Math.max(.85,Math.min(1.7,S.weight/ideal())); $('#mofuBody').style.transform=`scale(${1+(fat-1)*.35},${1-(fat-1)*.08})`;
  renderRoom(); renderGuest(); renderDecor(); renderParent(); renderLook(wl); renderFoot(); updMail();
  const sg=$('#stage'); sg.querySelectorAll('.fluff').forEach(e=>e.remove());
  S.fluffs.forEach((fl,i)=>{const e=document.createElement('div');e.className='fluff';e.style.left=fl.x+'%';e.style.bottom=fl.y+'%';e.onclick=ev=>{ev.stopPropagation();S.fluffs.splice(i,1);S.clean=clamp(S.clean+8);S.care++;S.yarn++;fx('🧶',ev.clientX-$('#app').getBoundingClientRect().left,ev.clientY-60);save();render()};sg.appendChild(e)});
  if(zoom===3)renderCell();
}
function renderDecor(){
  const key=S.placed.join(',');const el=$('#decor');if(el.dataset.k===key)return;el.dataset.k=key;
  $('#decorB').innerHTML=bigDecorHTML(S.placed);el.innerHTML=S.placed.filter(id=>shopItem(id)?.t!=='big').map(id=>{const it=shopItem(id);return it?`<div class="dc" style="left:${it.x}%;bottom:${it.y}%">${it.i}</div>`:''}).join('');
}

/* ================= パーツ・きせかえ ================= */
let lookKey='';
function renderLook(wl){
  const show=S.stage>=3&&!wl&&!(evoBusy&&S.weakMin>=720);const sh=petShift();
  const w=S.wear||{};const gn=S.genes||{};
  const key=[show,sh,gn.horn,gn.ear,gn.tail,w.head,w.face,w.neck,curKey()].join('|');if(key===lookKey)return;lookKey=key;
  for(const [id,wh] of [['#look','f'],['#lookB','b']]){const box=$(id);box.innerHTML=show?partsHTML(gn,w,wh):'';
  box.querySelectorAll('img[data-k]').forEach(el=>setImg(el,IMG[el.dataset.k],sh));
  box.querySelectorAll('img[data-w]').forEach(el=>el.src=IMG[el.dataset.w])}
}
function partsHTML(gn,w,wh){
  gn=gn||{};w=w||{};let h='';const B=wh!=='f',Fr=wh!=='b';
  {
    const hideHead=!!w.head&&!wearItem(w.head)?.keep;
    if(B&&gn.tail>=0)h+=`<img class="pt" data-k="${PARTS.tail[gn.tail][0]}" style="z-index:0;${PARTS.tail[gn.tail][3]||'right:-20%;bottom:6%;width:44%'}" alt="">`;
    if(B&&gn.ear>=0&&!hideHead)h+=`<img class="pt" data-k="${PARTS.ear[gn.ear][0]}" style="z-index:0;left:50%;transform:translateX(-50%);${PARTS.ear[gn.ear][3]||`bottom:60%;width:${gn.ear===1?70:88}%`}" alt="">`;
    if(B&&gn.horn>=0&&!hideHead){const pr=PARTS.horn[gn.horn];h+=`<img class="pt" data-k="${pr[0]}" style="z-index:0;bottom:${pr[2]?74:88}%;left:50%;width:${pr[2]?66:20}%;transform:translateX(-50%)" alt="">`}
    for(const s of ['back','neck','face','head'])if(w[s]&&(s==='back'?B:Fr)){const it=wearItem(w[s]);if(it)h+=`<img class="pt wr" data-w="${it.id}" style="z-index:${s==='back'?0:3};left:50%;transform:translateX(-50%);${it.css}" alt="">`}
  }
  return h;
}
// ほかの もふもふ（ともだち・ひろば）を パーツ・きせかえ つきで かく
const EYE={f_nekomata:[.46,.30,.18],f_kyubi:[.51,.52,.14],f_dragon:[.475,.37,.21],f_tsuki:[.5,.35,.25],f_yurei:[.5,.35,.25],f_cake:[.51,.36,.22],f_mochi:[.41,.47,.24],f_plush:[.49,.37,.32],f_toy:[.5,.4,.26],f_owl:[.48,.38,.3],f_lion:[.49,.45,.27],f_penguin:[.31,.33,.22],f_flame:[.5,.42,.31],f_golem:[.5,.36,.24],
 f_thunder:[.49,.42,.22],f_cactus:[.53,.33,.4],f_hana:[.47,.5,.27],f_mitsu:[.48,.45,.25],f_chou:[.49,.42,.19],f_yeti:[.49,.47,.22],f_kori:[.49,.47,.22],f_snowman:[.43,.45,.31],
 f_komori:[.49,.5,.18],f_hotaru:[.52,.51,.18],f_mogura:[.51,.51,.26],f_tsukiyo:[.52,.52,.27],f_niji:[.5,.53,.28],f_yume:[.5,.54,.25],f_pumpkin:[.48,.55,.21],f_xtree:[.53,.42,.25],f_hanabi:[.5,.33,.23]};
const EREF=[.5,.42,.24],AREF=1.1735;
// きせかえ・パーツを キャラの 目の位置に あわせる
function fitLook(lk,key,a){if(!lk)return;const e=EYE[key];if(!e||!a){lk.style.cssText='';return}
  const s=e[2]/EREF[2],px=e[0],py=e[1]/a,rx=EREF[0],ry=EREF[1]/AREF;
  const tx=(px-s*rx)*100,ty=(py-s*ry)*AREF*100;
  lk.style.cssText=`inset:auto;left:0;top:0;width:100%;height:${(100*a/AREF).toFixed(2)}%;transform-origin:0 0;transform:translate(${tx.toFixed(2)}%,${ty.toFixed(2)}%) scale(${s.toFixed(3)})`}
function fitTall(img,box,lk,kf){const f=()=>{const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return;const a=w/h;box.style.width=(a<.87?Math.round(a/.87*100):100)+'%';box.style.marginLeft=box.style.marginRight='auto';if(lk)for(const l of lk)fitLook(l,kf(),a)};img.addEventListener('load',f);if(img.complete)f()}
function drawMofu(el,p){
  const shift=p.rainbow?0:(p.hue||0);
  const sh2=p.stage>=3&&p.stage!=null;
  el.innerHTML=`<div class="mb"><div class="lk">${sh2?partsHTML(p.genes,p.wear,'b'):''}</div><img class="base" alt=""><div class="lk lkf">${sh2?partsHTML(p.genes,p.wear,'f'):''}</div></div>`;
  fitTall(el.querySelector('.base'),el.querySelector('.mb'),el.querySelectorAll('.lk'),()=>p.key);
  setImg(el.querySelector('.base'),IMG[p.key]||IMG.o_front,shift);
  el.querySelectorAll('.lk img[data-k]').forEach(i=>setImg(i,IMG[i.dataset.k],shift));
  el.querySelectorAll('.lk img[data-w]').forEach(i=>i.src=IMG[i.dataset.w]);
}

/* ================= へやの はいけい ================= */
const ROOMS={forest:{k:'bg_forest',r:1.7915,rx:.5,ry:.66,top0:120},lake:{k:'bg_lake',r:1402/820,rx:.535,ry:.896},sky:{k:'bg_sky',r:1469/820,rx:.55,ry:.83},flower:{k:'bg_flower',r:1466/820,rx:.5,ry:.66},snowmt:{k:'bg_snowmt',r:1466/820,rx:.52,ry:.64},cave:{k:'bg_cave',r:1466/820,rx:.55,ry:.64}};
function placeRoom(box,field){
  const ss=evSeason(),sk=(IMG['bg_'+field+'_'+ss]&&'bg_'+field+'_'+ss)||(field==='forest'&&SEASON_ROOM[ss]);
  const R=(sk&&IMG[sk]?{...(ROOMS[field]||ROOMS.forest),k:sk,...(sk==='bg_xmas'||sk==='bg_halloween'?{ry:.73}:{})}:null)||(ROOMS[field]&&IMG[ROOMS[field].k]?ROOMS[field]:null)||ROOMS[{flower:'forest',snowmt:'lake',cave:'forest'}[field]]||ROOMS[field];if(!R||!IMG[R.k]){box.classList.remove('on');return false}
  box.classList.add('on');const img=box.querySelector('img'),bl=box.querySelector('.blur');
  if(img.dataset.k!==R.k){img.src=IMG[R.k];img.dataset.k=R.k;bl.style.backgroundImage=`url(${IMG[R.k]})`}
  const a=$('#app').getBoundingClientRect(),st=$('#stage').getBoundingClientRect();
  const feetY=(a.height-150)-st.height*.04;const top0=R.top0||60;
  const W=Math.max(a.width*1.05,(feetY-top0)/(R.ry*R.r));const H=W*R.r;
  img.style.width=W+'px';img.style.height=H+'px';img.style.left=(a.width/2-R.rx*W)+'px';img.style.top=(feetY-R.ry*H)+'px';
  return true;
}
let roomKey='';
function renderRoom(force){const k=S.field+'|'+innerWidth+'x'+innerHeight;if(!force&&k===roomKey)return;roomKey=k;const on=placeRoom($('#roomBg'),S.field);$('#scene svg').style.visibility=on?'hidden':'visible'}
addEventListener('resize',()=>S&&renderRoom(true));

/* ================= ズーム ================= */
const ACTS={
 0:[['💌','ともだち',friends],['🌳','ひろば',plaza],['🏆','イベント',eventMenu],['📔','にっき',diaryMenu],['📗','ずかん',zukan]],
 1:[['🧹','そうじ',cleanAll],['🔍','さがす',hunt],['🛒','おみせ',shop],['🪑','もようがえ',decorMenu],['🧺','あずける',daycare]],
 2:[['🍙','ごはん',foodMenu],['🎮','あそぶ',playMenu],['🛁','おふろ',bath],['📢','しかる',scold],['💡','でんき',light]],
 3:[['📖','ようす',info],['🦠','けダニ',()=>toast(S.sick?'けダニを タップして やっつけよう！':'いまは けダニは いないよ')],['💊','くすり',useMedicine],['✏️','なまえ',()=>openRename(false)],['⚙️','せってい',settings]],
};
function setZoom(z){
  zoom=z; document.body.classList.remove('z0','z1','z2','z3'); document.body.classList.add('z'+z);
  document.querySelectorAll('#dial button').forEach(b=>b.classList.toggle('on',+b.dataset.z===z));
  $('#acts').innerHTML=ACTS[z].map((a,i)=>`<button data-i="${i}"><b>${a[0]}</b>${a[1]}</button>`).join('');
  $('#acts').querySelectorAll('button').forEach(b=>b.onclick=()=>ACTS[z][+b.dataset.i][2]());
  if(z===0)renderMap(); if(z===3){renderCell();renderMites()}else $('#mites').innerHTML='';
}
function renderMap(){
  const here=S.field;
  const pin=(f,x,y)=>here===f?`<g transform="translate(${x} ${y})"><circle r="26" fill="#fff" stroke="#7b5bb5" stroke-width="4"/><image id="mapPet" href="" x="-24" y="-26" width="48" height="48"/><text y="44" text-anchor="middle" font-size="12" font-weight="800" fill="#4a2e1c">いまここ</text></g>`:'';
  $('#mapView').innerHTML=`<svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid meet">
   <image href="${IMG.bg_map}" x="0" y="0" width="400" height="600" preserveAspectRatio="xMidYMid slice"/>
   <g class="area" data-f="sky"><ellipse cx="259" cy="95" rx="75" ry="60" fill="transparent"/><rect x="207" y="148" width="104" height="24" rx="12" fill="#fff8ecdd"/><text x="259" y="165" text-anchor="middle" font-size="14" font-weight="800" fill="#4a2e1c">そらの しま</text></g>
   <g class="area" data-f="lake"><ellipse cx="335" cy="440" rx="70" ry="60" fill="transparent"/><rect x="283" y="440" width="104" height="24" rx="12" fill="#fff8ecdd"/><text x="335" y="457" text-anchor="middle" font-size="14" font-weight="800" fill="#4a2e1c">みずうみ</text></g>
   <g class="area" data-f="forest"><ellipse cx="75" cy="420" rx="75" ry="70" fill="transparent"/><rect x="25" y="476" width="104" height="24" rx="12" fill="#fff8ecdd"/><text x="77" y="493" text-anchor="middle" font-size="14" font-weight="800" fill="#4a2e1c">もりの ロッジ</text></g>
   ${worldMapSvg()}${relSvg()}${pin('forest',77,372)}${pin('lake',335,392)}${pin('sky',259,48)}${Object.entries(NEW_FIELDS).map(([k,f])=>pin(k,f.pos[0],f.pos[1]-62)).join('')}
   <text x="200" y="548" text-anchor="middle" font-size="12" fill="#4a2e1c">ばしょを タップすると ひっこしできるよ（🧶${MOVE_COST}こ）</text><text x="200" y="572" text-anchor="middle" font-size="14" font-weight="800" fill="#4a2e1c">🧶 ${S.yarn}　🌰 ${S.acorns}　🍁${N().treasure.forest||0} 🐚${N().treasure.lake||0} ☁️${N().treasure.sky||0}</text>
  </svg>`;
  const mp=$('#mapPet');if(mp&&S.dead)mp.setAttribute('href',IMG.grave);else if(mp){const u=recolorURL(IMG[curKey()],S.hue,()=>{const e=$('#mapPet');if(e)e.setAttribute('href',recolorURL(IMG[curKey()],S.hue))});mp.setAttribute('href',u)}
  $('#mapView').querySelectorAll('.area').forEach(a=>a.onclick=()=>moveField(a.dataset.f));
  relImgs();
}
function moveField(f){
  const F=FIELDS[f];
  if(F.lv&&W().lv<F.lv){menu('🔒 '+F.n,`もりレベル <b>${F.lv}</b> に なると ひっこせるよ。<br><small>おせわ・デート・みっくちゅ・あそびで もりが そだつよ（いま Lv${W().lv}、つぎまで ${wNext()??0}）</small>`,[{i:'👌',t:'とじる'}]);return}
  if(f===S.field){menu(F.icon+' '+F.n,F.d+'<br><br>いまは ここに すんでいるよ',[{i:'👌',t:'とじる'}]);return}
  menu(F.icon+' '+F.n+' へ ひっこす？',F.d+`<br><br>🧶 けいと ${MOVE_COST}こ つかうよ（いま ${S.yarn}こ）<br><small>けいとは けだまを そうじすると ふえるよ</small>`,[
    {i:'🧳',t:'ひっこす',f:()=>{if(S.yarn<MOVE_COST){toast('けいとが たりないよ');return}if(isEgg()||S.sleeping){toast('いまは うごけないよ');return}
      S.yarn-=MOVE_COST;S.field=f;save();closeMenu();setZoom(1);render();setFace('surprised',2200,'ここが あたらしい おうち！');beep([523,659,784])}},
    {i:'✖️',t:'やめる'}]);
}
function renderCell(){
  const c=nearColor(S.hue).c;
  $('#fur').style.background=`repeating-linear-gradient(${100}deg,transparent 0 14px,${c}aa 14px 18px,transparent 18px 30px),repeating-linear-gradient(80deg,transparent 0 22px,${c}77 22px 25px,transparent 25px 40px)`;
  const st=S.sick?'<b style="color:#c0392b">🤒 けダニが いる！</b>':'<b style="color:#3a8a3a">✨ けなみ ツヤツヤ</b>';
  const fat=S.weight/ideal(), body=fat>1.5?'ぽっちゃりすぎ':fat>1.2?'ぽっちゃり':fat<.85?'ほっそり':'ちょうどいい';
  const nx=STAGES[S.stage+1];
  $('#cellCard').innerHTML=`<h3>🔬 ${esc(S.name)} の からだ</h3>
   <div class="kv">けなみ<span>${st}</span></div>
   <div class="kv">たいちょう<span><b>${['げんき','<span style="color:#c77">よわっている</span>','<span style="color:#c0392b">きとく！</span>'][weakLv()]}</b></span></div>
   <div class="kv">たいじゅう<span><b>${S.weight}g</b>（${body}）</span></div>
   <div class="kv">しつけ<span><b>${'⭐'.repeat(Math.round(S.disc/20))||'－'}</b></span></div>
   <div class="kv">パーツ<span><b>${S.stage>=3?geneName(S.genes):'？？？'}</b></span></div>
   <div class="kv">せいかく<span><b>${isEgg()?'？？？':PERS[S.pers].n}</b></span></div>
   <div class="kv">すき／にがて<span><b>${S.known[S.like]?FOODS[S.like].i:'？'} ／ ${S.known[S.hate]?FOODS[S.hate].i:'？'}</b></span></div>
   <div class="kv">ねる じかん<span><b>${hh(bedHours()[0])}〜${hh(bedHours()[1])}</b></span></div>${S.debt>0?`<div class="kv">ねぶそく<span><b>😪 あと ${Math.ceil(S.debt/60)}じかん ぶん</b></span></div>`:''}
   <div class="kv">けいろ<span><b>${S.rainbow?'🌈 ':''}${colorName(S)}</b></span></div>
   <div class="kv">すんでいる ばしょ<span><b>${FIELDS[S.field].icon}${FIELDS[S.field].n}</b></span></div>
   <div class="kv">${nx?'つぎの しんか':'じゅみょう'}<span><b>${nx?'あと '+fmtLeft(nx.at-(Date.now()-S.born)):(S.lifeEnd?'あと やく'+Math.max(1,Math.ceil((S.lifeEnd-Date.now())/DAY))+'にち':'－')}</b></span></div>
   <div class="kv">おせわミス<span><b>${S.stats.miss}かい</b></span></div>`;
}
function renderMites(){
  const box=$('#mites'); box.innerHTML='';
  if(!S.sick)return;
  for(let i=0;i<S.mites;i++){
    const e=document.createElement('div');e.className='mite';e.textContent=pick(['🦠','🪲','🕷️']);
    const mv=()=>{e.style.left=rnd(5,85)+'%';e.style.top=rnd(8,80)+'%'};mv();e._iv=setInterval(mv,1400+Math.random()*600);
    e.onclick=ev=>{ev.stopPropagation();clearInterval(e._iv);e.classList.add('pop');beep([1200]);setTimeout(()=>e.remove(),250);S.mites--;
      if(S.mites<=0){cure();toast('✨ けダニを ぜんぶ やっつけた！')}save()};
    box.appendChild(e);
  }
}
function cure(){S.sick=0;S.sickMin=0;S.mites=0;S.care+=3;if(S.call&&S.call.type==='need')S.call=null;render();setTimeout(()=>{setZoom(2);setFace('laugh',2200,'すっきり！ありがとう')},600)}

/* ================= おせわ ================= */
function busy(){
  if(evoBusy)return true;
  if(isEgg()){wobble();toast('まだ もふもふの玉。うまれるのを まってね');return true}
  if(S.sleeping){setFace('angry',1500,'むにゃ…ねてるの！');S.mood=clamp(S.mood-3);return true}
  return false;
}
function iyaiya(what){
  if(S.stage<3||isEgg())return false;
  const p=Math.max(0,(50-S.disc)/100*.6+(P('iya')||0)+(S.debt>0?.15:0));
  if(Math.random()>=p)return false;
  setFace('angry',2200,pick(['いやいや！','やだ〜！','ぷいっ','あとで〜']));fx('👎');
  if(!S.call)S.call={type:'fake',min:0,iya:what};
  toast('いやいや… 📢しかる で しつけよう');save();render();return true;
}
function spoil(){if(S.call&&S.call.type==='fake'){S.disc=Math.max(0,S.disc-10);S.call=null;toast('わがままを きいちゃった…（しつけ ダウン）')}}
function answered(){if(S.call&&S.call.type==='need'&&!needs())S.call=null}
function foodMenu(){
  if(busy())return;
  const base=[{id:'bread',i:'🥐',n:'どんぐりパン',d:'おなか +35'},{id:'berry',i:'🍓',n:'もりのベリー',d:'おなか +15・ごきげん +10'},{id:'honey',i:'🍯',n:'はちみつ（おやつ）',d:'ごきげん +25・たべすぎ注意'}];
  const owned=['soup','cake'].filter(id=>S.inv[id]>0).map(id=>({...shopItem(id),own:S.inv[id]}));
  $('#foodOpts').innerHTML=[...base,...owned].map(f=>`<button data-f="${f.id}"><b>${f.i}</b><div>${f.n}${S.known[f.id]==='like'?' 💖':S.known[f.id]==='hate'?' 💢':''}${f.own?` <span class="own">×${f.own}</span>`:''}<small>${f.d}</small></div></button>`).join('')+`<button data-f="x"><b>✖️</b><div>やめる</div></button>`;
  $('#foodOpts').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>feed(b.dataset.f));
  $('#pFood').classList.add('on');
}
function feed(kind){addW(1,'care');
  $('#pFood').classList.remove('on'); if(kind==='x'||busy())return;
  const food=$('#food');
  const snack=kind==='honey'||kind==='cake';
  if(!snack&&S.hunger>=95){setFace('angry',1800,'もう おなかいっぱい！');return}
  if(S.sick&&kind!=='soup'){setFace('cry',1800,'…たべたくない');return}
  if(kind===S.hate&&Math.random()<.5){S.known[kind]='hate';setFace('angry',2000,`${FOODS[kind].n}… きらい！`);fx('💢');save();return}
  if(iyaiya('feed'))return;
  const today=new Date().toDateString(); if(S.snackDay!==today){S.snackDay=today;S.snacks=0}
  spoil();
  const ic={bread:'🥐',berry:'🍓',honey:'🍯',soup:'🍲',cake:'🍰'}[kind];
  if(kind==='bread'){S.hunger=clamp(S.hunger+35);S.weight+=2}
  if(kind==='berry'){S.hunger=clamp(S.hunger+15);S.mood=clamp(S.mood+10);S.weight+=1}
  if(kind==='honey'){S.snacks++;S.stats.snack++;S.mood=clamp(S.mood+(S.snacks>3?5:25));S.weight+=3;if(S.snacks>3)S.clean=clamp(S.clean-10)}
  if(kind==='soup'){S.inv.soup--;S.hunger=clamp(S.hunger+50);S.mood=clamp(S.mood+5);S.weight+=2}
  if(kind==='cake'){S.inv.cake--;S.snacks++;S.stats.snack++;S.mood=clamp(S.mood+40);S.hunger=clamp(S.hunger+10);S.weight+=5}
  S.care++;S.stats.feed++;food.textContent=ic;food.style.display='block';answered();
  if(kind!=='honey')S.digest.push(Date.now()+rnd(8,20)*MIN);
  const liked=kind===S.like, hated=kind===S.hate;if(liked||hated)S.known[kind]=liked?'like':'hate';
  if(liked)S.mood=clamp(S.mood+15);if(hated)S.mood=clamp(S.mood-5);if(P('food'))S.mood=clamp(S.mood+P('food'));
  setFace(hated?'angry':'eat',2600,liked?'だいすき！ もっと〜！':hated?'…にがて…':snack&&S.snacks>3?'あまあま…たべすぎかも…':'もぐもぐ…おいしい！');
  if(liked)for(let i=0;i<3;i++)setTimeout(()=>fx('💖'),150+i*300);
  for(let i=0;i<3;i++)setTimeout(()=>fx('💕'),i*300);
  setTimeout(()=>food.style.display='none',2400);save();render();
}
function bath(){addW(1,'care');
  if(busy())return;
  if(P('dirty')!==2&&iyaiya('bath'))return;
  const n=S.fluffs.length;S.fluffs=[];S.yarn+=n;S.clean=100;S.care++;S.stats.bath++;S.mood=clamp(S.mood+(P('dirty')?15:(S.mood>50?-5:5)));answered();
  setFace('surprised',1400,'ひゃっ！つめたい！');for(let i=0;i<6;i++)setTimeout(()=>fx('🫧'),i*180);
  setTimeout(()=>setFace('laugh',1800,'ふわっふわ〜'),1500);
  if(n)toast(`けだまを ${n}こ そうじ → 🧶 けいと +${n}`);save();render();
}
function cleanAll(){
  if(isEgg()){toast('まだ そうじする ものは ないよ');return}
  const n=S.fluffs.length;if(!n){toast('へやは ピカピカ！');return}
  S.fluffs=[];S.yarn+=n;S.clean=clamp(S.clean+8*n);S.care++;answered();
  for(let i=0;i<n;i++)setTimeout(()=>fx('🧶'),i*200);toast(`けだまを ${n}こ そうじ → 🧶 けいと +${n}`);save();render();
}
function light(){
  if(evoBusy)return;
  S.lights=!S.lights;
  if(isEgg()){save();render();return}
  if(!S.lights){
    const soon=(()=>{const h=new Date(Date.now()+60*MIN);return isBed(h)})();
    if(S.sleeping){speak('すやすや…',1200)}
    else if(isBed()||soon||S.energy<60){S.sleeping=true;S.nap=!isBed();S.awakeTill=0;S.mood=clamp(S.mood+5);S.care+=0.5;speak('ふぁ〜…おやすみ…',1600);fx('💤')}
    else if(S.disc>=50){S.sleeping=true;S.nap=true;S.awakeTill=0;S.mood=clamp(S.mood-3);speak('…はーい。おやすみ',1600)}
    else{S.mood=clamp(S.mood-3);S.lights=true;setFace('angry',1800,`ねむくない！（${hh(bedHours()[0])}ごろ ねむくなるよ）`)}
  }
  else if(S.sleeping&&isBed()){S.mood=clamp(S.mood-8);S.lights=false;setFace('angry',1800,'まだ よるだよ… まぶしい！');save();render();return}
  else if(S.sleeping){if(S.energy<70){S.mood=clamp(S.mood-8);setFace('angry',2200,'まぶしい〜！')}S.sleeping=false;S.nap=false;if(S.energy>=70)setFace('wave',1800,'おはよう！')}
  save();render();
}
function scold(){
  if(busy())return;
  if(S.call&&S.call.type==='fake'){S.disc=Math.min(100,S.disc+25*(P('disc')||1));S.call=null;S.care++;setFace('cry',2000,'…ごめんなさい');toast('📢 しつけ アップ！');beep([440,330])}
  else{S.mood=clamp(S.mood-15);S.disc=Math.max(0,S.disc-5);setFace('cry',2000,'なんで おこるの…？');toast('わるいこと してないのに…')}
  save();render();
}
function wakeUp(){
  const deep=isBed()||S.energy<70;
  S.sleeping=false;S.nap=false;S.lights=true;S.awakeTill=Date.now()+90*MIN;
  if(deep){
    const [,w]=bedHours();const left=isBed()?wrapH(w-new Date().getHours())*60:Math.round((70-S.energy)*2);
    S.debt=Math.min(600,(S.debt||0)+Math.max(30,Math.min(240,left)));S.mood=clamp(S.mood-10);
    setFace('angry',2200,pick(['ねむい〜…','まだ ねてたのに…','ふにゃ…']));toast('😪 ねぶそく に なったよ');
  }else setFace('wave',1800,'おはよう！');
  save();render();
}
function pet(){if(!S.sleeping)addW(1,'care');
  if(evoBusy)return;
  if(isEgg()){wobble();speak('ころころ…あったかい',1500);S.stats.pet++;return}
  if(S.sleeping){
    if(Date.now()-(window._wakeTap||0)<3000){window._wakeTap=0;wakeUp();return}
    window._wakeTap=Date.now();setFace('sleep',1200);speak('すぴー…（もういちど タップで おこす）',2200);return}
  S.mood=clamp(S.mood+4*(P('pet')||1));S.care+=0.25;S.stats.pet++;
  const i=Math.floor(Math.random()*3);setFace(['shy','laugh','wink'][i],1600,['えへへ','もふもふ〜','くすぐったい！'][i]);
  fx('💗');save();render();
}
function useMedicine(){
  if(!S.sick){toast('いまは げんきだよ');return}
  if(!(S.inv.medi>0)){toast('くすりが ないよ。けダニを タップするか おみせで かってね');return}
  S.inv.medi--;cure();toast('💊 くすりで なおった！');save();
}
function hunt(){
  if(isEgg()||S.sleeping){toast('いまは さがせないよ');return}
  const left=S.lastHunt+30*MIN-Date.now();
  if(left>0){toast(`つぎの どんぐりさがしまで あと ${fmtLeft(left)}`);return}
  S.lastHunt=Date.now();save();
  const n=Math.floor(rnd(3,6));setFace('question',2000,'どんぐり どこかな？');
  if(Math.random()<.35){const T=TREASURE[S.field];const e=document.createElement('div');e.className='item acorn';e.textContent=T.i;e.style.left=rnd(10,85)+'%';e.style.bottom=rnd(5,35)+'%';e.style.fontSize='26px';e.onclick=ev=>{ev.stopPropagation();e.remove();addTreasure(S.field);toast(`✨ たからもの ${T.i} ${T.n} を みつけた！`);beep([988,1319,1568]);save()};$('#stage').appendChild(e);setTimeout(()=>e.remove(),20000)}
  for(let i=0;i<n;i++){
    const e=document.createElement('div');e.className='item acorn';e.textContent=pick(['🌰','🌰','🌰','🍄']);e.style.left=rnd(5,88)+'%';e.style.bottom=rnd(0,40)+'%';e.style.opacity='.75';e.style.fontSize='24px';
    e.onclick=ev=>{ev.stopPropagation();const v=e.textContent==='🍄'?3:1;e.remove();gainAcorn(v);fx(v>1?'✨':'🌰');toast(`${v>1?'🍄 きのこ！ どんぐり':'🌰 どんぐり'} +${v}`);save()};
    $('#stage').appendChild(e);setTimeout(()=>e.remove(),20000);
  }
}

/* ================= ミニゲーム ================= */
function playMenu(){
  if(busy())return;
  if(S.sick){setFace('cry',2000,'からだが だるい…');return}
  if(S.energy<15){setFace('cry',2000,'つかれた…');return}
  if(S.hunger<15){setFace('angry',2000,'おなかすいて うごけない！');return}
  if(iyaiya('play'))return;
  menu('なにして あそぶ？','',[
    {i:'🌰',t:'どんぐりキャッチ',s:'おちてくる どんぐりを あつめよう',f:()=>{closeMenu();gameCatch()}},
    {i:'↔️',t:'どっちむき？',s:'もふもふが むく ほうこうを あてよう',f:()=>{closeMenu();gameLR()}},
    {i:'🔢',t:'かずで ドン！',s:'つぎの かずは おおきい？ ちいさい？',f:()=>{closeMenu();gameHL()}},
    {i:'🎾',t:'ぴょんぴょん あそび',s:'かんたんに あそぶ',f:()=>{closeMenu();jumpPlay()}},
    {i:'✖️',t:'やめる'}]);
}
function afterPlay(mood,acorn,w){addW(2,'care');spoil();S.mood=clamp(S.mood+mood*(P('play')||1));S.energy=clamp(S.energy-10);S.hunger=clamp(S.hunger-5);S.weight=Math.max(Math.round(ideal()*.8),S.weight-w);gainAcorn(acorn);S.care++;S.stats.play++;answered();save();render()}
function jumpPlay(){
  const w=$('#mofuWrap');w.classList.remove('jump');void w.offsetWidth;w.classList.add('jump');setTimeout(()=>w.classList.remove('jump'),1900);
  setFace('jump',1900,'わーい！');for(let i=0;i<4;i++)setTimeout(()=>fx(['🎾','✨','🎵','⭐'][i]),i*350);
  setTimeout(()=>setFace('laugh',1500),1900);afterPlay(15,0,1);
}
function gameBg(k){const el=$('#game');el.style.backgroundImage=k&&IMG[k]?`url(${IMG[k]})`:'';el.style.backgroundSize='cover';el.style.backgroundPosition='center'}
function gameShell(bg){inGame=true;gameBg(bg);$('#game').classList.add('on');$('#gField').innerHTML='';$('#gMsg').innerHTML='';}
function gameEnd(html,mood,acorn,w){
  $('#gMsg').innerHTML=`<div class="card">${html}<div class="opts" style="margin-top:10px"><button id="gBack"><b>🏡</b><div>ロッジに もどる</div></button></div></div>`;
  $('#gBack').onclick=()=>{$('#game').classList.remove('on');inGame=false;S.stats.games++;afterPlay(mood,acorn,w);setZoom(2);setFace(mood>=15?'laugh':'wink',2000,mood>=15?'たのしかった！':'もういっかい やりたい！')};
}
function gameCatch(){
  gameShell('bg_g_catch');const fld=$('#gField');
  const p=document.createElement('img');p.id='gPlayer';p.alt='';setImg(p,IMG[faced()?'e_jump':curKey()],S.hue);fld.appendChild(p);
  let px=50,score=0,time=20,items=[],alive=true,stun=0;
  const W=()=>fld.clientWidth,H=()=>fld.clientHeight;
  const place=()=>{p.style.left=px+'%'};place();
  const mv=e=>{const t=e.touches?e.touches[0]:e;const r=fld.getBoundingClientRect();px=Math.max(6,Math.min(94,(t.clientX-r.left)/r.width*100));place()};
  fld.onpointerdown=mv;fld.onpointermove=e=>{if(e.buttons||e.pointerType==='touch')mv(e)};fld.ontouchmove=e=>{e.preventDefault();mv(e)};
  $('#gScore').textContent='🌰 0';$('#gTime').textContent='⏱ 20';
  $('#gMsg').innerHTML='<div>ゆびで うごかして<br>🌰を キャッチ！ 🪨に きをつけて</div>';setTimeout(()=>{if(alive)$('#gMsg').innerHTML=''},1600);
  let last=performance.now(),spawnT=0,timer=0;
  const loop=now=>{if(!alive)return;const dt=Math.min(50,now-last)/1000;last=now;timer+=dt;spawnT-=dt;
    if(timer>=1){timer-=1;time--;$('#gTime').textContent='⏱ '+time;if(time<=0){alive=false;items.forEach(i=>i.el.remove());
      const ac=Math.ceil(score/2);N().bestCatch=Math.max(N().bestCatch||0,score);gameEnd(`<h2>おしまい！</h2><p>🌰 ${score}こ キャッチ！<br>ごほうび：どんぐり <b>+${ac}</b></p>`,10+Math.min(25,score),ac,2);return}}
    if(spawnT<=0){spawnT=rnd(.35,.7);const t=Math.random()<.18?'🪨':Math.random()<.1?'🍄':'🌰';const el=document.createElement('div');el.className='fall';el.textContent=t;fld.appendChild(el);items.push({el,t,x:rnd(6,94),y:-8,v:rnd(28,46)})}
    const pr=p.getBoundingClientRect(),fr0=fld.getBoundingClientRect();
    items=items.filter(it=>{it.y+=it.v*dt;it.el.style.left=it.x+'%';it.el.style.top=it.y+'%';it.el.style.transform='translateX(-50%)';
      const r=it.el.getBoundingClientRect();
      if(r.bottom>pr.top+pr.height*.3&&r.top<pr.bottom&&r.right>pr.left+10&&r.left<pr.right-10){
        if(it.t==='🪨'){score=Math.max(0,score-2);p.classList.remove('hit');void p.offsetWidth;p.classList.add('hit');beep([200])}else{score+=it.t==='🍄'?3:1;beep([1320])}
        $('#gScore').textContent='🌰 '+score;it.el.remove();return false}
      if(r.top>fr0.bottom){it.el.remove();return false}return true});
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
}
function gameLR(){
  gameShell('bg_g_lr');const fld=$('#gField');
  const p=document.createElement('img');p.alt='';p.style.cssText='position:absolute;left:50%;top:30%;width:150px;transform:translateX(-50%)';fld.appendChild(p);
  const faceSrc=dir=>IMG[faced()?(dir?'o_side':'e_idle'):curKey()];
  let round=0,win=0;
  const show=(dir)=>{setImg(p,faceSrc(dir),S.hue);p.style.transform=`translateX(-50%) ${dir==='R'?'scaleX(-1)':''}`};
  const next=()=>{round++;show(null);$('#gScore').textContent=`${round}/5かいめ`;$('#gTime').textContent=`⭕ ${win}`;
    $('#gMsg').innerHTML=`<div style="margin-top:230px">どっちを むくかな？<div class="lr"><button data-d="L">⬅️</button><button data-d="R">➡️</button></div></div>`;
    $('#gMsg').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const ans=Math.random()<.5?'L':'R';show(ans);const ok=ans===b.dataset.d;if(ok){win++;beep([988,1319])}else beep([300]);
      $('#gMsg').innerHTML=`<div style="margin-top:230px;font-size:26px">${ok?'⭕ あたり！':'❌ はずれ…'}</div>`;
      setTimeout(()=>{if(round<5)next();else gameEnd(`<h2>${win}かい あたり！</h2><p>${win>=3?'やったね！':'ざんねん…'}<br>ごほうび：どんぐり <b>+${win}</b><br><small>⚖️ たいじゅう -${1+Math.min(5,win)}g</small></p>`,win>=3?25:8,win,1+Math.min(5,win))},900)})};
  next();
}

// かずで ドン！：つぎの カードが おおきいか ちいさいかを あてる（5かい）
function gameHL(){
  gameShell('bg_g_hl');const fld=$('#gField');
  fld.innerHTML='<img id="hlMofu" alt="" style="position:absolute;left:50%;top:34%;width:110px;transform:translateX(-50%)"><div id="hlCards" style="position:absolute;left:0;right:0;top:51%;display:flex;justify-content:center;gap:18px"></div>';
  setImg($('#hlMofu'),IMG[faced()?'e_idle':curKey()],S.hue);
  const card=(n,hide)=>`<div class="hlCard${hide?' back':''}">${hide?'？':n}</div>`;
  let cur=1+Math.floor(Math.random()*9),round=0,win=0,streak=0,best=0;
  const next=()=>{round++;$('#gScore').textContent=`${round}/5かいめ`;$('#gTime').textContent=`⭕ ${win}${streak>=2?`　🔥${streak}れんぞく`:''}`;
    $('#hlCards').innerHTML=card(cur)+card(0,true);
    $('#gMsg').innerHTML=`<div style="margin-top:calc(51vh + 140px)">つぎの かずは <b>${cur}</b> より…<div class="lr"><button data-d="H">⬆️<br><small>おおきい</small></button><button data-d="L">⬇️<br><small>ちいさい</small></button></div></div>`;
    $('#gMsg').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{let n;do{n=1+Math.floor(Math.random()*9)}while(n===cur);
      const ok=(n>cur)===(b.dataset.d==='H');if(ok){win++;streak++;best=Math.max(best,streak);beep([988,1319]);setFace('laugh',900)}else{streak=0;beep([300]);setFace('cry',900)}
      $('#hlCards').innerHTML=card(cur)+`<div class="hlCard flip">${n}</div>`;
      $('#gMsg').innerHTML=`<div style="margin-top:calc(51vh + 140px);font-size:26px">${ok?'⭕ ドン！ あたり！':'❌ はずれ…'}</div>`;
      cur=n;
      setTimeout(()=>{if(round<5)next();else{const bonus=best>=5?3:best>=3?1:0;gameEnd(`<h2>${win}かい あたり！</h2><p>${best>=3?`🔥 ${best}れんぞく あたり！<br>`:''}${win>=3?'やったね！':'ざんねん…'}<br>ごほうび：どんぐり <b>+${win+bonus}</b><br><small>⚖️ たいじゅう -${1+Math.min(5,win)}g</small></p>`,win>=3?25:8,win+bonus,1+Math.min(5,win))}},1000)})};
  next();
}

/* ================= おみせ・もようがえ ================= */
let shopTab='food';
function shop(){
  const list=shopTab==='wear'?WEAR.filter(w=>IMG[w.id]&&seasonWearOk(w)).map(w=>({id:w.id,i:'',img:w.id,n:w.n,p:w.p,d:(w.season?'⏳きかんげんてい・':'')+{head:'あたま',face:'かお',neck:'くび',back:'せなか'}[w.s]+'に つける',t:'wear'})):SHOP.filter(s=>!s.hidden&&(!s.season||s.season===season())&&(shopTab==='food'?s.t==='food':s.t!=='food'));
  const body=`<div class="shopTab"><button data-t="food" class="${shopTab==='food'?'on':''}">🍲 たべもの</button><button data-t="furn" class="${shopTab==='furn'?'on':''}">🎠 へや</button><button data-t="wear" class="${shopTab==='wear'?'on':''}">🎀 きせかえ</button></div><div style="font-weight:800;margin-bottom:6px">🌰 どんぐり ${S.acorns}こ</div><div class="menuScroll">`+
    list.map(s=>{const owned=s.t==='wear'?S.wearOwned.includes(s.id):s.t!=='food'&&S.owned.includes(s.id);const have=s.t==='food'?(S.inv[s.id]||0):0;
      return `<button data-b="${s.id}" ${owned?'disabled style="opacity:.5"':''}><b>${s.img?`<img src="${IMG[s.img]}" style="width:30px;height:30px;object-fit:contain">`:s.i}</b><div>${s.n} <span class="own">${owned?'かった！':have?'もってる ×'+have:''}</span><small>🌰${s.p}・${s.d}</small></div></button>`}).join('')+'</div>';
  menu('🛒 もりの おみせ',body,[{i:'👋',t:'とじる'}]);
  $('#menuText').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{shopTab=b.dataset.t;shop()});
  $('#menuText').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>buy(b.dataset.b));
}
function buy(id){
  if(wearItem(id)){const w=wearItem(id);if(S.acorns<w.p){toast('どんぐりが たりないよ');return}S.acorns-=w.p;S.wearOwned.push(id);S.wear[w.s]=id;beep([784,1046]);toast(`🎀 ${w.n} を かって つけたよ`);save();render();shop();return}
  const s=shopItem(id);if(S.acorns<s.p){toast('どんぐりが たりないよ');return}
  S.acorns-=s.p;beep([784,1046]);
  if(s.t==='food'){S.inv[id]=(S.inv[id]||0)+1;toast(`${s.i} ${s.n} を かった！`)}
  else{S.owned.push(id);S.placed.push(id);toast(`${s.i} ${s.n} を ロッジに おいたよ`)}
  save();render();shop();
}
function wearMenu(){
  if(!S.wearOwned.length){menu('🎀 きせかえ','まだ きせかえを もっていないよ。🛒おみせの「きせかえ」で かえるよ',[{i:'🛒',t:'おみせへ',f:()=>{shopTab='wear';shop()}},{i:'👌',t:'とじる'}]);return}
  menu('🎀 きせかえ','タップで つける／はずす（あたま・かお・くび・せなか 1こずつ）',[...S.wearOwned.map(id=>{const w=wearItem(id),on=S.wear[w.s]===id;return{i:'🎀',t:w.n+(on?'（つけてる）':''),keep:true,f:()=>{S.wear[w.s]=on?null:id;save();render();wearMenu()}}}),{i:'👌',t:'とじる'}]);
  $('#menuOpts').querySelectorAll('button').forEach((b,i)=>{const id=S.wearOwned[i];if(id)b.querySelector('b').innerHTML=`<img src="${IMG[id]}" style="width:28px;height:28px;object-fit:contain">`});
}
function decorMenu(){
  if(!S.owned.length&&!S.wearOwned.length){menu('🪑 もようがえ','まだ ゆうぐや かざりを もっていないよ。<br>🛒 おみせで どんぐりと こうかんしよう！',[{i:'🛒',t:'おみせへ',f:shop},{i:'👌',t:'とじる'}]);return}
  menu('🪑 もようがえ','タップで おく／しまう を きりかえ',[{i:'🎀',t:'きせかえ',s:'もふもふを おしゃれに',f:wearMenu},...S.owned.map(id=>{const s=shopItem(id),on=S.placed.includes(id);return{i:s.i,t:s.n+(on?'（おいてる）':'（しまってる）'),keep:true,f:()=>{if(on)S.placed=S.placed.filter(x=>x!==id);else if(s.t==='big')placeBig(id);else S.placed=[...S.placed,id];save();render();decorMenu()}}}),{i:'👌',t:'とじる'}]);
}
function toyPlay(){
  const toys=S.placed.filter(id=>shopItem(id).t==='toy');if(!toys.length)return false;
  const it=shopItem(pick(toys));const w=$('#mofuWrap');const cur=parseFloat(w.style.left)||50;
  $('#mofu').classList.toggle('flip',it.x>cur);walkTimer=Date.now()+2200;w.style.left=Math.max(18,Math.min(82,it.x))+'%';
  setTimeout(()=>{$('#mofu').classList.remove('flip');setFace('jump',1800,`${it.n}で あそぼ！`);S.mood=clamp(S.mood+(id=>id==='merry'?6:3)(it.id));save()},2300);
  return true;
}

/* ================= おきゃくさん ================= */
function love(id){return S.friends[id]||0}
function addLove(id,v){S.friends[id]=Math.min(100,love(id)+v)}
const heartStr=v=>'💗'.repeat(Math.floor(v/20))+'🤍'.repeat(5-Math.floor(v/20));
function canVisit(){return S.stage>=3&&!S.sleeping&&S.lights&&!isNight()&&!evoBusy&&!S.sick}
function spawnVisitor(id){
  const f=(id&&fr(id))||pick(FRIENDS);
  S.visitor={id:f.id,until:Date.now()+VISIT_LEN,play:0,gift:0};S.lastVisit=Date.now();
  addLove(f.id,0);$('#mofuWrap').style.left='64%';if(zoom!==1&&zoom!==2)setZoom(1);save();render();
  setFace('surprised',2200,f.n+' が あそびにきた！');toast('🔔 '+f.n+' が ロッジに きたよ');beep([988,784]);
}
function checkVisitor(){
  const v=S.visitor;
  if(v&&(Date.now()>v.until||S.sleeping||!S.lights)){const f=fr(v.id);S.visitor=null;if(document.querySelector('#pMenu.on.guest'))closeMenu();toast(f.n+' は かえっていったよ');render();return}
  if(!v&&canVisit()&&Date.now()-S.lastVisit>VISIT_GAP&&Math.random()<0.03)spawnVisitor();
}
function renderGuest(){
  const g=$('#guest'),v=S.visitor;
  if(!v){g.style.display='none';return}
  const f=fr(v.id);g.style.display='block';$('#gName').textContent=f.n;
  const gu=recolorURL(IMG[f.img],f.hue,render);if($('#gImg').dataset.k!==gu){$('#gImg').src=gu;$('#gImg').dataset.k=gu}
}
function openGuest(){
  const v=S.visitor;if(!v)return;const f=fr(v.id),lv=love(f.id);const adult=stg().k==='final';
  const txt=`<img class="gImg" id="gPImg" alt=""><div class="hearts">${heartStr(lv)}</div>`+(lv>=100?(adult?`${esc(S.name)} と ${f.n} は とっても なかよし！<br>いっしょに <b>みっくちゅ できる</b> よ`:'とっても なかよし！<br>おとなに なったら みっくちゅ できるよ'):'いっしょに すごして なかよくなろう');
  const o=[{i:'🎾',t:'いっしょに あそぶ',s:'なかよし +15（1回の訪問で2回まで）',dis:v.play>=2,f:()=>guestAct('play')},{i:'🍓',t:'ベリーを おすそわけ',s:'なかよし +10',dis:v.gift>=1,f:()=>guestAct('gift')}];
  if(lv>=100&&adult)o.push({i:'🧶',t:'みっくちゅ する',s:'あたらしい もふもふの玉が うまれる',f:()=>breedConfirm(f)});
  o.push({i:'👋',t:'とじる'});
  menu(f.n+' が あそびにきた',txt,o,'guest');setImg($('#gPImg'),IMG[f.img],f.hue);
}
function guestAct(a){
  const v=S.visitor;closeMenu();if(!v)return;const f=fr(v.id);
  if(S.sleeping||isEgg())return;
  if(a==='play'&&v.play<2){
    if(S.energy<15){setFace('cry',2000,'つかれて あそべない…');return}
    v.play++;addLove(f.id,15);S.mood=clamp(S.mood+15);S.energy=clamp(S.energy-10);S.care++;S.stats.play++;S.weight=Math.max(Math.round(ideal()*.8),S.weight-1);
    const w=$('#mofuWrap');w.classList.remove('jump');void w.offsetWidth;w.classList.add('jump');setTimeout(()=>w.classList.remove('jump'),1900);
    $('#guest img').style.animation='jump .6s ease-out 3';setTimeout(()=>$('#guest img').style.animation='',1900);
    setFace('jump',1900,f.n+' と おにごっこ！');for(let i=0;i<4;i++)setTimeout(()=>fx(['💗','🎵','✨','💗'][i]),i*300);
  }
  if(a==='gift'&&v.gift<1){v.gift++;addLove(f.id,10);S.care++;setFace('wink',1800,'はい、どうぞ！');fx('🍓')}
  if(love(f.id)>=100)toast('💗 '+f.n+' と なかよし度 MAX！');
  save();render();
}
function breedConfirm(f){
  menu('みっくちゅ する？',`${esc(S.name)} と ${f.n} が ふわふわの けを まぜあわせて みっくちゅ すると、<b>あたらしい もふもふの玉</b> が うまれるよ。<br><small>${esc(S.name)}（${curName()}）は こどもを たくして、<b>もりへ たびだちます</b>。ずかん・どんぐり・ともだち・どうぐは ひきつがれるよ。</small>`,
   [{i:'🧶',t:'みっくちゅ する',f:()=>{closeMenu();breed(f)}},{i:'✖️',t:'まだ いっしょに いる'}]);
}
function breed(f,preset){
  evoBusy=true;speak(f.n+' と みっくちゅ するよ',2200);
  for(let i=0;i<8;i++)setTimeout(()=>fx(['💗','🧶','✨'][i%3]),i*220);
  setTimeout(()=>$('#evoFlash').classList.add('go'),1200);
  const boost=S.owned.includes('rainbowobj')?.03:0;
  const hue=preset?preset.hue:mixHue(S.hue,f.hue), rainbow=preset?preset.rainbow:Math.random()<(S.rainbow?0.3:RAINBOW_RATE+boost);
  const parent={name:S.name,form:S.form,key:curKey(),hue:S.hue,rainbow:!!S.rainbow,genes:S.genes,gen:S.gen,partner:f.n,pKey:f.key||f.img,pHue:f.hue,pRainbow:!!f.rainbow,pGenes:f.genes};notePartsFirst();addW(40);
  setTimeout(()=>{
    $('#evoFlash').classList.remove('go');evoBusy=false;
    menu('あたらしい いのち！',`<img class="evoImg" id="brEgg" alt=""><b style="font-size:15px">${rainbow?'🌈 ':''}${colorName({hue,rainbow})}</b> の 玉！<br>${esc(parent.name)} と ${f.n} の みっくちゅから<br>あたらしい <b>もふもふの玉</b> が うまれた！`,
     [{i:'🧶',t:'そだてはじめる',f:()=>{
       const PS=parentSnap(f.n);S.__g=inheritGenes(bloodDepth()+1);
       const keep={seen:S.seen,colors:S.colors,acorns:S.acorns,friends:S.friends,gen:S.gen+1,hue,rainbow,ancestors:[...S.ancestors,parent],field:S.field,yarn:S.yarn,inv:S.inv,owned:S.owned,placed:S.placed,net:S.net,released:S.released,partsSeen:S.partsSeen,wearOwned:S.wearOwned,genes:S.__g};
       if(f.id)keep.friends[f.id]=50;
       if(S.rainbow&&f.rainbow&&rainbow)keep.rr=1;
       S=newPet(S.name,keep);S.withParent=PS;closeMenu();save();render();try{notifyBirth(PS)}catch(e){}
       toast(parent.name+' と いっしょに そだてよう');setTimeout(()=>{wobble();speak('…ころん',1500);parentSay('よろしくね')},800);openRename(true);
     }}],'end');
    setImg($('#brEgg'),IMG.egg,hue);
  },3300);
}

/* ================= パネル ================= */
function menu(title,html,opts,cls=''){
  $('#menuTitle').textContent=title;const mt=$('#menuText');mt.style.display=html?'block':'none';mt.innerHTML=html;
  $('#pMenu').className='panel on '+cls;
  $('#menuOpts').innerHTML=opts.map((o,i)=>`<button data-i="${i}" ${o.dis?'disabled style="opacity:.45"':''}><b>${o.i}</b><div>${o.t}${o.s?`<small>${o.s}</small>`:''}</div></button>`).join('');
  $('#menuOpts').querySelectorAll('button').forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.i];if(o.f){if(!o.keep&&!o.stay)closeMenu();o.f()}else closeMenu()});
}
function closeMenu(){$('#pMenu').className='panel'}
function openRename(isNew){
  menu(isNew?'あたらしい 玉に なまえを つけよう':'なまえを かえる',`<input id="nmR" maxlength="8">`,[{i:'✅',t:'これに する',f:()=>{const v=($('#nmR').value||'').trim().slice(0,8);if(v){S.name=v;save();render();toast('✏️ '+v+' に なったよ')}}},...(isNew?[]:[{i:'✖️',t:'やめる'}])]);
  $('#nmR').value=isNew?'もふもふ':S.name;
}
function fmtLeft(ms){const tm=Math.ceil(Math.max(0,ms)/MIN);const d=Math.floor(tm/1440),h=Math.floor(tm%1440/60),m=tm%60;return d?`${d}にち${h}じかん`:h?`${h}じかん${m}ふん`:`${m}ふん`}
function info(){
  S.stats.info++;
  const days=Math.floor((Date.now()-S.born)/DAY);
  const st=isEgg()?'うまれるのを まっています':weakLv()>=2?'きとく！ すぐに おせわして！':weakLv()?'よわっています…':S.sleeping?'すやすや ねています':S.sick?'びょうき（けダニ）です':S.hunger<20?'おなかが すいて おこっています':S.clean<25?'からだが よごれて ないています':S.mood<20?'さみしがっています':S.call?.type==='fake'?'わがままを いっています':S.energy<20?'つかれています':'げんきです';
  const recLine=healthLine();
  const persLine=isEgg()?'':`<br>せいかく：<b>${PERS[S.pers].n}</b><br><small>${PERS[S.pers].d}</small>`;
  const futures=stg().k==='teen'?'<br>なれるかも：'+TEENS[S.teen].to.map(f=>S.seen.includes('f_'+f)?FINALS[f].n:'？？？').join('・'):stg().k==='child'?'<br>つぎは：わかもの（？？？）':'';
  const anc=S.ancestors.length?'<div class="anc"><b>🌳 かけい</b><br>'+S.ancestors.map(a=>`${a.gen}せだい：${esc(a.name)}（${colorName(a)}の${FINALS[a.form]?.n||'もふもふ'}）${a.partner==='しんでしまった'?'…🪦':a.partner==='いえで'?'…いえで':a.partner==='ひとりだち'?'・ひとりだち':'× '+a.partner}`).join('<br>')+'</div>':'';
  menu(S.name+' のようす',`すがた：<b>${curName()}</b>${futures}${persLine}<br>いま：<b>${st}</b>${recLine}<br>だい${S.gen}せだい／${days}日め／おせわ ${Math.floor(S.care)}かい<br>🌰 ${S.acorns}　🧶 ${S.yarn}<br><small>くわしくは 🔬けのなか を みてね</small>${anc}`,[{i:'🌳',t:'かけいず',s:'ごせんぞ と パーツずかん',f:familyTree},{i:'📔',t:'るすばん えにっき',f:diaryList},{i:'📅',t:'ログインスタンプ',f:loginInfo},{i:'🍂',t:'おとなの もり',f:eldersView},...(stg().k==='final'?[{i:'🌲',t:'もりに はなす',s:'えらんだ ばしょで くらしはじめる',f:releaseMenu}]:[]),{i:'👌',t:'とじる'}]);
  save();
}
function zukan(){
  const sec=[['🥚 たまご〜ベビー',STAGES.slice(0,4).map(s=>s.k)],['🧒 こども',Object.values(CHILD).map(c=>c.k)],['🌱 わかもの',Object.values(TEENS).map(t=>t.k)],['⭐ おとな',Object.keys(FINALS).filter(k=>!FINALS[k].field&&!FINALS[k].secret).map(k=>'f_'+k)].map(x=>x),['🗺️ ばしょげんてい',Object.keys(FINALS).filter(k=>FINALS[k].field&&IMG['f_'+k]).map(k=>'f_'+k)],['🔮 ひみつ',Object.keys(FINALS).filter(k=>FINALS[k].secret&&!FINALS[k].rare&&!FINALS[k].season&&IMG['f_'+k]).map(k=>'f_'+k)],['🌙 レア',Object.keys(FINALS).filter(k=>FINALS[k].rare&&IMG['f_'+k]).map(k=>'f_'+k)],['🎉 きせつ',Object.keys(FINALS).filter(k=>FINALS[k].season&&IMG['f_'+k]).map(k=>'f_'+k)],['👻 とくべつ',['ghost']]];
  const all=sec.flatMap(s=>s[1]);const got=all.filter(k=>S.seen.includes(k)).length;
  $('#zkGrid').innerHTML=sec.map(([h,ks])=>`<p class="zkh">${h}</p>`+ks.map(k=>{const g2=S.seen.includes(k);return `<div class="${g2?'':'no'} ${k===curKey()?'cur':''}"><img src="${IMG[k]}" alt="">${g2?keyName(k):'？？？'}</div>`}).join('')).join('');
  $('#zkCount').textContent=`${got} / ${all.length}`;
  const pa=[...PARTS.horn,...PARTS.ear,...PARTS.tail];$('#zkGrid').insertAdjacentHTML('beforeend',`<p class="zkh">🧬 パーツ ${(S.partsSeen||[]).length} / ${pa.length}</p>`+pa.map(p=>{const g2=(S.partsSeen||[]).includes(p[0]);return `<div class="${g2?'':'no'}"><img src="${IMG[p[0]]}" alt="">${g2?p[1]:'？？？'}</div>`}).join(''));
  const cs=[...COLORS.map(c=>({n:c.n,c:c.c})),{n:'にじいろ',c:'linear-gradient(90deg,#f99,#fd8,#9e9,#8cf,#c9f)'}];
  $('#zkColors').innerHTML=`<b>あつめた けいろ ${S.colors.length} / ${cs.length}</b><br>`+cs.map(c=>{const g2=S.colors.includes(c.n);return `<span class="sw ${g2?'':'no'}"><i style="background:${g2?c.c:'#ddd'}"></i>${g2?c.n:'？？？'}</span>`}).join('');
  $('#pZukan').classList.add('on');
}

__SOCIAL__
__FEAT__
__EXT__
/* ================= うろうろ ================= */
function wander(){
  if(S.dead||S.daycare||evoBusy||inGame||S.sleeping||override)return;
  if(isEgg()){wobble();speak(pick(['ころころ…','もぞもぞ…','…ぴくっ']),1500);return}
  if(weakLv()){speak(weakLv()>=2?'……たすけて……':'げんきが でない…',2000);return}
  if(S.call){const c=S.call;speak(c.type==='fake'?pick(['ねえねえ！','かまって〜！','ぷんぷん！']):({'びょうき':'からだが かゆい…','おなかすいた':'おなか すいた〜','よごれてる':'からだ べたべた…','さみしい':'さみしいよ…'})[needs()]||'…',1800);beep([880,1175]);return}
  const r=Math.random();
  if(r<0.18&&toyPlay())return;
  if(r<0.5){
    const w=$('#mofuWrap');const cur=parseFloat(w.style.left)||50;const nx=S.visitor?rnd(55,80):rnd(20,80);
    $('#mofu').classList.toggle('flip',nx>cur);walkTimer=Date.now()+2200;w.style.left=nx+'%';
    setTimeout(()=>{$('#mofu').classList.remove('flip');render()},2300);
  }else if(r<0.62&&faced()){idleFace='back';setTimeout(()=>{idleFace='idle';render()},3000);speak('…おそと、いいなあ',2500)}
  else if(r<0.72&&!document.querySelector('.item.acorn'))spawnAcorn();
  else idleFace='idle';
  render();
}
function spawnAcorn(){
  const e=document.createElement('div');e.className='item acorn';e.textContent='🌰';e.style.left=rnd(10,85)+'%';e.style.bottom=rnd(0,12)+'%';
  e.onclick=ev=>{ev.stopPropagation();e.remove();gainAcorn(1);S.mood=clamp(S.mood+5);setFace('wink',2000,'どんぐり ゲット！');fx('⭐');save();render()};
  $('#stage').appendChild(e);setFace('question',2200,'あれ？なにか おちてる');setTimeout(()=>e.remove(),20000);
}

/* ================= 起動 ================= */
let lastCall=null;
function tick(){
  if(S.dead){render();return}
  checkDaycare();if(S.daycare){save();return}
  simulate(Date.now());checkEvolve(true);checkVisitor();checkEnd();checkHint();checkParent();checkParentLetters();tickPranks();if(weakLv()>=2&&!S.sleeping&&Math.random()<.3)beep([1047,784,1047]);
  if(S.call&&!lastCall)beep([880,1175,880]);lastCall=S.call;
  save();render();
}
function startGame(){
  $('#title').style.display='none';
  const pre=awaySnap();
  simulate(Date.now());
  if(targetStage()>S.stage+1)checkEvolve(false);
  if(!S.visitor&&S._away&&canVisit()&&Date.now()-S.lastVisit>VISIT_GAP&&Math.random()<0.5)setTimeout(spawnVisitor,2500);
  const awayMin=Math.floor((Date.now()-(S._lastSeenAt||Date.now()))/MIN);
  setZoom(2);render(); if(S._away){toast(S._away);delete S._away}
  netStart().then(()=>autoOuting(awayMin));
  seasonFx();renderPranks();awayDiary(pre);setTimeout(checkLogin,1800);
  if(S.dead)setTimeout(deathScreen,800);
  else if(S.daycare){checkDaycare();if(S.daycare)showDaycare()}
  setTimeout(()=>startTutorial(false),1200);
  setTimeout(tick,1500);setInterval(tick,5000);setInterval(wander,7000);
  setInterval(()=>{if(S.rainbow&&!inGame)render()},350);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){const pre=awaySnap();tick();awayDiary(pre);setTimeout(checkLogin,1800)}else{S._hiddenAt=Date.now();save()}});
}
function titleScreen(){
  S=load();
  if(S&&S.dead)$('#titleImg').src=IMG.grave;else if(S)setImg($('#titleImg'),IMG[curKey()],S.hue);else $('#titleImg').src=IMG.o_big;
  const c=$('#titleCard');
  if(S){
    const mins=Math.floor((Date.now()-S.last)/MIN);
    c.innerHTML=`<p><b>${esc(S.name)}</b>（${curName()}）が<br>ロッジで まってるよ</p><div class="opts"><button id="go"><b>🏡</b><div>ロッジへ いく</div></button><button id="newGame"><b>🧶</b><div>あたらしく はじめる<small>いまの データは きえます</small></div></button><button id="restore"><b>🔑</b><div>ひきつぎ・もどす</div></button></div>`;
    $('#restore').onclick=restoreMenu;
    $('#go').onclick=()=>{S._lastSeenAt=S.last;if(mins>=30)S._away=(mins>=60?Math.floor(mins/60)+'じかん':mins+'ふん')+'ぶりの おかえり！';startGame()};
    $('#newGame').onclick=()=>{const b=$('#newGame');if(!b.dataset.ok){b.dataset.ok=1;b.innerHTML='<b>⚠️</b><div>ほんとうに けす？<small>もういちど おすと さいしょから</small></div>';return}try{localStorage.removeItem(KEY)}catch(e){}S=null;titleScreen()};
  }else{
    c.innerHTML=`<p>森の木のロッジに、ふしぎな<br>もふもふの玉が とどいた！<br>なまえを つけてあげよう</p><input id="nm" maxlength="8" value="もふもふ"><div class="opts"><button id="go"><b>🧶</b><div>そだてはじめる</div></button><button id="restore"><b>🔑</b><div>ひきつぎコードで もどす</div></button></div>`;
    $('#restore').onclick=restoreMenu;
    $('#go').onclick=()=>{S=newPet(($('#nm').value||'もふもふ').trim().slice(0,8)||'もふもふ');save();startGame();setTimeout(()=>{wobble();speak('…ころん',1500)},500)};
  }
}

document.querySelectorAll('#dial button').forEach(b=>b.onclick=()=>{if(!S||inGame)return;setZoom(+b.dataset.z)});
document.querySelectorAll('.panel [data-close]').forEach(b=>b.onclick=()=>b.closest('.panel').classList.remove('on'));
$('#mofu').onclick=e=>{e.stopPropagation();if(S.dead){deathScreen();return}pet()};
$('#guest').onclick=e=>{e.stopPropagation();openGuest()};
$('#snd').onclick=()=>{soundOn=!soundOn;try{localStorage.setItem('mofupara_snd',soundOn?'1':'0')}catch(e){}render();if(soundOn)beep([880])};
$('#mail').onclick=()=>mailbox();
$('#call').onclick=()=>{const n=needs();toast(S.call?.type==='fake'?'📣 わがままかも？ 🐾で しかってみよう':'📣 '+(n||'よんでるよ'))};
// テストモード：時計を5回タップ
let clk=0,clkT=0;
$('#clock').onclick=()=>{const n=Date.now();clk=n-clkT<800?clk+1:1;clkT=n;if(clk>=5){$('#dbg').classList.toggle('on');clk=0}};
function skip(ms){S.born-=ms;S.last-=ms;if(S.lifeEnd)S.lifeEnd-=ms;S.lastHunt-=ms;S.lastVisit-=ms;tick();toast('⏩ じかんを すすめた')}
$('#dbg3h').onclick=()=>skip(3*HOUR);$('#dbg1d').onclick=()=>skip(DAY);
$('#dbgColor').onclick=()=>{S.rainbow=Math.random()<0.15;S.hue=S.rainbow?0:randomColor();noteColor();save();render();toast('🎨 '+colorName(S))};
$('#dbgGuest').onclick=()=>{if(S.stage<3){toast('ベビーモフ いじょうで きてくれるよ');return}S.sleeping=false;S.lights=true;S.sick=0;spawnVisitor()};
$('#dbgLove').onclick=()=>{if(!S.visitor){toast('おきゃくさんが いないよ');return}addLove(S.visitor.id,50);save();toast('💗 なかよし '+love(S.visitor.id))};
$('#dbgSick').onclick=()=>{if(isEgg())return;getSick();save();render();toast('🦠 びょうきに なった')};
$('#dbgCall').onclick=()=>{if(S.stage<3)return;S.call={type:'fake',min:0};save();render();toast('📢 わがまま よびだし')};
$('#dbgLife').onclick=()=>{if(stg().k!=='final'){toast('さいごの すがたで ためせるよ');return}S.lifeEnd=Date.now()-1;tick()};
$('#dbgWeak').onclick=()=>{if(isEgg())return;S.weakMin=S.weakMin<120?130:S.weakMin<360?370:715;S.hunger=0;save();render();toast('⚠️ たいちょう '+['げんき','よわる','きとく'][weakLv()])};
$('#dbgAcorn').onclick=()=>{S.acorns+=30;S.yarn+=10;save();render();toast('🌰 +30 🧶 +10')};
$('#dbgReset').onclick=()=>{if($('#dbgReset').dataset.ok){try{localStorage.removeItem(KEY)}catch(e){}location.reload()}else{$('#dbgReset').dataset.ok=1;$('#dbgReset').textContent='🗑 もういちど おすと けす'}};
fitTall($('#mofu'),$('#mofuBody'),[$('#lookB'),$('#look')],()=>curKey());
window.__mofu={gameShell,gameCatch,gameLR,playMenu,gameHL,healthLine,refreshFriendStatus,simulate,light,wakeUp,bedHours,applyPrank,tickPranks,renderPranks,bloodDepth,inheritGenes,randGenes,breed,parentSnap,farewell,farewellAsk,checkParent,checkParentLetters,eldersView,ELD,renderParent,newPet,NET,plaza,checkLogin,loginInfo,BIG,LG,decideFinal,FIELDS,TEENS,FINALS,get S(){return S},pickup,doRelease,startTutorial,cloudBackup,NET,friends,mailbox,plaza,visit,eventMenu,set S(v){S=v},checkEvolve,zukan,setFace,spawnVisitor,openGuest,setZoom,tick,render,drawMofu,familyTree,partsZukan,addW,awayDiary,awaySnap,applyPrank,diaryList,info,feed,season:evSeason,rivalList,recordRival};
titleScreen();
}
