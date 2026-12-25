'use strict'
// Current goal sets the rules. Home port bonuses apply independently.
const sectors=[
 ['軌道船塢','每 10 次發射，船塢免費改裝兩件設備。小重生重置設備，保留改裝進度。','貨運線','貨艙、回收各升一級','探索線','引擎、燃料各升一級'],
 ['星際商路','每發裝貨 1 箱，每 8 發報價一次。每箱按當時基礎收益 × 報價結算，最低 1、最高 5。','短途貿易','每次報價都出售','囤貨待漲','報價 ≥ 4 或存滿 32 箱售清'],
 ['重力彈弓','每次發射收集 1 點引力。蓄滿當次飛行會穿越引力場，可突破更遠的航程目標。','近距借力','每 6 發射程 ×3、收益 ×3','深空投射','每 15 發射程 ×18、星塵 ×6'],
 ['超新星','每次發射蓄能 1 點，暴擊改為 3 點。蓄滿即爆發，額外獎金按當次實際收入計算。','連鎖閃焰','每 12 點額外獲得 6 倍收入','恆星坍縮','每 36 點額外獲得 24 倍收入'],
 ['星核礦井','普通發射帶回 1 份礦石，暴擊帶回 2 份。每 12 份自動精煉一次，剩餘礦石保留到本代結束。','星塵精煉','每批獲得 30 次基礎星塵','晶石合成','每批獲得 12 顆晶石']
]
const schools=[
 ['星際財團','cash','#63f1b1','每點收益 +30%',['每座已開發星球使收益 +3%','暴擊有 30% 機會再乘 3','暴擊倍率額外 +5']],
 ['曲速先鋒','engine','#6cdcff','每點射程 +22%',['每集齊一個星團，射程 +8%','超載射程由 ×1.5 變為 ×3','小重生多得 50% 星核']],
 ['時空行者','gem','#dab1ff','每點星塵 +25%',['離線收入與星塵 ×2','超載充能時間縮短 25%','離線倍率提升至 ×5，時限 +6 小時']]
]
const artifacts=[
 ['日冕鑄印','收益',.8],['恆星引信','暴擊倍率',2],
 ['引力稜鏡','射程',.8],['光帆羅盤','超載射程',.75],
 ['凝星晶簇','星塵',.9],['深空漏斗','離線收益及星塵',1],
 ['脈衝電池','超載充能速度',.5],['雷暴心臟','超載收益',.9],
 ['虛空鑰匙','星核獎勵',.3],['永夜沙漏','離線時限（小時）',2]
]
const suits=[['日冕','收益再 ×2'],['引力','射程再 ×2'],['凝星','星塵再 ×2'],['雷暴','超載收益再 ×2'],['永夜','星核獎勵再 ×1.5']]
const tones=['#ffbc5a','#53dfff','#6de9a4','#ef95ff','#bbadff']
const newEra=()=>({units:0,turns:0,price:0,history:[],last:'等待首次發射',found:-1,offered:false,preWarp:null})
const newVoyage=()=>({branches:[0,0,0],routes:[0,0,0,0,0],vault:Array(10).fill(0),equipped:[],dark:0,sector:newEra()})
function recoverVoyage(d,raw){
 if(d.version===4)return
 try{if(!localStorage.getItem(key+'-pre4'))localStorage.setItem(key+'-pre4',raw)}catch{}
 Object.assign(s,newVoyage())
 if(s.eraWarps)s.sector.preWarp=Math.max(0,s.eraFlights-s.flights)
 for(let i=0;i<Math.min(150,s.era);i++)discover(false)
 if(s.eraFlights>=25)discover(false);else s.sector.found=-1
}
function progressOfEra(){
 const start=s.sector.preWarp
 return start==null?s.eraFlights:start+3*Math.max(0,s.eraFlights-start)
}
const spare=()=>s.era-s.branches.reduce((a,b)=>a+b,0)
const rankBonus=(i,lv=s.vault[i])=>artifacts[i][2]*(1+.15*(lv-1))
const relic=i=>s.equipped.includes(i)?rankBonus(i):0
const pair=i=>s.equipped.includes(2*i)&&s.equipped.includes(2*i+1)
const branch=(i,n)=>s.branches[i]>=n
const incomeBuff=()=>(1+.3*s.branches[0])*(branch(0,1)?1+.03*countPlanets():1)*(1+relic(0))*(pair(0)?2:1)*(1+.03*s.dark)
const rangeBuff=()=>(1+.22*s.branches[1])*(branch(1,1)?1+.08*setCount():1)*(1+relic(2))*(pair(1)?2:1)
const dustBuff=()=>(1+.25*s.branches[2])*(1+relic(4))*(pair(2)?2:1)
const coreBuff=()=>(branch(1,6)?1.5:1)*(1+relic(8))*(pair(4)?1.5:1)
const burstRange=()=>(branch(1,3)?3:1.5)*(1+relic(3))
const burstCash=()=>3*(1+relic(7))*(pair(3)?2:1)
const awayCap=()=>2+tech(4)+(branch(2,6)?6:0)+relic(9)
const awayMul=()=> (.4+.05*l(15))*(branch(2,6)?5:branch(2,1)?2:1)*(1+relic(5))
function discover(show=true){
 const low=Math.min(...s.vault)
 const pool=s.vault.map((v,i)=>i).filter(i=>s.vault[i]===low)
 const i=pool[Math.floor(Math.random()*pool.length)]
 s.vault[i]++;s.sector.found=i
 if(s.equipped.length<2&&s.vault.reduce((a,b)=>a+b,0)<=2&&!s.equipped.includes(i))s.equipped.push(i)
 if(show){
  msg('傳說遺物 · '+artifacts[i][0])
  $('toast').classList.add('loot')
  $('toast').innerHTML=emblem(i)+'<div><small>傳說遺物 · '+(s.equipped.includes(i)?'已裝備':'已收藏')+'</small><b>'+artifacts[i][0]+'　Lv.'+s.vault[i]+'</b><small>'+relicDesc(i)+'</small></div>'
  if(s.motion)particles(38,true)
 }
}
function capacity(g=focusSector(),choice=s.routes[g]){
 return [10,choice||s.sector.units>=8?32:8,choice?15:6,choice?36:12,12][g]
}
function sling(){
 return focusSector()===2&&s.sector.units+1>=capacity()?(s.routes[2]?18:3):1
}
function delivery(crit,cash,normal,dust,away=false){
 const r=s.sector,g=focusSector(),mode=s.routes[g],need=capacity()
 r.units+=g===3&&crit?3:g===4&&crit?2:1
 let note=''
 if(g===1){
  if(r.units%8===0){
   const p=r.price=1+Math.floor(Math.random()*5)
   r.history.push(p);if(r.history.length>8)r.history.shift()
   if(!mode||p>=4||r.units>=32){
    let gross=Math.floor(normal*r.units*p)
    earn(gross);note=r.units+' 箱 ×'+p+' · +'+money(gross);r.units=0
   }else r.last='報價 ×'+p+' · 保留 '+r.units+' 箱'
  }
 }else if(r.units>=need){
  r.units-=need
  if(g===0){
   let up=0
   for(const i of mode?[4,5]:[8,12]){
    if(l(i)<(upgrades[i][5]||260)){s.l[i]++;s.spent++;up++}
   }
   if(up)note=(mode?'探索':'貨運')+'改裝 +'+up
   else{earn(normal*10);note='滿級折現 +'+money(normal*10)}
  }else if(g===2)note='借力飛行 · 射程 ×'+(mode?18:3)
  else if(g===3){
   const bonus=Math.floor(cash*(mode?24:6));earn(bonus);note='超新星 +'+money(bonus)
  }else if(mode){s.gem+=12;note='合成 · 晶石 +12'}
  else{gainDust(dust*30);note='精煉 · 星塵 +'+fmt(dust*30)}
 }
 if(note){
  r.turns++;r.last=note
  if(!away&&!page){pop(note,'gold',49,24);if(s.motion)particles(18,true)}
 }
}
function voyageFlight(crit,cash,normal,dust){
 delivery(crit,cash,normal,dust)
 if(s.eraFlights>=25&&s.sector.found<0)discover()
}
function awayVoyage(n){
 const start=altitude(),normal=base()*awayMul(),dust=dustRate()*awayMul(),rate=chance(),multiplier=critical()
 let top=start,moneyIn=0,stardust=0
 for(let i=0;i<n;i++){
  const crit=Math.random()<rate,sl=sling()
  const cash=normal*(crit?multiplier*(branch(0,3)&&Math.random()<.30?3:1):1)*(sl===3?3:1)
  top=Math.max(top,start*sl)
  moneyIn+=cash;stardust+=dust*(crit?2:1)*(sl===18?6:1)
  delivery(crit,cash,normal,dust,true)
  if(crit)s.crits++
 }
 earn(moneyIn);gainDust(stardust);advance(top)
 if(s.eraFlights>=25&&s.sector.found<0)discover(false)
}
function changeEra(old,deep){
 for(const k of ['routes','vault','equipped','dark','branches'])s[k]=old[k]
 if(!deep){
  s.sector=old.sector
  if(s.sector.preWarp==null)s.sector.preWarp=old.eraFlights
 }
}
function offerSize(){return Math.min(20,Math.floor(Math.log10(Math.max(1,s.cash))/5))}
let swapTarget=0
function voyageAction(a,n){
 const r=s.sector,g=focusSector()
 switch(a){
 case 'course':
  if(n!==s.routes[g]){
   if(g===2||g===3)r.units=Math.floor(r.units*capacity(g,n)/capacity())
   s.routes[g]=n
  }
  openPage('voyage');break
 case 'train':
  if(spare()>0&&schools[n]&&s.branches[n]<50){s.branches[n]++;sound()}
  openPage('talents');break
 case 'undoTrain':
  if(s.branches[n]>0)s.branches[n]--
  openPage('talents');break
 case 'equip':
  if(!s.vault[n])break
  if(s.equipped.includes(n))s.equipped=s.equipped.filter(v=>v!==n)
  else if(s.equipped.length<2)s.equipped.push(n)
  else {swapTarget=n;openPage('swap');break}
  openPage('relics');break
 case 'replaceItem':
  if(s.vault[swapTarget]&&s.equipped[n]!=null&&!s.equipped.includes(swapTarget))s.equipped[n]=swapTarget
  openPage('relics');break
 case 'burn':
  if(page==='singularity'&&s.era>=5&&!r.offered&&offerSize()){
   const value=offerSize();r.offered=true;s.dark+=value;s.cash=Math.ceil(s.cash*.1)
   openPage('voyage');msg('吸收暗物質 +'+value)
  }break
 default:orbitAction(a,n)
 }
}

