// Each galaxy has three playable regions. Their names and routes belong to the game.
const galaxies=[
 ['銀河系','#5ee8ff','星塵產量 ×1.25'],
 ['仙女座星系','#c99bff','發射收入 ×3'],
 ['三角座星系','#6effbf','飛行距離 ×2.5'],
 ['渦狀星系','#ffb758','暴擊率 +15 個百分點'],
 ['草帽星系','#ff859f','星塵產量 ×2.2']]
const regions=[
 ['曙光星團','地球 赤砂星 雲鯨星 光環星'],
 ['白帆星團','冰鏡星 流火星 珊瑚星 極晝星'],
 ['星河星團','天青星 焦岩星 紫晶星 夜雨星'],
 ['琉璃星團','鈷海星 翠羽星 煙霞星 雪原星'],
 ['蒼藍星團','無風星 水晶星 虹橋星 白浪星'],
 ['龍骨星團','螺旋星 沸海星 龍鱗星 星燼星'],
 ['微光星團','曠野星 晨曦星 迷霧星 蒼穹星'],
 ['森羅星團','苔原星 巨木星 浮島星 翡翠星'],
 ['萬象星團','金沙星 落日星 幻海星 望舒星'],
 ['熔爐星團','銅礦星 雙焰星 燃燈星 燎原星'],
 ['颶風星團','雷暴星 雲冠星 鳴沙星 風眼星'],
 ['天火星團','鍛鐵星 赤潮星 紅蓮星 日冕星'],
 ['長夜星團','霜花星 幽谷星 雪狐星 晦影星'],
 ['寂海星團','沉舟星 星泉星 黑潮星 銀灣星'],
 ['永恆星團','流光星 時砂星 夢境星 終焉星']]
