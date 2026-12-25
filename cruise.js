'use strict'
// All previews and production use the same permanent factors.
function power(core=s.warp,era=s.era){
 const early=Math.min(5,era),late=era-early
 return [(1+core)*10**early*2**late,(1+.25*core)*3**early*1.25**late,
 (1+.1*core)*2**early*1.43**Math.min(30,late)*1.12**Math.max(0,late-30)]
}
const plans=['手動配點','均衡發展','遠航優先','經貿優先']
const orders=[[0],[1,0,2,0,1],[1,1,0,1,2],[0,0,2,0,1]]
const names=['收益','射程','星塵']
const defaultRun=()=>({...newVoyage(),version:4,plan:1,started:false,elapsed:0,eraFlights:0,charge:100,bank:{jobs:0,cash:0,gems:0,awards:0,boxes:0,contracts:0},log:[],before:0,autoExpand:false,legacy:false})
function loadRun(){
 try{
 const raw=localStorage.getItem(key),d=JSON.parse(raw)
 if(!d)return
 if(!d.version){
 try{if(!localStorage.getItem(key+'-v2'))localStorage.setItem(key+'-v2',raw)}catch{}
 d.before=d.totalCash||0;d.started=d.auto;d.charge=100;d.eraFlights=d.flights||0;d.legacy=d.m>=8||d.eraWarps>0
 if(!d.rank){d.dust=Math.min(150,2*(d.total||0));d.eraWarps=d.warps||0}
 }
 s={...s,...d,version:4}
 recoverVoyage(d,raw)
 }catch{persistent=false}
}
function autoCollect(){
 const b=s.bank
 let cash=0,gems=0
 for(let n=0;n<100;n++){
 const q=quest();if(!q.ready)break
 cash+=q.cash;gems+=2;s.q++;b.jobs++
 }
 achievements.forEach(([,f,need],i)=>{if(!s.awarded.includes(i)&&f()>=need){gems+=5+i*2;s.awarded.push(i);b.awards++}})
 if(orderDone()){cash+=s.order.cash;gems+=s.order.gems;s.order=null;b.contracts++}
 if(s.gift<=now()&&s.total){cash+=base()*5;gems+=5;s.gift=now()+180000;b.boxes++}
 earn(cash);s.gem+=gems;b.cash+=cash;b.gems+=gems
}
function deployPerks(){
 const route=orders[s.plan]
 while(s.plan&&s.picks>0){
 const index=(s.m-s.picks)%route.length
 s.perks[route[index]]++;s.picks--
 }
}
function upgradeFleet(){
 if(!s.plan)return 0
 const reserve=.25*s.cash
 let count=0
 while(count<400){
 let best=-1,score=Infinity
 for(let i=0;i<16;i++){
 if(l(i)>=(upgrades[i][5]||260))continue
 const cost=price(i)
 if(cost>s.cash-reserve)continue
 let weight=1
 if(s.plan===2&&[4,5,7].includes(i))weight=7
 if(s.plan===3&&[3,8,9,10,11,12].includes(i))weight=7
 if(i===2||i===15)weight=.28
 if(cost/weight<score){best=i;score=cost/weight}
 }
 if(best<0)break
 s.cash-=price(best);s.l[best]++;s.spent++;count++
 }
 return count
}
function expansion(){
 let budget=s.dust,from=focusSector()*12,target=tierNeed(),cost=0,steps=[]
 for(let j=from;j<from+12;j++){
 for(let n=s.rank[j];n<target;n++){
 let required=costOf(j,n)
 if(required>budget)return {steps,cost}
 steps.push(j);budget-=required;cost+=required
 }}
 return {steps,cost}
}
function expand(){
 let {steps,cost}=expansion()
 if(!steps.length)return 0
 s.dust=Math.max(0,s.dust-cost)
 for(const i of steps){if(!s.rank[i])s.gem+=3;s.rank[i]++}
 return steps.length
}
function settleMinute(offlineRun=false){
 autoCollect()
 const picks=s.plan?s.picks:0
 deployPerks()
 const built=s.autoExpand?expand():0,levels=upgradeFleet()
 autoCollect()
 const b={...s.bank,levels,picks,built,offlineRun,stamp:now(),income:s.totalCash-s.before}
 s.log.unshift(b);s.log=s.log.slice(0,6)
 s.before=s.totalCash;s.bank=defaultRun().bank
 if(!offlineRun&&!page&&(levels||built||picks))pop('巡航結算 · '+(levels?'設備 +'+levels:built?'開發 +'+built:'強化 +'+picks),'green',50,30)
 save()
}
function recharge(){return Math.ceil((90-2*l(14))*(branch(2,3)?.75:1)/(1+relic(6)))}
function startBurst(){
 if(s.charge<100||boosted())return
 s.charge-=100;overEnd=now()+30000;s.over++
 if(!page){particles(28,true);msg('超載 30 秒 · 收益 '+factor(burstCash())+'　星塵 ×2')}
}
function runCruise(dt){
 s.charge=Math.min(300,s.charge+100*dt/recharge())
 if(s.charge>=300&&!boosted())startBurst()
 s.elapsed+=dt
 if(s.elapsed>=60){s.elapsed%=60;settleMinute()}
}
function flightTime(){return Math.max(2.8,cycle())}
function efficiency(){return flightTime()/cycle()}
function planPage(){
 let html='<p>每 60 秒按策略升級四個部門，至少保留當時現金的 25%。航程點數同時分配，晶石和源核由你決定用途。</p>'
 html+='<div class="plans">'+plans.map((name,i)=>'<button data-do="choosePlan" data-num="'+i+'" class="'+(s.plan===i?'sel':'')+'"><b>'+name+'</b><small>'+['自行升級與強化','四部門同步成長','先升引擎與燃料','先升貨艙與貿易'][i]+'</small></button>').join('')+'</div>'
 html+=row('自動拓展星球','每輪以星塵開發本世代目標星系，達到大重生要求即停。保留母港。',btn('autoland',s.autoExpand?'已開啟':'已關閉',0,s.autoExpand?'go':''))
 html+=row('自動結算','主線、成就、補給、完成的委託自動入帳。重生永遠由你確認。',btn('log','戰報'))
 html+=row('超載儲備','每 '+recharge()+' 秒充一格，可存三格。滿格時自動用一格。',btn('heat','詳情'))
 return html+btn('close','返回基地',0,'cta go')
}
function logPage(){
 let entry=(b,name)=>row(name+'　<span class="green">+'+money(b.income)+'</span>',
 '主線 '+b.jobs+' · 成就 '+b.awards+' · 補給 '+b.boxes+' · 委託 '+b.contracts+'<br>獎勵已含 '+money(b.cash)+' 和 ◆ '+b.gems+(b.levels!=null?'<br>設備 +'+b.levels+'　強化 +'+b.picks+'　星球開發 +'+b.built:''))
 return '<p>每輪 60 秒。收入為當輪總進帳，未扣升級支出。</p>'+entry({...s.bank,income:s.totalCash-s.before},'本輪')+s.log.map(b=>entry(b,b.offlineRun?'離線結算':new Date(b.stamp).toTimeString().slice(0,8))).join('')+btn('plan','巡航策略',0,'cta')
}
function cruiseHUD(txt){
 const ready=s.charge>=100&&!boosted()
 txt('fuel',boosted()?Math.ceil((overEnd-now())/1000)+'s':Math.floor(s.charge/100)+'/3')
 $('power').style.width=(boosted()?100*(overEnd-now())/30000:s.charge/3)+'%'
 $('heat').style.borderColor=boosted()?'#ffaa22':''
 $('auto').setAttribute('aria-checked',s.auto)
 txt('action',!s.started?'啟動巡航':s.auto?(ready?'啟動超載':boosted()?'超載中':'巡航中'):s.ready>=1?'點火發射':'加速製造')
 txt('duration',s.auto?(ready?'×3':''):s.ready<1?((1-s.ready)*flightTime()).toFixed(1)+'s':'')
 $('build').style.width=(100-s.ready*100)+'%'
 $('launch').classList.toggle('flying',s.auto&&!ready)
 txt('combo',combo>1?'連擊 ×'+combo:'')
 txt('giftlabel',s.gift>now()?'已入帳':'補給')
 txt('questName',plans[s.plan]);txt('questCount',s.auto?(s.log.length?'設備 +'+s.log[0].levels+' 級':'每分鐘結算'):'巡航暫停')
 $('pass').style.width=s.elapsed/60*100+'%'
 txt('reward','巡航策略')
 voyageHUD(txt);cosmicHUD()
 if($('frontier')){
 const b=expansion()
 txt('frontier',b.steps.length?'批量開發 '+b.steps.length+' 級 · ✦ '+fmt(b.cost):countPlanets(focusSector()*12,12,tierNeed())===12?'本世代開發完成':'累積星塵中')
 }
}

