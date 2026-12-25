'use strict'
const key='starport-save-2',now=()=>Date.now()
function fresh(){return {...orbitSave(),cash:1250,gem:8,l:Array(16).fill(0),tech:Array(5).fill(0),perks:[0,0,0],m:0,picks:0,alt:40,record:40,flights:0,total:0,taps:0,drone:0,awarded:[],q:0,...defaultRun(),auto:false,ready:1,warp:0,warps:0,sound:true,motion:true,gift:0,last:now(),spent:0,crits:0,over:0,totalCash:0,order:null,maxCombo:0}}
let s=fresh(),persistent=true
loadRun()
function save(){s.last=now();try{localStorage.setItem(key,JSON.stringify(s))}catch{persistent=false}}
let tab=0,batch=0,page='',pageStamp='',combo=0,comboTick=0,overEnd=0,lastTick=now(),droneNext=now()+90000,droneEnd=0,toastTime,previous='',lastUI=0,pendingAuto=0
const audio=[new Audio('0.6.mp3'),new Audio('1.9.mp3')]
function sound(i=0){if(!s.sound)return;let a=audio[i];a.volume=i?.28:.22;a.currentTime=0;a.play().catch(()=>{})}
function msg(str){$('toast').classList.remove('loot');$('toast').textContent=str;$('toast').classList.add('show');clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').classList.remove('show'),2200)}
function pop(label,color='green',x=51,y=43){const d=document.createElement('div');d.className='pop '+color;d.style.animationDuration=label.startsWith('−')?'.52s':'.94s';d.textContent=label;d.style.left=x+'%';d.style.top=y+'%';$('fx').append(d);setTimeout(()=>d.remove(),label.startsWith('−')?530:960)}
function fmt(x){if(!Number.isFinite(x))return '∞';let i=Math.max(0,Math.floor(Math.log10(Math.max(1,x))/3));if(!i)return String(Math.floor(x));if(i>10)return x.toExponential(1).replace('+','');return +(x/1000**i).toFixed(x/1000**i<10?2:1)+['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No'][i]}
function money(x){return '$'+(x<10000?Math.floor(x).toLocaleString('en-US'):fmt(x))}
function timer(n){let t=Math.max(0,Math.ceil(n/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
const targets=[['平流層頂',50],['太空邊界',100],['近地軌道',200],['太空站',400],['極地軌道',900],['中軌衛星',2400],['導航星群',8000],['同步軌道',35786],['月球前哨',100000],['月球基地',384400],['引力邊界',1500000],['金星',41000000],['火星',78000000],['太陽',149600000],['木星',628000000],['土星',1300000000],['天王星',2700000000],['海王星',4350000000],['柯伊伯帶',7480000000],['日球層頂',18000000000],['奧爾特雲',3e12],['比鄰星',4e13],['天狼星',8e13],['織女星',2.37e14]]
function goal(i){return targets[i]||['星域 '+(i-23),2.37e14*3**(i-23)]}
const nav=[['home','基地'],['atlas','宇宙'],['lab','科研'],['missions','任務'],['warp','重生']]
const tabs=[['factory','工廠'],['pad','發射台'],['cargo','貨運'],['recycle','回收台']]
const upgrades=[
 ['製造速度','factory',150,1.46,n=> (3.9*.914**n+.58).toFixed(2)+'s',30],
 ['輸送速度','belt',220,1.45,n=>(1.8*.89**n+.25).toFixed(2)+'s',22],
 ['機械手臂','arm',350,1.56,n=>(.62+.085*n).toFixed(2)+'s',25],
 ['智能晶片','chip',500,1.54,n=>mult(1.09**n)],
 ['火箭引擎','engine',180,1.44,n=>mult(1.185**n)],
 ['推進燃料','tank',280,1.43,n=>mult(1.142**n)],
 ['導航系統','sat',550,1.6,n=>(5+2*n)+'%',25],
 ['箭體輕量','chip',850,1.42,n=>mult(1.105**n)],
 ['貨艙容量','crate',260,1.47,n=>mult(1.154**n)],
 ['商業訂單','cash',530,1.48,n=>mult(1.127**n)],
 ['珍稀貨物','gem',1200,1.55,n=>mult(3+.4*n),55],
 ['貿易航線','sat',1900,1.51,n=>mult(1.119**n)],
 ['殘骸回收','arm',460,1.48,n=>mult(1.1**n)],
 ['結晶提煉','gem',1100,1.66,n=>(2+n)+'%',23],
 ['熱能回收','engine',1650,1.59,n=>(90-2*n)+'s',20],
 ['軌道倉庫','crate',2500,1.78,n=>(40+n*5)+'%',12]]
const tips=['縮短自動建造時間','縮短火箭運抵發射台的時間','點擊一次可減少的等待時間','提高所有發射的收益','提升飛行距離','提升飛行距離','觸發暴擊的機率','提升飛行距離','提高每次發射的收益','提高每次發射的收益','提高暴擊收益倍數','提高每次發射的收益','提高每次發射的收益','每次發射額外回收 1 顆晶石的機率','儲存一格超載所需的巡航時間','自動發射的離線收益比例']
function mult(n){return '×'+(n<100?+n.toFixed(2):fmt(n))}
function price(i,n=s.l[i]){return Math.round(upgrades[i][2]*upgrades[i][3]**n*Math.exp(.69*Math.max(0,n-3)))}
function quote(i){
 let n=s.l[i],cost=0,cap=upgrades[i][5]||260,qty=[1,10,cap][batch],count=0
 while(count<qty&&n+count<cap){
 let c=price(i,n+count)
 if(batch===2&&cost+c>s.cash&&count)break
 cost+=c;count++}
 return {i,count,cost,ok:count>0&&s.cash>=cost}
}
const l=i=>s.l[i],tech=i=>s.tech[i],perk=i=>s.perks[i]
const boosted=()=>now()<overEnd
function cycle(){return Math.max(1.12,(3.9*.914**l(0)+1.8*.89**l(1)+.83)*.96**tech(2)*.92**s.laws[3])}
function reach(){return 1.185**l(4)*1.142**l(5)*1.105**l(7)*1.13**tech(1)*1.35**perk(1)*planetRange()}
function altitude(){return Math.floor(52*reach()*power()[1])}
function base(){return Math.floor(240*reach()**.31*1.09**l(3)*1.154**l(8)*1.127**l(9)*1.119**l(11)*1.1**l(12)*1.18**tech(0)*1.5**perk(0)*power()[0]*1.12**s.m*planetCash()*efficiency())}
function chance(){return Math.min(.90,.05+.02*l(6)+.015*tech(3)+(activeType(3)?.12:0)+(galOf(s.port)===3?.15:0))}
function critical(){return 3+relic(1)+(branch(0,6)?5:0)+(mastered(3)?5:0)+.4*l(10)+perk(2)*1.5}
function rpm(){return base()*(1+chance()*(critical()*(branch(0,3)?1.6:1)-1))*60/flightTime()}
function earn(n){s.cash+=Math.floor(n);s.totalCash+=Math.floor(n)}
function buy(i){
 const q=quote(i)
 if(!q.count)return msg('已達最高等級')
 if(!q.ok)return msg('還差 '+money(q.cost-s.cash)+' · '+tips[i])
 s.cash-=q.cost;s.l[i]+=q.count;s.spent+=q.count
 autoCollect();sound();save();refresh()
 let b=$('item'+i);b?.animate([{boxShadow:'inset 0 0 25px #5efecb99',transform:'translateY(-3px)'},{}],{duration:320})
 if([4,5,7].includes(i))pop('射程 '+fmt(altitude())+' km','gold',50,40)
 else if(i==0||i==1)pop('週期 '+cycle().toFixed(2)+'s','green')
 else pop(upgrades[i][0]+' +'+q.count,'green')
}
const quests=[
 ['發射第一枚火箭',()=>s.flights,1,500],['升級製造速度',()=>l(0),1,800],['升級火箭引擎',()=>l(4),2,1250],['飛越太空邊界',()=>s.alt,100,2000],['累計發射火箭',()=>s.flights,10,3200],['提升貨艙容量',()=>l(8),3,5000],['發展回收技術',()=>l(12),2,7000],['抵達太空站',()=>s.alt,400,11000]]
function quest(){
 let a=quests[s.q]
 if(!a){let n=s.q-8,t=Math.floor(n/3)
 a=[['累計發射火箭',()=>s.flights,15+t*12],['累計升級設備',()=>s.l.reduce((a,b)=>a+b,0),28+t*8],['飛行距離突破',()=>s.alt,Math.round(600*1.55**t)]][n%3];a[3]=Math.max(15000,base()*6)}
 return {name:a[0],v:a[1](),need:a[2],cash:a[3],ready:a[1]()>=a[2]}
}
function advance(alt){
 s.alt=Math.max(s.alt,alt);s.record=Math.max(s.record,alt)
 let n=0
 while(s.alt>=goal(s.m)[1]&&s.m<300){s.m++;s.gem+=3;s.picks++;n++}
 if(n)particles(35,true)
}
function fire(manual){
 if(s.ready<1||performance.now()-launchAt<1050)return
 launchAt=performance.now();s.ready=0;s.flights++;s.total++;s.eraFlights++
 if(manual){combo=now()-comboTick<15000?Math.min(30,combo+1):1;comboTick=now();s.maxCombo=Math.max(s.maxCombo,combo)}
 const sl=sling(),normal=base(),dust=dustRate()
 let crit=Math.random()<chance(),chain=crit&&branch(0,3)&&Math.random()<.30,alt=Math.floor(altitude()*(manual?1+Math.min(.5,(combo-1)*.04):1)*(boosted()?burstRange():1)*sl)
 let value=Math.floor(normal*(manual?1.5+.15*(combo-1):1)*(crit?critical():1)*(boosted()?burstCash():1)*(chain?3:1)*(sl===3?3:1))
 collectFlight(manual,crit,sl);earn(value);voyageFlight(crit,value,normal,dust);if(crit)s.crits++
 let gem=Math.random()<.02+.01*l(13);if(gem)s.gem++
 if(s.order&&now()<s.order.end&&!orderDone())s.order.count++
 if(!page&&(manual||crit||s.flights%3===1))pop((chain?'連鎖暴擊！':crit?'暴擊！':'')+'+'+money(value)+(gem?'  ◆ +1':''),crit?'gold':'green',50,39)
 if(!page&&(manual||s.flights===1))setTimeout(()=>pop(fmt(alt)+' km','',50,57),180)
 advance(alt)
 autoCollect()
 particles(34,true);if(manual||s.flights===1||boosted()&&crit)sound(1);save()
}
function charge(n){s.charge=Math.min(300,s.charge+n)}
function tap(){
 if(s.ready>=1){fire(true);return}
 s.taps++;charge(2)
 s.ready=Math.min(1,s.ready+(.62+.085*l(2))/flightTime())
 if(s.ready>=1)fire(true)
 else{particles(6);if(!holding&&$('fx').childElementCount<3)pop('−'+(.62+.085*l(2)).toFixed(2)+'s','',38+Math.random()*24,68)}
}
function offline(ms){
 if(!s.auto||ms<12000)return
 let n=Math.floor(Math.min(ms/1000,3600*awayCap())/flightTime())
 if(!n)return
 const before=s.totalCash
 s.total+=n;s.flights+=n;s.eraFlights+=n;awayVoyage(n)
 const cash=s.totalCash-before
 s.charge=Math.min(300,s.charge+ms/1000*100/recharge())
 if(ms>=60000){s.elapsed=0;settleMinute(true)}else{autoCollect();save()}
 msg('離線發射 '+fmt(n)+' 次，收入 +'+money(cash))
}
let holding=false,held=0,heldRepeat=false
function loop(){
 let t=now(),dt=Math.max(0,(t-lastTick)/1000);lastTick=t
 if(dt>12){offline(dt*1000);dt=0}
 if(s.auto)runCruise(dt)
 if(s.ready<1){s.ready=Math.min(1,s.ready+dt*(boosted()?2:1)/flightTime());if(s.ready>=1)pendingAuto=t}
 if(s.ready>=1&&s.auto&&t>=pendingAuto&&!holding)fire(false)
 if(t-comboTick>15000)combo=0
 if(!s.auto&&holding&&!page&&t>held){tap();heldRepeat=true;held=t+260}
 if(t>droneNext&&!page){droneEnd=t+18000;droneNext=t+115000+Math.random()*20000;$('drone').hidden=false}
 if(t>droneEnd&&!$('drone').hidden){$('drone').hidden=true;if(s.auto&&droneEnd){gainDust(3*dustRate());s.drone++;s.gem+=2;earn(base()*4);charge(18);droneEnd=0}}
 if(t-lastUI>=100){refresh();lastUI=t}
 if(['voyage','relics','singularity','missions','map','stats','awards','gift','warp','confirm','deep','atlas','log','lab'].includes(page)&&pageStamp!==stampPage(page))openPage(page)
}
function refresh(){
 let txt=(id,str)=>{let el=$(id);if(el.textContent!=str)el.textContent=str}
 txt('cash',money(s.cash));txt('rate','+'+money(rpm()*(boosted()?2*burstCash():1))+'/分');txt('gem',fmt(s.gem))
 let [name,n]=goal(s.m);txt('target',name)
 let dist='<b>'+fmt(s.alt)+'</b>/'+fmt(n)+' km';if($('distance').innerHTML!=dist)$('distance').innerHTML=dist
 $('fill').style.width=Math.min(100,s.alt/n*100)+'%'
 cruiseHUD(txt)
 let qs=Array.from({length:4},(_,j)=>quote(tab*4+j)),sig=[tab,batch,...qs.map(q=>[l(q.i),q.count,q.ok].join('-'))].join(',')
 if(sig!=previous){
 previous=sig
 $('qty').innerHTML=icon('repeat')+['×1','×10','MAX'][batch]
 $('cards').innerHTML=qs.map(({i,cost,count,ok})=>{
 let [label,k,,,value]=upgrades[i],n=l(i)
 return '<div id="item'+i+'" class="card" title="'+tips[i]+'">'+art(k)+'<div><div class="cname">'+label+'<span>Lv.'+(n+1)+'</span></div><div class="val">'+value(n)+(count?icon('next')+'<b>'+value(n+count)+'</b>':'')+'</div></div><button data-do="buy" data-num="'+i+'" class="buy '+(ok?'':'dim')+'">'+(count?'升級'+(count>1?' ×'+count:'')+' <b>'+money(cost)+'</b>':'已滿級')+'</button></div>'}).join('')
 }
 $('contract').hidden=!s.order||s.order.end<now()&&!orderDone()
 if(!$('contract').hidden)txt('contract',orderDone()?'委託完成 · 領取':'委託 '+s.order.count+'/'+s.order.need+' · '+timer(s.order.end-now()))
 if($('countdown')&&s.order){txt('countdown',timer(s.order.end-now())+' · '+s.order.count+'/'+s.order.need);if(orderDone()&&!$('finish'))openPage('missions');else if(s.order.end<=now()&&!orderDone())openPage('missions')}
}
const achievements=[
 ['火箭新秀',()=>s.total,1,'累計發射'],['動力工程師',()=>s.spent,25,'累計升級'],['連擊好手',()=>s.maxCombo,5,'最高連擊'],['空中獵人',()=>s.drone,3,'攔截無人機'],['突破極限',()=>s.over,5,'啟動超載'],['近月先驅',()=>s.record,384400,'最遠距離 km'],['星港大亨',()=>s.totalCash,1e7,'累計收入'],['幸運之星',()=>s.crits,100,'觸發暴擊'],['深空艦隊',()=>s.total,1000,'累計發射'],['時空旅人',()=>s.warps,3,'完成躍遷'],['銀河傳說',()=>s.record,4e13,'最遠距離 km'],['異星建城',()=>countPlanets(),2,'已開發星球'],['星團領航員',setCount,3,'完整星團'],['穿越裂隙',tally,15,'裂隙勳章'],['星系拓荒者',()=>s.era,4,'星系重生'],['銀河全圖鑑',()=>countPlanets(),60,'已開發星球'],['完美領航',tally,45,'裂隙勳章']]
const research=[['量子貿易','發射收益 ×1.18','cash',60],['曲速引擎','射程 ×1.13','engine',60],['自動裝配','製造週期減少 4%，最短 1.12 秒','arm',18],['概率控制','暴擊率增加 1.5 個百分點，最高 90%','chip',22],['深空中繼','離線收益上限延長 1 小時','sat',10]]
const picks=[['星際商會','發射收益 ×1.5','cash'],['離子推進','飛行距離 ×1.35','engine'],['暗物質核心','暴擊倍率增加 1.5','gem']]
const info={voyage:'星系遠征',talents:'重生天賦',relics:'傳說遺物',swap:'替換遺物',singularity:'黑洞交易',plan:'巡航策略',log:'巡航戰報',
 atlas:'宇宙星圖',orbitHelp:'星港開發指南',galaxies:'選擇星系',laws:'永久法則',deep:'確認星系重生',trial:'裂隙挑戰',
 settings:'控制中心',lab:'科研中心',map:'航程強化',awards:'成就勳章',missions:'任務中心',warp:'重生中心',confirm:'確認小重生',gift:'星港補給',heat:'超載系統',guide:'飛行手冊',stats:'航行紀錄'}
function row(a,b,c='',pic=''){return '<div class="row">'+(pic?art(pic):'')+'<div><b>'+a+'</b><small>'+b+'</small></div>'+c+'</div>'}
function btn(a,b,n=0,cls='go'){return '<button class="'+cls+'" data-do="'+a+'" data-num="'+n+'">'+b+'</button>'}
function labCost(i){return 6+tech(i)*3}
function orderDone(){return s.order&&s.order.count>=s.order.need}
function stampPage(k){
 if(k==='relics')return String(s.sector.found)+'/'+Math.min(25,s.eraFlights)
 if(k==='voyage')return [s.eraFlights,portLevels()].join('/')
 if(k==='singularity')return String(s.cash)
 if(k==='confirm'||k==='deep')return [cores(),portLevels(),s.sector.found,sling()].join('/')
 if(k==='warp')return [s.m,s.eraWarps,Math.min(180,progressOfEra()),Math.min(40,s.flights),portLevels()].join('/')
 if(k==='atlas')return [s.picks,portLevels()].join('/')
 if(k==='lab')return String(s.gem)
 return [s.flights,now()>=s.gift].join('/')
}
function openPage(k,keep=false){
 if(page!==k)$('toast').classList.remove('show')
 if(!keep&&k==='atlas'&&page!=='atlas'&&!['trial','orbitHelp','galaxies','warp','laws','map'].includes(page))pickRegion(regionOf(firstFrontier()))
 if(k!=='trial')trial=null
 pageStamp=stampPage(k)
 let html='',q=quest(),o=s.order,b=warpGain()
 switch(k){
 case 'home':openPage('stats');return
 case 'close':page='';$('shade').hidden=true;return
 case 'voyage':case 'talents':case 'relics':case 'swap':case 'singularity':html=specialPage(k);break
 case 'plan':html=planPage();break
 case 'log':html=logPage();break
 case 'stats':
 html=[['本輪發射',fmt(s.flights)+' 次'],['累計發射',fmt(s.total)+' 次'],['最遠紀錄',fmt(s.record)+' km'],['基礎射程',fmt(altitude())+' km'],['基礎收益',money(base())+' / 次'],['實際發射間隔',flightTime().toFixed(2)+' 秒'],['產能折算',mult(efficiency())],['本代發射',fmt(s.eraFlights)],['大重生航程點',fmt(progressOfEra())],['離線倍率',factor(awayMul())],['離線上限',+awayCap().toFixed(2)+' 小時'],['暴擊機率',(chance()*100).toFixed(1)+'%'],['暴擊收益',mult(critical())],['最高連擊',s.maxCombo],['總收入',money(s.totalCash)],['躍遷次數',s.warps]].map(([a,v])=>row(a,'','<b class="green">'+v+'</b>')).join('');break
 case 'settings':
 html=row('星系遠征','當代策略、永久天賦與傳說遺物',btn('voyage','查看'))+row('巡航策略','自動升級、強化及開發',btn('plan','調整'))+row('音效','發射及領獎音效',btn('sound',s.sound?'開啟':'關閉'))+row('畫面震動','火箭起飛時輕微震動',btn('motion',s.motion?'開啟':'關閉'))+row('飛行手冊','操作、升級效果及收益規則',btn('guide','查看'))+row('航行紀錄','發射統計及詳細數值',btn('stats','查看'))+row('自動存檔',persistent?'進度保存在目前裝置的瀏覽器，清除網站資料會失去進度。':'瀏覽器未允許儲存，關閉頁面後將失去進度。',btn('save','儲存'));break
 case 'guide':
 html='<p>按一次啟動巡航。點左上方的航程條下方的星系按鈕，可調整遠征、天賦及遺物。每分鐘按策略升級、分配航程點數，按戰報查看收入。主線、成就、補給和已完成委託都會自動結算。切換右側開關可回到手動模式。</p><p>手動模式可長按連發，15 秒內再次發射可連擊。巡航時點擊橙色按鈕使用一格超載，可儲存三格。當製造週期短於 2.8 秒，額外產能折算為單次收入。</p><p>上方每分鐘收益為自動發射的估算，包含平均暴擊，未計星系事件、手動與任務獎金。開啟自動發射並離開 12 秒以上，會按軌道倉庫的比例計算離線收入，含天賦與遺物為 '+factor(awayMul())+'，上限 '+(+awayCap().toFixed(2))+' 小時。離線發射依離開時的能力估算，返航時合併結算。</p><p>無人機離開時巡航會自動回收補給。按左上角航程進度選擇強化，按宇宙探索星球。升級倍數按鈕可切換單次、十級和可負擔的最高級數。</p>'+upgrades.map(([name,k],i)=>row(name,tips[i],'',k)).join('');break
 case 'lab':
 html='<p>持有 <b class="purple">◆ '+s.gem+'</b> 晶石。研究成果在躍遷後永久保留。</p>'+research.map(([a,d,p,max],i)=>row(a+' · Lv.'+tech(i),d,tech(i)>=max?'已滿級':btn('research','◆ '+labCost(i),i,labCost(i)<=s.gem?'go':''),p)).join('');break
 case 'map':
 html=btn('atlas','宇宙星圖',0,'switchAtlas')+'<p>基礎射程 <b class="green">'+fmt(altitude())+' km</b>　最遠 <b>'+fmt(s.alt)+' km</b><br>每突破一站獲 3 顆晶石，可選一項本輪強化。巡航會按策略自動分配未用點數。</p>'
 if(s.picks)html+='<b class="gold">選擇強化 · 剩餘 '+s.picks+' 次</b>'
 html+=picks.map(([a,d,p],i)=>row(a+' · Lv.'+perk(i),d,s.picks?btn('perk','選擇',i):'',p)).join('')
 for(let i=Math.max(0,s.m-2);i<Math.max(12,s.m+6);i++){let [a,d]=goal(i);html+=row(a,fmt(d)+' km',i<s.m?'<span class="green">已抵達</span>':i===s.m?'<span class="gold">下一站</span>':'<span class="sub">未抵達</span>')}
 break
 case 'missions':
 html=row('主線 '+(s.q+1)+' · '+q.name,fmt(Math.min(q.v,q.need))+' / '+fmt(q.need)+'　獎勵 '+money(q.cash)+' 和 ◆ 2',btn('log','戰報'),'mission')
 html+='<p>主線和委託獎勵會自動入帳。</p><b class="gold">自選委託</b>'
 if(o&&(o.end>now()||orderDone()))html+=row('限時發射 '+o.need+' 次','<span id="countdown">'+timer(o.end-now())+' · '+o.count+'/'+o.need+'</span><br>獎勵 '+money(o.cash)+' 和 ◆ '+o.gems,orderDone()?'<span id="finish">'+btn('finish','領取')+'</span>':btn('close','繼續'),'crate')
 else html+='<p>接單後開始倒數，超時可重新接單。</p>'+[120,240,420].map((t,i)=>row(['港口運輸','極速快遞','深空補給'][i],t+' 秒內發射 '+[8,22,48][i]+' 次<br>獎勵 '+money(base()*[6,18,50][i])+' 和 ◆ '+[4,10,20][i],btn('order','接單',i),'crate')).join('')
 html+='<br>'+btn('awards','查看全部成就',0,'cta');break
 case 'awards':
 html='<p>成就自動發放晶石，重生後保留紀錄。</p>'+achievements.map(([a,f,n,d],i)=>row(a,d+'　'+fmt(Math.min(f(),n))+' / '+fmt(n),s.awarded.includes(i)?'<span class="green">已領取</span>':f()>=n?btn('award','領 ◆ '+(5+i*2),i):'<span class="sub">◆ '+(5+i*2)+'</span>','cup')).join('');break
 case 'atlas':case 'galaxies':case 'orbitHelp':case 'warp':case 'confirm':case 'deep':case 'laws':case 'trial':html=orbitScreen(k);break
 case 'heat':html=row('超載儲備 '+Math.floor(s.charge/100)+' / 3','巡航每 '+recharge()+' 秒充一格。按發射鍵啟用，存滿三格自動使用一格。','','engine')+'<br><p>每次持續 30 秒。收益 '+factor(burstCash())+'、射程 '+factor(burstRange())+'、星塵 ×2、製造速度 ×2，能與暴擊疊加。</p>'+btn('plan','巡航策略',0,'cta');break
 case 'gift':html=row('自動補給','每 3 分鐘，下一次發射或結算自動送入 5 倍基礎收益和 5 顆晶石。','','chest')+btn('log','查看戰報',0,'cta');break
 default:return
 }
 const expanded=k==='warp'&&page===k&&$('inside').querySelector('details[open]')
 let scroll=k===page?$('inside').scrollTop:0
 page=k;$('dialog').dataset.view=k;$('title').textContent=info[k];$('inside').innerHTML=html;if(expanded)$('inside').querySelector('details').open=true;$('shade').hidden=false;$('inside').scrollTop=scroll;if(k==='atlas')cosmicHUD()
}
function act(a,n){
 switch(a){
 case 'buy':buy(n);break
 case 'tab':tab=n;document.querySelectorAll('#tabs button').forEach((b,i)=>b.classList.toggle('active',i==n));break
 case 'launch':if(!heldRepeat)activate();heldRepeat=false;break
 case 'auto':s.started=true;s.auto=!s.auto;if(s.auto&&s.ready>=1)fire(false);msg(s.auto?'自動發射開啟 · 離線也有收入':'自動發射已關閉');break
 case 'qty':batch=(batch+1)%3;break
 case 'sound':s.sound=!s.sound;$('sound').innerHTML=icon(s.sound?'sound':'mute');if(!s.sound)audio.forEach(a=>a.pause());else sound();if(page)openPage(page);break
 
 case 'motion':s.motion=!s.motion;openPage(page);break
 case 'save':save();msg(persistent?'已儲存目前進度':'此瀏覽器無法存檔');break
 case 'perk':if(s.picks){s.picks--;s.perks[n]++;sound();openPage(page);msg(picks[n][0]+' · '+picks[n][1])}break
 case 'research':if(s.gem>=labCost(n)&&tech(n)<research[n][3]){s.gem-=labCost(n);s.tech[n]++;sound();openPage(page)}else msg('晶石不足，可從任務和成就獲取');break
 case 'award':if(!s.awarded.includes(n)&&achievements[n][1]()>=achievements[n][2]){s.awarded.push(n);s.gem+=5+n*2;sound();openPage(page)}break
 case 'order':if(!s.order||s.order.end<=now()&&!orderDone()){s.order={count:0,end:now()+[120,240,420][n]*1000,need:[8,22,48][n],cash:base()*[6,18,50][n],gems:[4,10,20][n]};openPage('close');msg('已接單！限時發射 '+s.order.need+' 次')}break
 case 'finish':if(orderDone()){earn(s.order.cash);s.gem+=s.order.gems;s.order=null;sound();openPage(page);msg('委託完成！獎勵已入帳')}break
 case 'reset':if(page==='confirm'&&warpGain())rebuild(false);break
 case 'drone':if(now()<droneEnd){s.drone++;gainDust(3*dustRate());droneEnd=0;$('drone').hidden=true;s.gem+=2;earn(base()*4);sound();charge(18);pop('+'+money(base()*4)+' ◆ +2','purple',50,35)}break
 default:cruiseAction(a,n)
 }
 refresh();if(!['launch','tab','qty'].includes(a))save()
}
$('tabs').innerHTML=tabs.map(([k,x],i)=>'<button data-do="tab" data-num="'+i+'" class="'+(i?'':'active')+'">'+icon(k)+x+'</button>').join('')
$('nav').innerHTML=nav.map(([k,x],i)=>'<button id="nav'+k+'" data-do="'+k+'" class="'+(i?'':'active')+'">'+icon(i===1?'map':i?k:'pad')+x+'</button>').join('')
$('sound').innerHTML=icon(s.sound?'sound':'mute')
$('launch').addEventListener('pointerdown',e=>{heldRepeat=false;if(s.auto||!s.started||!e.isPrimary||e.button!==0)return;holding=true;heldRepeat=false;held=now()+290;$('launch').setPointerCapture(e.pointerId)})
function release(){holding=false}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
window.addEventListener('blur',release)
$('launch').addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(e.target===$('shade'))openPage('close')
 if(b&&(!page||$('shade').contains(b)))act(b.dataset.do,+b.dataset.num)
 else if(!page&&e.target.closest('.card'))msg(tips[+e.target.closest('.card').id.slice(4)])
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')openPage('close')
 if(e.code==='Space'&&page==='trial'){e.preventDefault();if(!e.repeat)act('pulse',0)}
 if(e.code==='Space'&&!page){e.preventDefault();if(!e.repeat)activate()}
})
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();save();lastTick=now()}else loop()})
pickRegion(regionOf(s.port));selected=s.port;offline(now()-s.last);if(s.total)autoCollect();save()
refresh()
setInterval(()=>{if(!document.hidden)loop()},40)
setInterval(()=>{if(!document.hidden)save()},4000)
