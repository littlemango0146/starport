const stage=$('world'),ctx=stage.getContext('2d'),sky=new Image(),cache=document.createElement('canvas'),bc=cache.getContext('2d')
let w,h,scale,floor,launchAt=-10000,lastFrame=-1,burst=[],trail=[],lastHue=-1,flare=0
sky.onload=()=>{lastHue=-1}
sky.src='harbor.png'
function resize(){
 const box=stage.getBoundingClientRect(),dpi=Math.min(2,window.devicePixelRatio||1)
 w=cache.width=stage.width=Math.round(box.width*dpi);h=cache.height=stage.height=Math.round(box.height*dpi)
 floor=Math.round(h*.75);scale=Math.min(h/(w/h<1.68?221:199),w/224)
 lastHue=-1
}
function scenery(hue){
 if(s.port){lastHue=hue;exoplanet(bc,w,h,s.port);return}
 if(!sky.complete||!sky.naturalWidth)return
 lastHue=hue
 bc.filter=hue?'hue-rotate('+hue+'deg)':'none'
 let ratio=w/h
 function blit(x,y,sw,sh,X,Y,W,H){bc.drawImage(sky,x,y,sw,sh,Math.floor(X),Math.floor(Y),Math.ceil(W)+1,Math.ceil(H)+1)}
 if(ratio>=1.68){
 let mid=w*.285,rad=Math.min(h*.21,w*.104)
 blit(0,0,240,887,0,0,mid-rad,h)
 blit(240,0,365,887,mid-rad,0,rad*2,h)
 blit(605,0,1169,887,mid+rad,0,w-mid-rad,h)
 }else{
 // Layer the harbour behind the launch deck, keeping the moon round on portrait displays.
 let join=h*.44
 blit(640,0,555,369,0,0,w,join)
 blit(0,370,1774,517,0,join,w,h-join)
 blit(56,0,236,887,0,0,w*.155,h)
 blit(1380,0,318,887,w*.792,0,w*.208,h)
 const mx=w*.216,my=h*.31,r=Math.min(w*.078,h*.086)
 bc.save();bc.beginPath();bc.arc(mx,my,r,0,7);bc.clip()
 blit(310,154,223,225,mx-r,my-r,r*2,r*2)
 bc.restore()
 }
 bc.filter='none'
}
function box(x,y,l,d,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(l)+(d==1?.12:0),Math.round(d)+(d==1?.23:0))}
function line(x,y,X,Y,c){let n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c)}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
const navy='#070e27',steel='#4d689c',light='#92b4e1',white='#e6f5ff',black='#142749',cyan='#49edff',gold='#ffbc49',orange='#f36b20',red='#ad3023'
function bridge(t){
 box(-800,1,1600,4,navy);box(-800,0,1600,1,steel)
 for(let i=-800;i<800;i+=24){
 box(i,3,3,12,black);box(i,3,1,11,steel);box(i,10,24,1,black)
 line(i+1,4,i+11,10,steel);line(i+11,10,i+23,4,steel)
 box(i,1,7,1,light);box(i+9,2,3,1,gold);glow(i+10,2,5,'#ff880055')
 }
 for(let i=-76;i<77;i+=19){box(i,-5,1,5,steel);box(i,-6,19,1,light);box(i,-7,1,2,gold)}
 box(-77,-1,154,12,navy);box(-65,10,130,6,navy);box(-51,15,102,3,black)
 for(let i=-74;i<75;i+=12){box(i,1,9,7,black);box(i,1,9,1,steel);box(i+1,2,7,1,light);box(i+1,5,6,1,cyan);box(i+2,6,4,1,'#008ab1');glow(i+3,5,6,'#00d4ff33')}
 box(-70,-3,140,2,steel);box(-56,-5,108,2,light);box(-31,-6,62,2,navy)
 for(let i=-30;i<30;i+=5){line(i,-5,i+2,-3,gold);line(i+1,-5,i+3,-3,orange)}
 for(let i=-60;i<=60;i+=120){box(i,-10,2,8,black);glow(i,-10,8,'#ff3600bd');box(i,-10,2,2,'#ff775c');box(i,-11,1,1,white)}
}
function tower(t,k){
 ctx.save();ctx.translate(-40,-5)
 box(-5,-91,13,91,'#0a1837')
 for(let y=-90;y<0;y+=10){
 line(-4,y,6,y+10,steel);line(6,y,-4,y+10,light);box(-6,y,14,2,black)
 box(-7,y,15,1,light);box(-7,y+1,3,1,orange);box(5,y+1,3,1,gold)
 }
 for(let x of [-7,6]){box(x,-94,3,94,black);box(x,-94,1,94,steel);box(x+1,-94,1,94,orange)}
 box(-3,-109,1,18,light);box(1,-100,1,10,steel)
 glow(-3,-110,7,Math.sin(t*.006)>.2?'#ff4834':'#ff220066');box(-4,-111,3,2,'#ff3634');box(-3,-111,1,1,white)
 for(let y of [-95,-69,-32]){
 const reach=(y==-95?31:25)-Math.round(k*12)
 box(-9,y,reach+9,5,navy);box(-9,y,reach+9,1,light);box(-9,y+1,reach+9,1,steel)
 box(-9,y+4,reach+9,1,orange);box(-9,y+5,20,1,red)
 for(let x=10;x<reach;x+=5)box(x,y+2,2,1,gold)
 line(8,y+11,reach-3,y+5,steel);line(8,y+12,reach-3,y+6,black)
 box(-10,y-2,15,10,black);box(-10,y-2,15,1,light);box(-9,y,12,3,steel);box(-9,y+1,11,1,cyan);box(-8,y+5,8,1,gold)
 }
 box(-11,-15,23,15,black);box(-11,-15,23,1,light);box(-11,-13,22,1,steel)
 for(let i=-9;i<10;i+=3)box(i,-11,2,4,orange)
 ctx.restore()
}
function rocket(t,k,tier){
 let ac=[orange,'#19c5fa','#ab6afe','#20eda4','#ff495f','#ffb920'][tier%6]
 const barrel=(x,y,r,len,c)=>{
 if(len>1)box(x-r-1,y,2*r+2,len,navy);else{box(x-r-1,y,1,1,navy);box(x+r,y,1,1,navy)}
 box(x-r,y,2*r,len,c);box(x+Math.floor(r*.25),y,Math.ceil(r*.75),len,c==white?'#b2ceed':'#0002');box(x+r-2,y,2,len,c==white?'#6483b4':'#0004')
 box(x-r+1,y,1,len,'#fff9');box(x-r,y,1,len,'#86b6e277')
 }
 const band=(x,y,r,c)=>{box(x-r,y,r*2,2,c);box(x-r+1,y,1,2,'#ffffff66');box(x+r-2,y,2,2,'#030c2944')}
 function nose(x,y,r,len,col){
 for(let j=0;j<len;j++){
 let width=Math.max(1,Math.round(r*Math.sin((j+1)/len*1.57)))
 barrel(x,y+j,width,1,j<len*.31?col:white)
 }}
 function nozzle(x,y,r){
 for(let j=0;j<=5;j++){let b=r-2+Math.floor(j/2);box(x-b,y+j,b*2,1,black);box(x-b+1,y+j,2,1,steel);box(x+b-2,y+j,1,1,light)}
 band(x,y+5,r,steel);box(x-r+1,y+6,r*2-2,1,k?white:orange)
 if(k){let len=(r==7?58:32)*(1+.18*Math.sin(t*.1))
 for(let j=0;j<len;j++){let d=Math.ceil((r+1)*(1-j/len)*(.8+.3*Math.random()));box(x-d,y+7+j,2*d,1,orange);if(d>1)box(x-d+1,y+7+j,2*d-2,1,gold);if(d>3)box(x-d+3,y+7+j,2*d-6,1,'#fffedd')}
 glow(x,y+14,22,'#ffa528cc')}
 }
 for(let sign of [-1,1]){
 let x=sign*14
 for(let j=0;j<23;j++){let v=Math.floor(j*.43);box(sign>0?17:-17-v,-34+j,v,1,j<14?white:ac)}
 nose(x,-74,5,15,ac);barrel(x,-59,5,42,white)
 band(x,-59,5,black);band(x,-54,5,ac);band(x,-26,5,steel);barrel(x,-22,5,6,ac);band(x,-18,5,black)
 box(x+1,-50,1,21,steel);box(x-3,-48,1,13,'#ffffff')
 nozzle(x,-14,5)
 }
 nose(0,-131,10,30,ac)
 barrel(0,-101,10,19,white)
 band(0,-102,10,steel)
 box(-7,-99,14,6,black);box(-6,-98,5,3,'#128fcd');box(1,-98,5,3,'#0c6499');box(-6,-98,4,1,cyan);box(1,-98,4,1,cyan)
 barrel(0,-86,10,6,ac);band(0,-80,10,navy)
 barrel(0,-78,9,55,white)
 for(let j of [-75,-44,-39,-29])band(0,j,9,j==-44?black:'#839fc4')
 box(-8,-71,2,26,'#fff');box(6,-72,1,26,steel)
 for(let i=0;i<6;i++){box(-i,-67+i*2,i*2+1,2,ac);if(i>2)box(-i+3,-67+i*2,i*2-5,2,white)}
 box(-1,-53,3,5,black);barrel(0,-24,9,6,ac);barrel(0,-18,9,4,black);band(0,-16,8,steel)
 nozzle(0,-14,7)
}
function particles(n,fire=false){
 for(let i=0;i<n;i++)burst.push({x:(Math.random()-.5)*25,y:-7,dx:(Math.random()-.5)*(fire?3:1.1),dy:-Math.random()*(fire?2:.3),life:1,size:Math.random()*(fire?8:4)+2,fire})
}
function paint(t){
 requestAnimationFrame(paint)
 if(typeof s==="undefined")return
 if(t-lastFrame<24||!s)return
 let dt=Math.min(3,(t-lastFrame)/16.67);lastFrame=t
 let hue=s.port?500+s.port:[0,23,-33,58,110,-70,148,-140][Math.floor(s.m/3)%8]
 if(hue!==lastHue)scenery(hue)
 ctx.imageSmoothingEnabled=false;ctx.drawImage(cache,0,0)
 for(let i=1;i<72;i++){
 let x=w*(i*73%103)/103,y=h*(i*15%71)/129
 ctx.globalAlpha=.52+.46*Math.sin(i+t*.002)
 box(x,y,scale*.85,scale*.85,white)
 }
 for(let i=0;i<48;i++){ctx.globalAlpha=.1+.1*Math.sin(i+t*.004);box((i*131%53)/53*w+Math.sin(t*.002+i)*scale*3,(.78+(i*7%17)/80)*h,scale*(i%8+2),scale,i%3?cyan:gold)}
 ctx.globalAlpha=1
 let a=(t-launchAt)/1000,fly=a>=0&&a<.91,k=fly?Math.min(a*5,1):0
 ctx.save();ctx.translate(w*.5,floor);ctx.scale(scale,scale)
 if(s.motion&&a<.36)ctx.translate(Math.random()*2-1,Math.random()*2-1)
 bridge(t);tower(t,k)
 if(!fly&&Math.random()<.42)particles(1)
 if(fly&&a<.6)particles(5,true)
 ctx.save()
 if(fly)ctx.translate(0,-460*a*a)
 else if(a<1.15)ctx.globalAlpha=(a-.91)/.24
 rocket(t,k,Math.floor(s.m/3)+s.warps)
 ctx.restore()
 if(fly&&a<.5)glow(0,-10,58,'#ffac42e0')
 burst=burst.filter(p=>p.life>0)
 for(let p of burst){
 p.x+=p.dx*dt;p.y+=p.dy*dt;p.life-=dt*(p.fire?.022:.014);p.dy*=.96
 let r=p.size*(1.4-p.life)
 ctx.globalAlpha=Math.max(0,p.life)*(p.fire?.76:.45)
 let c=p.fire&&p.life>.73?'#fff1ba':'#cce4ff'
 box(p.x-r,p.y-r*.65,r*2,r*1.3,c);box(p.x-r*.65,p.y-r,r*1.3,r*2,c)}
 ctx.restore()
}
new ResizeObserver(resize).observe(stage)
resize()
requestAnimationFrame(paint)