// Flight deck
const runes=[
 'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 7l5 5-5 5-5-5z',
 'M12 2c1 6-7 7-7 13a7 7 0 0 0 14 0c0-5-4-7-4-7l-2 4zM10 19l2-4 2 4',
 'M12 2 2 20h20zM12 3v10L2 20m10-7 10 7',
 'M16 3 8 21l1-12 11 2L8 21m8-18L4 13l5-4',
 'M9 10 12 2l4 7-4 13zM9 10 2 7l3 11 7 4 7-4 3-11-6 2',
 'M3 4h18l-7 9v6l-4 3v-9zM8 8h8M5 12l-3 5m17-5 3 5',
 'M4 5h16v16H4zM9 5V2h6v3m-2 3-5 6h5l-2 4 5-6h-5z',
 'M12 21 3 12V6l4-3 5 4 5-4 4 3v6zM3 12h5l2-3 3 6 2-3h6',
 'M12 3 6 8l6 5 6-5zM12 13v9m0-4h5m-5 3h3',
 'M4 3h16M4 21h16M6 3v4l12 10v4M18 3v4L6 17v4M9 7h6M9 18h6'
]
function emblem(i){
 return '<i class="sigil" style="--shine:'+tones[i>>1]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+runes[i]+'"/></svg></i>'
}
function subnav(k){
 return '<div class="vTabs">'+['voyage','talents','relics'].map((a,i)=>'<button data-do="'+a+'" aria-pressed="'+(a===k)+'">'+['星系','天賦'+(spare()?' +'+spare():''),'遺物 '+s.vault.filter(Boolean).length+'/10'][i]+'</button>').join('')+'</div>'
}
function routePanel(){
 const g=focusSector(),r=s.sector,d=sectors[g],mode=s.routes[g],c=galaxies[g][1]
 const unit=['改裝','貨箱','引力','能量','礦石'][g]
 const quotes=g===1?'<div class="quotes">報價 '+(r.history.map(p=>'<b class="'+(p>=4?'green':'')+'">×'+p+'</b>').join('')||'每 8 發更新')+'</div>':''
 const extra=s.era>=5?row('黑洞 · 暗物質 '+s.dark,'永久收益 '+factor(1+s.dark*.03)+'。每代可投入一次現金。',r.offered?'<b class="green">已投入</b>':btn('singularity','查看')):''
 return '<section class="sector" style="--accent:'+c+'"><img src="'+galaxySprite(g)+'" alt=""><small>第 '+(s.era+1)+' 代　/　'+galaxies[g][0]+'</small><h2>'+d[0]+'</h2><b>'+d[2+2*mode]+' · 已完成 '+r.turns+' 次</b>'+gate(unit,r.units,capacity())+'<div class="settled">'+r.last+'</div>'+quotes+'</section>'+
 '<p>'+d[1]+'</p><div class="plans routes">'+[0,1].map(n=>'<button data-do="course" data-num="'+n+'" aria-pressed="'+(n===mode)+'" class="'+(mode===n?'sel':'')+'"><b>'+d[2+n*2]+'</b><small>'+d[3+n*2]+'</small></button>').join('')+'</div><p class="hint">策略自動執行，下次返回此星系沿用。'+([2,3].includes(g)?'切換時按比例保留進度，向下取整。':'')+'</p>'+
 '<section class="passage">'+gate('大重生航程點',progressOfEra(),180)+'<small>'+(s.eraWarps?'小重生加速中 · 一發 +3 點':'每發 +1 點，小重生後每發 +3 點')+'</small></section>'+
 row('本代傳說遺物',r.found<0?'累計發射 '+s.eraFlights+' / 25 次，自動獲得。':artifacts[r.found][0]+'　Lv.'+s.vault[r.found],btn('relics','圖鑑'),r.found<0?'chest':'gem')+extra+
 '<div class="vActions">'+btn('atlas','開發星球',0,'cta')+btn('warp','重生條件',0,'cta')+'</div>'
}
function trainingPanel(){
 let html='<div class="vTotal"><span>可用天賦點 <b>'+spare()+'</b></span><small>每次大重生 +1 點</small></div><div class="vBonuses"><span>收益 '+factor(incomeBuff())+'</span><span>射程 '+factor(rangeBuff())+'</span><span>星塵 '+factor(dustBuff())+'</span></div><p>上方合計天賦、遺物及暗物質的常駐倍率。自由混搭三條路線，隨時可退點。每條上限 50 點，第 1、3、6 點解鎖特殊能力。</p>'
 return html+schools.map(([name,pic,color,rule,nodes],i)=>{
  let lv=s.branches[i]
  return '<section class="school" style="--accent:'+color+'"><div class="schoolHead">'+art(pic)+'<div><b>'+name+'　Lv.'+lv+'</b><small>'+rule+'</small></div><button data-do="undoTrain" data-num="'+i+'" aria-label="退回'+name+'一點" '+(!lv?'disabled':'')+'>−</button><button data-do="train" data-num="'+i+'" aria-label="提升'+name+'" '+(spare()<=0||lv>=50?'disabled':'')+'>＋</button></div>'+nodes.map((d,j)=>'<div class="vNode '+(lv>=[1,3,6][j]?'lit':'')+'"><b>'+[1,3,6][j]+'</b>'+d+'</div>').join('')+'</section>'
 }).join('')+btn('warp','查看大重生',0,'cta')
}
function relicDesc(i){
 let x=rankBonus(i,s.vault[i]||1)
 return artifacts[i][1]+(i===1||i===9?' +'+(+x.toFixed(2)):' '+factor(1+x))
}
function relicPanel(){
 const r=s.sector
 return '<div class="vTotal"><span>裝備中 <b>'+s.equipped.length+'/2</b></span><small>'+(r.found<0?'本代發射 '+s.eraFlights+'/25':'本代獲得 '+artifacts[r.found][0])+'</small></div><p>每代第 25 發獲得一件，首兩件自動裝備。集齊十件前不重複，之後自動升級，每級增加初始加成的 15%。同組兩件可啟動共鳴。</p>'+
 suits.map(([name,buff],j)=>'<div class="suit '+(pair(j)?'resonant':'')+'" style="--accent:'+tones[j]+'"><div><b>'+name+'共鳴</b><span>'+(pair(j)?'✓ ':'')+buff+'</span></div>'+[2*j,2*j+1].map(i=>{
 const has=s.vault[i],on=s.equipped.includes(i)
 return '<button data-do="equip" data-num="'+i+'" '+(!has?'disabled':'')+' class="'+(on?'worn':'')+'">'+emblem(i)+'<div><b>'+artifacts[i][0]+(has?' · Lv.'+has:'')+'</b><small>'+relicDesc(i)+'</small></div><span>'+(!has?'未發現':on?'卸下':'裝備')+'</span></button>'
 }).join('')+'</div>').join('')
}
function specialPage(k){
 if(k==='singularity')return '<div class="voidArt"></div><p>每代可投入現金的 90%，持有 10 萬元可換 1 份暗物質，現金每再乘 10 萬多換 1 份，上限 20 份。每份永久增加 3% 收益，按確認當刻結算。</p>'+row('投入現金',money(s.cash-Math.ceil(s.cash*.1)))+row('暗物質 +'+offerSize(),factor(1+.03*s.dark)+' → '+factor(1+.03*(s.dark+offerSize())))+(offerSize()&&!s.sector.offered?btn('burn','確認投入 90% 現金',0,'cta go'):'<p>需要至少 $100,000 現金</p>')+btn('voyage','返回星系',0,'cta')
 if(k==='swap')return '<p>選擇一件要卸下的遺物，換上 <b class="gold">'+artifacts[swapTarget][0]+'</b>。卸下的遺物保留在圖鑑。</p>'+s.equipped.map((i,n)=>row(artifacts[i][0],relicDesc(i),btn('replaceItem','替換',n))).join('')+btn('relics','取消',0,'cta')
 return subnav(k)+(k==='talents'?trainingPanel():k==='relics'?relicPanel():routePanel())
}
function voyageHUD(txt){
 let r=s.sector,g=focusSector()
 txt('sectorName',sectors[g][0])
 txt('sectorMeter',r.units+'/'+capacity())
 $('sectorBtn').style.setProperty('--accent',galaxies[g][1])
 $('sectorBtn').classList.toggle('hasPoint',spare()>0)
}
