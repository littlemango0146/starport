const $=id=>document.getElementById(id);
const paths={
gear:'M10 2h4l.6 2.8 2 .9 2.5-1.5 2.8 3-1.6 2.4.8 1.9 2 .5v3.4l-2.6.7-.9 1.8 1.1 2.1-2.9 2.4-2.2-1.5-2 .7-.6 2.4H9.4l-.6-2.7-2-.9-2.4 1.2-2.6-3 1.6-2.2-.7-2L1 14v-4l2.5-.6.8-2L3 5.2l3-2.4 2.3 1.5 1.4-.5ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
flag:'M5 22V4q4-3 8-1t8 0v11q-4 2-8 0t-8 1',
bolt:'M14 2 4 14h7l-1 8 10-13h-7z',
rocket:'M7 13Q11 3 21 3q0 10-10 14zM7 13l-4-1 4-5 5 1m-1 9 1 4 5-4-1-5M7 17l-4 4M17 9a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 1 1 3.4 0',
factory:'M2 21V9l6 4V9l6 4V9l3 2V3h4l1 18z M6 17h1m4 0h1m4 0h1',
pad:'M2 21h20M9 16V8l3-5 3 5v8zM9 12l-4 3v3l4-2m6-4 4 3v3l-4-2M12 18v2M11 9h2',
cargo:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10M7 4l10 5v4',
recycle:'M20 9a8.5 8.5 0 0 0-14-3L3 9m0-6v6h6M4 15a8.5 8.5 0 0 0 14 3l3-3m0 6v-6h-6',
home:'M2 11 12 3l10 8M5 10v11h5v-7h4v7h5V10',
map:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M6 11Q0 15 2 17q2 3 11-2T22 7q0-1-4 0M19 1v3m-1.5-1.5h3',
missions:'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 12l3 3 5-5',
lab:'M8 3h8m-6 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8M12 17h.2',
warp:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z M19 2v4m-2-2h4M3 18v4m-2-2h4',
x:'M5 5l14 14M19 5 5 19',next:'M3 12h17m-6-6 6 6-6 6',repeat:'M4 12a8 8 0 0 1 14-5l2 3m0-6v6h-6M20 13a8 8 0 0 1-14 5l-2-3m0 6v-6h6'
}
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(k=='bolt'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const sprites={
logo:['.........ccww','.......ccwwwc','......cwwwwcc','.....wwbbwc.c','..oowwbdcbwc.','.oowwwwbbwcc.','oobbwwwwwcc..','..dbbwccco...','..odbbcco....','.oy.od.oo....','oyy...oo.....','yo...........'],
cash:['..............','..ggggggggggg.','.gllllllllllgd','gggggggggggggd','gldddddddddlgd','gdgggllggggdgd','gdgglddlgggdgd','gdgdlldldggdgd','gdgglddlgggdgd','gdgggllggggdgd','gldddddddddlgd','gggggggggggggd','.dddddddddddd.'],
gem:['..............','...pppppppp...','..pwwwwhhhhp..','.pwhhhwhhpppv.','pwhhhwwhhppppv','wwwwwwwppppppv','.vhwhhpppvppv.','..vhwppppvpv..','...vwhppvpv...','....vwhvpv....','.....vhvv.....','......vv......'],
chest:['..............','..yyyyyyyyyy..','.ywoooooooowy.','ywyooooooooowy','yoyrrrrrrrryoy','yoyyyyyyyyyyoy','yyybbyyyybbyyy','bbbbbwyoybbbbb','yoybbwyoybbyoy','yoyrryyyyrryoy','yoyoooooooojoy','yoyrrrrrrrryoy','yyyyyyyyyyyyyy','oooooooooooooo'],
cup:['....wwwwww....','..yyyyyyyyyy..','yywywwyyyyoyyy','y.oywwyyyyoo.y','y.oywyyyyooy.y','.yoyyyyyyooyy.','..ooyyyyooy...','....oyyyoo....','.....oyyo.....','......yy......','.....oyyo.....','....yyyyyy....','...obbbbbbo...','..yyyyyyyyyy..'],
mission:['....yyyyyy....','..aaywwwwyaa..','.awwoooooowwa.','.awwwwwwwwwwa.','.awwbbbbbbw wa.','.awwwwwwwwwwa.','.awwbbbbwwwwa.','.awwwwwwwwwwa.','.awwwwwwwwggw.','.awwwwwggggwa.','.awwwwwgggwaa.','.awwwwwwgwaa..','.aaaaaaaaaa...'],
drone:['ccccc....ccccc','..a........a..','.bbbaaaaaabbb.','.a.awwwwwwa.a.','...obccccbo...','...aooooooa...','...bbbbbbbb...','....yyyyyy....','...yoyyyroy...','...yoyyyroy...','...ooooooyo...'],
factory:['...ww.........','..abb..ww.....','..arr..ab.....','..awo..ar.....','..awo..aw...ca','..abb..ab..cca','.wwwwwwwwwwwwa','.aoooccccaaaab','.abbbbbbbbbbba','.abooooyyoobba','.abyyyywyyoabc','.aboooooooobba','aawwwwwwwwwwaa','bbbbbbbbbbbbbb'],
belt:['..............','......yyyyyyy.','......ywyooyo.','......yyyooyo.','..cc..yoooooo.','.c.cc.yoooooo.','cc..ccooooooo.','..............','.aaaaaaaaaaaa.','awwwwwwwwwwwwa','abccbbccbbccba','acbbcabbcabbca','abccbbccbbccba','.aaaaaaaaaaaa.'],
arm:['....wwwwwwa...','...wyyyyyywa..','..wyyooowyoa..','.wyyo...aaya..','.aao....bbyy..','wccw....aaaao.','wbcw....a..ba.','.aao...aw..bwa','..yyo..b....b.','..oyyo........','...oyyo.......','..aaaaaaa.....','.wcccccccw....','abbbbbbbbba...'],
chip:['...g.g.g.g.g..','...g.g.g.g.g..','..llllllllll..','gglddddddddlgg','..ldggggggdl..','ggldgllllgdlgg','..ldglwwlgdl..','ggldglwwlgdlgg','..ldgllllgdl..','ggldggggggdlgg','..lddddddddl..','..llllllllll..','...g.g.g.g.g..','...g.g.g.g.g..'],
engine:['....aaaaaa....','...wccccccw...','...obbrrbbo...','..aooooooooa..','..wwwwwwwwwa..','...abbbbbba...','..aaaccccaaa..','.wabbccccbbaw.','.wwwwwwwwwwaa.','...oyywwyyo...','...roywwyor...','....oywwyo....','.....oyyo.....','......yy......'],
tank:['.....aaaa.....','....ayyyyw....','...awwwwawa...','...awwwwwaa...','...oooooooo...','...oyyywyoa...','...oyywwyoa...','...oyywyyoa...','...oyyyyyoa...','...oooooooo...','...awwwwwaa...','...awwwwwaa...','....bbbbbb....'],
crate:['......yy......','....yywwyy....','..yyoyyyyoyy..','yyoooowwooowyy','ryyyoooooyyooo','ryoyyoyyyoooro','ryooyyyooyyoro','ryoooyoooyyoro','ryoooyooooooro','ryoooyooooooro','.roooyooooorr.','...rroyooor...','.....ryrr.....'],
sat:['.w........cc..','.aw......cwc..','.aaw....cwc...','..aaw..cwc....','..aawwccw.....','...aawwww.....','....aaaaww....','.....bbbaww...','.....ab..aaw..','....abb...aa..','...aabbb......','..awwwwwaa....','.abbbbbbbba...']}
const palette={w:'#f1fbff',a:'#92b0d5',b:'#2a456f',c:'#4cdfff',d:'#097b68',g:'#2cdd91',l:'#a0ffd2',h:'#e6befd',p:'#b474ff',v:'#7241e1',o:'#fb8529',y:'#ffda4c',r:'#a13e30',j:'#943533'}
function art(k){let s='<svg class="art" viewBox="0 0 14 14" shape-rendering="crispEdges">';sprites[k].forEach((row,y)=>[...row].forEach((p,x)=>{if(palette[p])s+='<path fill="'+palette[p]+'" d="M'+x+' '+y+'h1v1h-1z"/>'}));return s+'</svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
document.querySelectorAll('[data-art]').forEach(el=>el.innerHTML=art(el.dataset.art))