// Rebirth strength is calculated for identical equipment and excludes temporary buffs.
function smallReady(){return s.m>=8&&(s.legacy||s.flights>=40)}
function cores(m=s.m){
 return Math.ceil((1+Math.floor(Math.max(0,m-8)/2))*warpMultiplier())
}
function warpGain(){return smallReady()?cores():0}
function reentryAllowed(){return s.era<150&&countPlanets(focusSector()*12,12,tierNeed())===12&&s.eraWarps>0&&(s.legacy||progressOfEra()>=180)}
function factor(n){return '×'+(n<1000?+n.toFixed(3):fmt(n))}
function starter(p){
 const openingReach=1.13**tech(1)*planetRange()
 return [Math.floor(240*openingReach**.31*1.18**tech(0)*p[0]*planetCash()*effNew()),
 Math.floor(52*openingReach*p[1]),dustBase()*p[2]]
}
function effNew(){let t=Math.max(1.12,6.53*.96**tech(2)*.92**s.laws[3]);return Math.max(2.8,t)/t}
function nextPower(deep){return deep?power(s.warp,s.era+1):power(s.warp+cores(),s.era)}
function factors(deep){
 const a=power(),b=nextPower(deep)
 return '<div class="factors">'+names.map((name,i)=>'<div><small>'+name+'</small><strong>'+factor(b[i]/a[i])+'</strong><span>'+factor(a[i])+' → '+factor(b[i])+'</span></div>').join('')+'</div>'
}
function gate(title,progress,total){
 return '<div class="gate"><span>'+title+'</span><div><i style="width:'+Math.min(100,progress/total*100)+'%"></i></div><b>'+(progress>=total?'✓':fmt(progress)+'/'+fmt(total))+'</b></div>'
}
function tierCard(deep,confirming=false){
 const ready=deep?reentryAllowed():smallReady(),g=focusSector(),target=galaxies[g][0],rank=tierNeed()
 if(deep&&s.era>=150)return '<p>已完成 150 代星系重生。</p>'
 let label=deep?'大重生':'小重生',head=deep?'星系重生':'星港躍遷'
 let benefit=deep?'源核 +'+reentryReward():'星核 +'+cores()
 let desc=deep?(s.era<4?'解鎖'+galaxies[s.era+1][0]:'前往'+galaxies[(s.era+1)%5][0])+' · 永久保留所有星核':'每多飛越兩站，基礎獎勵再加 1 星核'
 let next=8+2*(Math.floor(Math.max(0,s.m-8)/2)+1)
 let checklist=deep?gate(target+' Lv.'+rank,countPlanets(g*12,12,rank),12)+gate('本代小重生',s.eraWarps,1)+(s.legacy?'':gate('航程點',progressOfEra(),180)):gate('同步軌道 km',s.alt,35786)+(s.legacy?'':gate('本輪發射',s.flights,40))
 let out='<section class="tier '+(deep?'big':'little')+'"><div class="tiername">'+art(deep?'logo':'gem')+'<div><b>'+label+' · '+head+'</b><small>'+(deep?'第 '+(s.era+1)+' 代':'第 '+(s.warps+1)+' 次')+'</small></div><em>'+benefit+'</em></div>'+factors(deep)
 if(confirming){
 const start=starter(nextPower(deep)),sl=deep?1:sling()
 start[1]*=sl
 if(sl===3)start[0]*=3
 if(sl===18)start[2]*=6
 out+='<p>重建後首發（巡航，含彈弓效果，未計暴擊）</p><div class="firstflight"><b>'+money(start[0])+'</b><b>'+fmt(start[1])+' km</b><b>✦ '+(start[2]<100?+start[2].toFixed(2):fmt(start[2]))+'</b></div><p>本次清除現金、設備、本輪航程強化、主線及委託，起始資金 $1,250。星球、科研、晶石、星塵、勳章、天賦、暗物質、遺物和兩種核心都保留。'+(deep?'天賦點 +1，重置航程點及星系進度，下代須重新小重生。':'保留本代航程點、星系進度，其後每次發射 +3 點。')+'</p>'+btn(deep?'reborn':'reset','確認'+label+' · '+benefit,0,'cta go')+btn('warp','再想一下',0,'cta')
 }else{
 out+='<div class="gates">'+checklist+'</div><small class="note">'+desc+'</small>'
 if(deep)out+='<small class="note">大重生 +1 天賦點 · '+(s.eraWarps?'每次發射 +3 點':'每發 +1 點，小重生後每發 +3 點')+'</small>'
 else out+='<small class="note">'+(s.eraWarps?'本代已加速 · 每發 +3 點，不再疊加':'本代首次小重生，航程點由每發 1 點變 3 點')+'</small>'
 if(!deep&&s.m>=8)out+='<small class="note">再到'+goal(next-1)[0]+'可獲 '+cores(next)+' 星核</small>'
 out+=ready?btn(deep?'deep':'confirm','預覽'+label,0,'cta go'):btn(deep?'gselect':'map',deep?'查看目標星系':'查看航程',g,'cta')
 }
 return out+'</section>'
}
function prestige(k){
 if(k==='deep'||k==='confirm')return tierCard(k==='deep',true)
 return '<div class="vActions">'+btn('talents','天賦 · 可用 '+spare()+' 點',0,'cta')+btn('relics','傳說遺物 '+s.vault.filter(Boolean).length+'/10',0,'cta')+'</div><div class="inventory"><span>星核 '+fmt(s.warp)+'</span><span>源核 '+s.echo+'</span>'+btn('laws','永久法則',0,'localbtn')+'</div><p class="explain">大字是這次提升的倍數，小字是重生系統的累計倍率。未解鎖時顯示達標預估，設備加成會重置。</p>'+tierCard(false)+tierCard(true)+'<details><summary>倍率怎樣計算？</summary><p>每顆星核為小重生基礎倍率加上收益 1、射程 0.25、星塵 0.1。星核獎勵依航程、勳章、天賦和遺物計算，當前獎勵倍率 '+factor(warpMultiplier())+'，向上取整。</p><p>前 5 次大重生每次獨立乘上 10、3、2。第 6 次起收益 ×2、射程 ×1.25，星塵至第 35 次 ×1.43，之後 ×1.12。每三枚當地裂隙勳章多獲一枚源核。</p></details>'
}
function activate(){
 if(!s.started){s.started=true;s.auto=true;if(s.ready>=1)fire(false);msg('巡航啟動 · 自動發射與領獎，每分鐘結算');save();return}
 if(s.auto){
 if(s.charge>=100&&!boosted()){startBurst();save()}
 else msg(boosted()?'超載運作中 · 不用連按':'正在自動巡航 · 超載會自行充能')
 }else tap()
}
function cruiseAction(a,n){
 switch(a){
 case 'choosePlan':s.plan=n;openPage('plan');break
 case 'autoland':s.autoExpand=!s.autoExpand;openPage('plan');break
 case 'frontier':{
 const bought=expand()
 if(bought){sound();pickRegion(regionOf(firstFrontier()));openPage('atlas',true);msg('完成 '+bought+' 級開發 · 母港不變')}
 else msg('未有可批量開發的星球')
 break}
 default:voyageAction(a,n)
 }
}