const worlds=regions.flatMap(r=>r[1].split(' '))
const laws=[['恆星熔爐','收益每級 ×2.5','engine'],['空間摺疊','射程每級 ×1.8','sat'],['星塵共鳴','星塵每級 ×1.4','gem'],['時序加速','每級縮短 8% 製造週期','chip']]
const localPerks=['收益 ×2','射程 ×1.8','星塵 ×1.6','暴擊率 +12 個百分點']
const orbitTypes=['商港','航站','礦場','哨站']
const colorTypes=['#5bfacd','#59c8ff','#ffde77','#c9a3ff']
const orbitSave=()=>({dust:0,rank:[1,...Array(59).fill(0)],port:0,era:0,echo:0,laws:[0,0,0,0],marks:Array(15).fill(0),eraWarps:0,trials:0})
const regionOf=i=>Math.floor(i/4),galOf=i=>Math.floor(i/12),kind=i=>(i+regionOf(i))%4
const countPlanets=(start=0,num=60,min=1)=>s.rank.slice(start,start+num).filter(n=>n>=min).length
const treasures=['星塵產量 ×1.5','發射收益 ×4','射程 ×3','暴擊倍率額外 +5','星核獎勵 ×2']
const setCount=()=>regions.reduce((a,_,i)=>a+(countPlanets(i*4,4)===4),0)
const opened=r=>r>=0&&r<15&&Math.floor(r/3)<=s.era&&(r%3===0||countPlanets(r*4-4,4)>=3)
function regionBlocked(r){return Math.floor(r/3)>s.era?'需要星系重生 '+Math.floor(r/3)+' 次':'先開發「'+regions[r-1]?.[0]+'」的 3 顆星球'}
const mastered=i=>countPlanets(i*12,12)===12
const tierNeed=()=>Math.min(30,1+Math.floor(s.era/5))
const focusSector=()=>s.era%5
const costOf=(i,n=s.rank[i])=>Math.ceil(8*1.59**regionOf(i)*[1,1,1.35,1.7][i%4]*2.35**n)
const dustRate=()=> (1+Math.floor(s.m/4))*1.43**Math.min(35,s.era)*(mastered(0)?1.5:1)*1.4**s.laws[2]*(1+.13*setCount())*(kind(s.port)===2?1.6:1)*([1.25,1,1,1,2.2][galOf(s.port)])
const activeType=n=>kind(s.port)===n
const portLevels=()=>s.rank.reduce((a,v)=>a+v,0)
const planetCash=()=>1.025**Math.min(700,portLevels()-1)*(s.port!==0&&activeType(0)?2:1)*(galOf(s.port)==1?3:1)*2.5**s.laws[0]*(mastered(1)?4:1)
const planetRange=()=>1.16**setCount()*(activeType(1)?1.8:1)*(galOf(s.port)==2?2.5:1)*1.8**s.laws[1]*(mastered(2)?3:1)
const tally=()=>s.marks.reduce((a,b)=>a+b,0)
const warpMultiplier=()=>(1+.05*tally())*(mastered(4)?2:1)
function gainDust(n){s.dust+=n}
function collectFlight(manual,crit){
 const gain=dustRate()*(manual?1.5:1)*(crit?2:1)*(boosted()?2:1)
 gainDust(gain)
 if(s.total===5&&countPlanets()===1&&explorationCue())msg('星塵已足夠！打開宇宙，建立第二座星港')
}
function reentryAllowed(){return s.era<150&&countPlanets(focusSector()*12,12,tierNeed())===12&&s.eraWarps>0}
function reentryReward(){return 3+Math.floor(s.marks.slice(focusSector()*3,focusSector()*3+3).reduce((a,b)=>a+b,0)/3)}
function rebuild(deep){
 let old=s,delta=deep?0:warpGain(),bonus=deep?reentryReward():0
 s=fresh()
 for(const k of ['gem','tech','total','record','drone','awarded','taps','maxCombo','sound','motion','gift','spent','crits','over','totalCash','auto','bot',...Object.keys(orbitSave())])s[k]=old[k]
 s.warp=old.warp+delta;s.warps=old.warps+(deep?0:1);s.eraWarps=deep?0:old.eraWarps+1
 if(deep){s.era++;s.echo+=bonus;currentRegion=focusSector()*3;selected=currentRegion*4}
 combo=overEnd=0;pendingAuto=now()+1800;launchAt=-10000;batch=0;act('tab',0);openPage('close');sound()
 msg(deep?'星系重生成功！獲得 '+bonus+' 枚源核':'躍遷成功！獲得 '+delta+' 枚星核')
 if(deep)openPage('laws')
}
let currentRegion=0,selected=0,lastPort=-1,trial=null
function pickRegion(r){
 currentRegion=r;const start=r*4
 selected=Array.from({length:4},(_,i)=>start+i).find(i=>!s.rank[i])??(regionOf(s.port)===r?s.port:start)
}
function firstFrontier(){
 for(let i=0;i<60;i++)if(!s.rank[i]&&opened(regionOf(i)))return i
 return s.port
}
function explorationCue(){
 const next=firstFrontier()
 return !s.rank[next]&&s.dust>=costOf(next)
}
function cosmicHUD(){
 if(lastPort!==s.port){
 lastPort=s.port;$('baseplanet').innerHTML=spriteTag(s.port);$('baseName').textContent=worlds[s.port]
 }
 const stamp='✦ '+fmt(s.dust)
 for(const name of ['dust','dust2'])if($(name)&&$(name).textContent!==stamp)$(name).textContent=stamp
 $('navatlas').classList.toggle('dot',explorationCue()||s.picks>0)
 $('navwarp').classList.toggle('dot',reentryAllowed()||s.echo>0||s.m>=8&&!s.eraWarps)
 $('path').classList.toggle('dot',s.picks>0)
 if($('settle')){
 const diff=costOf(selected)-s.dust
 $('settle').classList.toggle('go',diff<=0)
 $('settle').textContent=diff>0?'尚差 ✦ '+fmt(Math.ceil(diff)):(s.rank[selected]?'升級':'開發')+' ✦ '+fmt(costOf(selected))
 }
}
function seedRand(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const bodies=new Map(),galaxyArt=new Map()
function planet(i){
 if(bodies.has(i))return bodies.get(i)
 let ball=document.createElement('canvas');ball.width=132;ball.height=108
 let c=ball.getContext('2d'),rng=seedRand(125+i*735),style=i%4
 let hue=[211,14,186,42,200,350,169,273,199,25,270,218][i%12]+Math.floor(i/12)*31
 let ring=i%4===3||i%7===6
 c.translate(66,54)
 const hs=(h,s,l)=>'hsl('+h+','+s+'%,'+Math.max(5,Math.min(98,l))+'%)'
 let gr=c.createRadialGradient(0,0,35,0,0,54);gr.addColorStop(0,hs(hue,100,53));gr.addColorStop(1,'transparent');c.fillStyle=gr;c.fillRect(-55,-55,110,110)
 function rings(front){
 c.save();c.rotate(-.34)
 for(let j=0;j<10;j++){c.strokeStyle=hs(hue+12,85,[68,84,52,74,90,64,35,31,50,80][j]);c.lineWidth=j===6?.6:1.25;c.beginPath();c.ellipse(0,0,54+j,11+j*.55,0,front?0:Math.PI,front?Math.PI:Math.PI*2);c.stroke()}
 c.restore()}
 if(ring)rings(false)
 let shift=rng()*38,zones=Array.from({length:88},()=>rng()*7)
 for(let y=-41;y<=41;y++){
 for(let x=-41;x<=41;x++){
 let f=(x*x+y*y)/1681;if(f>1)continue
 let z=Math.sqrt(1-f),cy=y+x*.17+Math.sin(x*.063+shift)*2
 let terrain=Math.sin(x*.19+shift+Math.sin(y*.26))+Math.cos(y*.26+Math.sin(x*.22))+Math.sin(x*.29+y*.16)+Math.sin(y*.65+x*.39)*.52
 let light=Math.round(Math.max(-.65,(-.5*x-.52*y)/41+.5*z)*7)/7
 let l=33+light*34+Math.floor(rng()*4),h=hue,sat=78
 if(style===0){if(terrain>.5){h=hue-56;l+=6;sat=54}if(Math.abs(y)>36||terrain>2.35){l+=34;sat=32}}
 if(style===1){l+=Math.floor(terrain*1.5)*3;if(terrain<-1.6)h-=16;if(terrain>2)l+=12}
 if(style>=2){let a=Math.floor(cy+shift+1.6*Math.sin(x*.11));l+=Math.floor(Math.sin(a*.48)*2+Math.cos(a*.25)*1.6)*4+zones[y+42];if(Math.sin(a*.38)>.5){h+=20;sat=55}}
 if(f>.92)l+=17
 c.fillStyle=hs(h,sat,l);c.fillRect(x,y,1,1)
 }}
 if(ring)rings(true)
 bodies.set(i,ball);return ball
}
function spriteTag(i){return '<img class="sphere" alt="" src="'+planet(i).toDataURL()+'">'}
function galaxySprite(i){
 if(galaxyArt.has(i))return galaxyArt.get(i)
 let a=document.createElement('canvas');a.width=220;a.height=130
 let c=a.getContext('2d'),rng=seedRand(121+i*53);c.translate(110,65);c.rotate([-.31,.14,-.27,.3,-.18][i]);c.scale(1,[.52,.43,.64,.58,.23][i])
 c.globalCompositeOperation='lighter'
 for(let q=0;q<3100;q++){
 let r=101*rng()**.9,t=(q%[4,2,3,2,5][i])*Math.PI*2/[4,2,3,2,5][i]+r*.055+(rng()-.5)*(.55+1.4*rng())
 let x=Math.cos(t)*r,y=Math.sin(t)*r
 c.fillStyle=r<21?'#ffd88a':galaxies[i][1];c.globalAlpha=rng()*.48;c.fillRect(x,y,1+rng()*2,1+rng()*3)
 }
 c.globalAlpha=1;let g=c.createRadialGradient(0,0,1,0,0,41);g.addColorStop(0,'#fff');g.addColorStop(.32,'#ffb552aa');g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(-42,-42,84,84)
 let url=a.toDataURL();galaxyArt.set(i,url);return url
}
function option(action,n,text,active=false){return '<button data-do="'+action+'" data-num="'+n+'" class="'+(active?'chosen':'')+'">'+text+'</button>'}
function atlasUI(){
 let r=currentRegion,g=Math.floor(r/3),i=selected,d=s.rank[i],active=s.port===i,can=opened(r)
 let coords=[[15,36],[36,65],[64,31],[85,61]]
 let paths='<svg class="routes" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M15 36 36 65 64 31 85 61" stroke="'+galaxies[g][1]+'" stroke-dasharray="1 2" stroke-width=".65" fill="none"/><ellipse cx="50" cy="50" rx="39" ry="32" fill="none" stroke="#709af042" stroke-width=".4"/></svg>'
 let nodes=coords.map(([x,y],j)=>{
 let v=r*4+j
 return '<button data-do="planet" data-num="'+v+'" class="orb '+(v===i?'chosen':'')+'" style="left:'+x+'%;top:'+y+'%">'+spriteTag(v)+'<span>'+(s.port===v?'⌂ ':s.rank[v]?'✓ ':'')+worlds[v]+'</span></button>'}).join('')
 let galRow='<button class="galrow" data-do="galaxies"><img alt="" src="'+galaxySprite(g)+'"><div><b>'+galaxies[g][0]+'</b><small>已開發 '+countPlanets(g*12,12)+' / 12 顆</small></div><span>切換星系</span></button>'
 let tabs='<div class="sectors">'+[0,1,2].map(j=>{let k=g*3+j;return option('region',k,regions[k][0]+'<small>'+countPlanets(k*4,4)+' / 4</small>',r===k)}).join('')+'</div>'
 const desc=(i===0?'起始基地':localPerks[kind(i)])+' · '+galaxies[g][2]
 let action=can?'<div class="orbitbuttons">'+(d&&!active?btn('station','設為母港',i,'localbtn'):'')+(d>=30?'<span>已滿級</span>':'<button id="settle" data-do="settle" data-num="'+i+'">開發 ✦ '+fmt(costOf(i))+'</button>')+'</div>':'<div class="blocked">'+regionBlocked(r)+'</div>'
 let detail='<div class="orbitdetail"><div><b>'+worlds[i]+'　<span style="color:'+colorTypes[kind(i)]+'">'+orbitTypes[kind(i)]+'</span></b><span>'+(active?'母港 · ':'')+(d?'Lv.'+d:'未開發')+'</span></div><p>駐紮時 '+desc+'</p>'+action+'</div>'
 return '<div class="orbtop"><span>星球 '+countPlanets()+'/60</span><b id="dust2">✦ '+fmt(s.dust)+'</b>'+btn('orbitHelp','玩法',0,'localbtn')+'</div>'+galRow+tabs+'<div class="orbits" style="--glow:'+galaxies[g][1]+'">'+paths+nodes+'</div>'+detail+
 '<div class="orbfoot">'+btn('trial','裂隙挑戰 '+'★'.repeat(s.marks[r])+'☆'.repeat(3-s.marks[r]),r,'localbtn')+btn('map','航程強化 '+(s.picks?'('+s.picks+')':''),0,'localbtn')+'</div>'+
 '<div class="setnote">'+(countPlanets(r*4,4)===4?'星團已集齊，獲得射程及星塵加成':countPlanets(r*4,4)===3?'再開發 1 顆，射程 ×1.16、星塵加成 +13%':'開發 3 顆可推進航線，集齊 4 顆獲星團加成')+'</div>'
}
function galaxyUI(){
 return '<p>選擇星系查看航線。每完成 12 顆星球，即可永久獲得該星系的收藏加成。</p><div class="galList">'+galaxies.map(([name,c,bonus],i)=>'<button class="galrow '+(i>s.era?'locked':'')+'" data-do="gselect" data-num="'+i+'"><img src="'+galaxySprite(i)+'" alt=""><div><b style="color:'+c+'">'+name+'</b><small>駐紮 · '+bonus+'</small><small class="'+(mastered(i)?'earned':'')+'">'+(mastered(i)?'✓ ':'')+'收藏 · '+treasures[i]+'</small></div><span>'+(i>s.era?'重生 '+i+' 次':countPlanets(i*12,12)+' / 12')+'</span></button>').join('')+'</div>'+btn('warp','查看重生條件',0,'cta go')
}
function warpUI(confirming=false){
 let available=warpGain(),r=focusSector(),has=countPlanets(12*r,12,tierNeed())
 let html='<div class="coretitle">第一層 · 星港躍遷</div>'+row('星核 '+fmt(s.warp)+'　<span class="green">+'+fmt(available)+'</span>','抵達同步軌道後可躍遷。裂隙勳章使獎勵增加 '+5*tally()+'%。星核取整時向上取。','','gem')+row('躍遷後的星核加成','收益 '+mult(1+(s.warp+available)*.65)+'　射程 '+mult(1+(s.warp+available)*.08))
 if(s.era===150&&!confirming)return '<div class="coretitle">全星域通關 · 150 代</div><p>所有星球已達 30 級。你仍可繼續突破航程紀錄、挑戰裂隙或重建星港。</p>'+html+btn('confirm','查看躍遷',0,'cta')+btn('laws','永久法則',0,'cta')
 if(confirming)return html+'<p>將重置現金、設備、本輪航程強化、主線和委託。保留所有星球、星塵、晶石、科研、星核、法則及成就。自動設定沿用，自動升級需再次飛抵中軌。</p>'+btn('reset','確認重建星港',0,'cta go')
 html+=(available?btn('confirm','躍遷 · 獲得 '+fmt(available)+' 星核',0,'cta go'):btn('map','查看航程 · 目標 35,786 km',0,'cta'))
 return html+'<div class="coretitle second">第二層 · 星系重生</div>'+row('第 '+(s.era+1)+' 次重生','開發'+galaxies[r][0]+'的 12 顆星球至 Lv.'+tierNeed()+'，並於本世代躍遷一次。',btn('gselect','星圖',r),'logo')+
 '<div class="goals"><span>星球 '+has+'/12</span><span>躍遷 '+Math.min(1,s.eraWarps)+'/1</span><span>源核 +'+reentryReward()+'</span></div><p>'+(s.era<4?'解鎖'+galaxies[s.era+1][0]+'。':'星系巡迴提高開發等級要求。')+'每個星系的裂隙勳章每集齊 3 枚，該星系重生多獲 1 枚源核。</p>'+
 (reentryAllowed()?btn('deep','準備星系重生',0,'cta go'):'')+btn('laws','永久法則 · '+s.echo+' 枚源核',0,'cta')
}
function orbitScreen(k){
 if(k==='atlas')return atlasUI()
 if(k==='galaxies')return galaxyUI()
 if(k==='orbitHelp')return '<p>長按發射鍵可連發。每次發射獲得星塵，手動 ×1.5、暴擊 ×2、超載 ×2，三者可以疊加。每跨越 4 個航程目標，基礎產量增加 1。開啟自動發射可離線獲得星塵。</p>'+
 row('星塵產量',dustRate().toFixed(2)+' / 自動發射　'+(dustRate()*1.5).toFixed(2)+' / 手動發射','','gem')+
 row('星港開發','每開發或升級一次，全局收益 ×1.025，最多疊加 700 次。每顆星球最高 30 級。當前收益 '+mult(1.025**Math.min(700,portLevels()-1))+'。')+
 row('母港選擇','開發即自動駐紮。隨時切換已開發的母港，只啟用該星球及所屬星系的駐紮效果。')+
 row('星團收集','每集齊 4 顆星球，射程 ×1.16，星塵加成增加 13%。目前已完成 '+setCount()+' 個星團。')+
 row('裂隙勳章','每個星團可挑戰一次又一次。首次提高評級會獲得星塵和晶石，每顆星永久提高 5% 躍遷獎勵。')+
 row('航程與宇宙','航程以公里衡量單次發射。宇宙採用架空星團及航線，消耗星塵開發。')+
 btn('atlas','返回宇宙',0,'cta go')
 if(k==='warp'||k==='confirm')return warpUI(k==='confirm')
 if(k==='deep')return '<p>完成星系重生會重建當前星港。現金、設備、本輪航程強化、主線和委託歸零。星球等級、星塵、科研、晶石、星核、勳章和法則全部保留。</p><p>新世代需重新躍遷一次。星塵基礎倍率提升至 '+mult(1.43**Math.min(35,s.era+1))+'，上限 35 代。'+(s.era<4?'新航線為'+galaxies[s.era+1][0]+'。':'下一輪目標為'+galaxies[(s.era+1)%5][0]+'。')+'</p>'+btn('reborn','確認重生 · +'+reentryReward()+' 枚源核',0,'cta go')
 if(k==='laws')return '<p>星系重生 '+s.era+' 次　持有 <b class="purple">'+s.echo+' 枚源核</b><br>每次提升消耗 1 枚源核，永久保留。</p>'+laws.map(([a,d,p],i)=>row(a+' · Lv.'+s.laws[i],d,s.laws[i]>=[40,40,30,10][i]?'已滿級':btn('law','提升',i,s.echo?'go':''),p)).join('')+btn('warp','返回重生',0,'cta')
 if(k==='trial')return trialUI()
}
function orbitAction(a,n){
 switch(a){
 case 'universe':pickRegion(regionOf(s.port));selected=s.port;openPage('atlas',true);break
 case 'gselect':pickRegion(n*3);openPage('atlas');break
 case 'region':pickRegion(n);openPage('atlas');break
 case 'planet':selected=n;openPage('atlas');break
 case 'station':if(s.rank[n]){s.port=n;sound();openPage('close');msg('母港已移至'+worlds[n])}break
 case 'settle':{
 if(!opened(regionOf(n))||s.rank[n]>=30)break
 const c=costOf(n)
 if(s.dust<c){msg('發射火箭收集星塵，還差 '+fmt(Math.ceil(c-s.dust)));break}
 let first=s.rank[n]===0
 s.dust-=c;s.rank[n]++;if(first){s.port=n;s.gem+=3}
 sound();openPage('atlas');msg(first&&mastered(galOf(n))?'收藏完成！永久獲得'+treasures[galOf(n)]:first?'已駐紮'+worlds[n]+' · 晶石 +3':worlds[n]+' 升至 Lv.'+s.rank[n]);break}
 case 'reborn':if(page==='deep'&&reentryAllowed())rebuild(true);break
 case 'law':if(s.echo>0&&s.laws[n]<[40,40,30,10][n]){s.laws[n]++;s.echo--;sound();openPage('laws')}else msg('完成星系重生可獲得源核');break
 case 'trial':if(!opened(n)||!countPlanets(n*4,4)){msg('先開發這個星團的任一顆星球');break}startTrial(n);break
 case 'pulse':pulse();break
 default:openPage(a)
 }
}
function startTrial(r){
 trial={r,hits:[],target:50,start:performance.now(),finished:false}
 openPage('trial');requestAnimationFrame(movePulse)
}
function cursor(t){return 50+48*Math.sin((t-trial.start)*(.0025+trial.r*.00011+trial.hits.length*.00023)-Math.PI/2)}
function movePulse(t){
 if(!trial||page!=='trial'||trial.finished)return
 $('cursor').style.left=cursor(t)+'%';requestAnimationFrame(movePulse)
}
function pulse(){
 if(!trial||page!=='trial'||trial.finished)return
 let p=trial,d=Math.abs(cursor(performance.now())-p.target)
 let hit=d<=5?2:d<=13?1:0
 p.hits.push(hit);if(hit)sound()
 if(p.hits.length===5){
 p.finished=true
 let score=p.hits.reduce((a,b)=>a+b,0)
 p.stars=score>=8?3:score>=5?2:score>=2?1:0
 p.new=Math.max(0,p.stars-s.marks[p.r]);s.marks[p.r]+=p.new
 p.bonus=p.new*Math.ceil(costOf(p.r*4,0)*.8);gainDust(p.bonus);s.gem+=p.new*3;s.trials++
 }else{p.target=20+Math.random()*60;p.start=performance.now()}
 openPage('trial')
}
function trialUI(){
 let p=trial
 let bar='<div class="hits">'+Array.from({length:5},(_,j)=>'<span class="hit'+p.hits[j]+'">'+(['失準','命中','完美'][p.hits[j]]||'·')+'</span>').join('')+'</div>'
 let body=p.finished?'<div class="result"><strong>'+'★'.repeat(p.stars)+'☆'.repeat(3-p.stars)+'</strong><b>'+p.hits.reduce((a,b)=>a+b,0)+' / 10 分</b></div>':'<div class="range"><div style="left:'+p.target+'%" class="zone"></div><div id="cursor"></div></div>'
 return '<div class="trialspace"><b>'+regions[p.r][0]+' · 最佳 '+'★'.repeat(s.marks[p.r])+'☆'.repeat(3-s.marks[p.r])+'</b>'+body+bar+'</div>'+
 (p.finished?'<p>'+(p.new?'新勳章 +'+p.new+'　星塵 +'+fmt(p.bonus)+'　晶石 +'+p.new*3:'突破最高評級，可再領取首次獎勵。')+'</p>'+btn('trial','再次挑戰',p.r,'cta go'):btn('pulse','鎖定裂隙 · '+(p.hits.length+1)+' / 5',0,'cta go')+'<p>指針進入青色區時按下鎖定得 1 分，金色中心得 2 分。累積 2、5、8 分分別獲一、二、三星。每顆新星永久提高 5% 躍遷獎勵。</p>')+btn('atlas','返回宇宙',0,'cta')
}

// Extra-terrestrial surfaces replace the Earth harbour when the player travels.
function exoplanet(c,w,h,i){
 const rng=seedRand(8848*i),g=galOf(i),baseHue=[214,266,162,25,325][g]+[0,-24,23,46][i%4]
 const tone=(hue,l,a=1)=>'hsla('+hue+',72%,'+l+'%,'+a+')'
 const shade=c.createLinearGradient(0,0,0,h)
 ;[[0,6],[.34,13],[.58,32],[.71,64],[1,12]].forEach(([y,l])=>shade.addColorStop(y,tone(baseHue+35*y,l)))
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 let px=Math.max(1,Math.round(h/250))
 for(let j=0;j<380;j++){c.fillStyle=tone(baseHue+rng()*80,84,rng());c.fillRect(rng()*w,rng()*.65*h,px,px)}
 for(let j=0;j<3;j++){
 c.save();c.translate(w*(.13+.34*j),h*(.34+rng()*.19));c.rotate(-.21);c.scale(1,.16+rng()*.35)
 const cloud=c.createRadialGradient(0,0,.04*w,0,0,.36*w)
 cloud.addColorStop(0,tone(baseHue+50,58,.18));cloud.addColorStop(1,'transparent');c.fillStyle=cloud;c.fillRect(-w,-w,2*w,2*w);c.restore()
 }
 const span=Math.min(h*.46,w*.36)
 c.imageSmoothingEnabled=false;c.drawImage(planet(i),.228*w-span/2,.349*h-span*.41,span,span*.82)
 const moon=span*.28;c.drawImage(planet((i+3)%60),w*.69,h*.35,moon,moon*.82)
 for(let j=0;j<4;j++){
 const top=h*(.6+j*.061);let dy=0
 for(let x=0;x<w;x+=px){
 dy=dy*.95+(rng()-.5)*.027*h
 let y=Math.round((top+dy+.05*h*Math.sin(x/w*12+i+j))/px)*px
 c.fillStyle=tone(baseHue+12,44-j*9);c.fillRect(x,y,px,h-y)
 c.fillStyle=tone(baseHue+29,74-j*12);c.fillRect(x,y,px,px)
 }}
 for(let j=0;j<32;j++){
 let x=Math.round(w*(j%2?rng()*.3:.7+rng()*.3)),size=Math.round(3+12*rng()),top=h*.75-px*(5+36*rng())
 c.fillStyle='#102143';c.fillRect(x,top,size*px,h*.83-top)
 c.fillStyle=tone(baseHue+60,56);c.fillRect(x,top,px,h*.8-top)
 c.fillStyle=galaxies[g][1];for(let y=top+px*2;y<h*.745;y+=px*4)if(rng()>.32)c.fillRect(x+px,y,px*(size-2),px)
 if(j%6===0){c.fillRect(x+2*px,top-px*14,px,px*14);c.fillStyle='#ff9a49';c.fillRect(x+px,top-px*14,px*3,px*2)}
 }
 c.fillStyle=tone(baseHue,8);c.fillRect(0,h*.79,w,h*.22)
 for(let j=0;j<330;j++){c.fillStyle=tone(baseHue+30,40+rng()*40,.12+rng()*.5);c.fillRect(w*rng(),h*(.79+.21*rng()),rng()*w*.04,px)}
}
