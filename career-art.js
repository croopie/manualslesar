(() => {
'use strict';
// The same drawings appear in the tool drawer and the larger reward view.
const ink='#262942',steel='#cad9e8',edge='#849ab5',snow='#f6fcff';
const gold='#ffbf32',amber='#e6871f',lemon='#ffe680',violet='#8063ed',purple='#5741ae';
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const circle=(x,y,r,fill,w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width="${w}"/>`;
const path=(d,fill='none',w=0,color=ink)=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${w}"/>`;
const line=(d,w=2,color=ink)=>path(d,'none',w,color);
const fit=(body,scale,dx=0,dy=0)=>`<g transform="translate(${48+dx} ${48+dy}) scale(${scale}) translate(-48 -48)">${body}</g>`;
const rotate=(a,body,x=48,y=48)=>`<g transform="rotate(${a} ${x} ${y})">${body}</g>`;
const ring=(x,y,r,fill,w=3)=>circle(x,y,r,fill,w)+circle(x,y,r*.45,snow,w*.75);

function vest(){
 const half=path('M34 10 22 15Q25 38 12 43V82L43 86 48 83V36Q37 25 34 10Z',gold,3)
  +path('M14 47 20 43V81L14 80ZM43 34 46.5 38V81L43 83Z',amber)
  +path('M27 14 32 12Q36 25 36 42V51H27Z',snow,1.5)
  +path('M13 51H45V60H13ZM13 68H45V76L13 75Z',snow,1.6)
  +line('M20 52v7m0 10v5',3,steel);
 return path('M32 10Q48 15 64 10L48 55Z',purple,3)+half+`<g transform="translate(96 0) scale(-1 1)">${half}</g>`
  +line('M48 37V83',4)+path('M44 37H52V45L48 48 44 45Z',steel,2)
  +path('M58 33H75V44L66 48 58 44Z',violet,2.4)+line('M59 37H74',2);
}

function lock(){
 const bow='M24 45V30a18 18 0 0 1 36 0V45';
 return line(bow,15)+line(bow,9,edge)+line('M22 39V29A19 19 0 0 1 56 19',3,snow)
  +path('M17 38H64Q71 38 71 45V77Q71 84 64 84H17Q10 84 10 77V45Q10 38 17 38Z',violet,3)
  +path('M13 74Q14 77 19 77H63L64 40H69V78Q69 82 64 82H17Q12 82 12 78Z',purple)
  +line('M16 51V46Q16 44 19 44H40',3,'#bdafff')
  +circle(36,56,7,ink)+path('M34 55H38L41 71H31Z',ink)
  +line('M60 29Q82 20 81 35Q80 42 67 43',3)
  +rotate(-18,path('M57 46 64 38H76L84 46V84H57Z',gold,3)
   +path('M59 76H82V82H59Z',amber)+circle(70,46,3,ink)
   +line('M64 56 77 69M64 69 77 56',3.5),70,60)
  +line('M70 46Q51 29 67 28',3);
}

function ratchet(){
 const tool=path('M40 14H56V93Q48 100 40 93Z',edge,3)
  +line('M45 28V65',4,snow)+path('M37 59 41 55H55L59 59 57 95Q48 100 39 95Z',violet,3)
  +path('M53 65H57L55 94 50 95Z',purple)+line('M39 62H57',4,gold)
  +line('M43 73H52M43 80H52M43 87H52',2)
  +path('M31 15a17 17 0 1 1 34 0Q65 32 55 39H41Q31 32 31 15Z',steel,3)
  +path('M34 22Q48 33 62 22L55 37H41Z',edge)
  +circle(48,15,11,ink)+path('M42 9H54V21H42Z',gold,1.5)
  +circle(48,15,2.1,snow)+line('M45 32H52',3);
 const socket=path('M57 62H86V80C86 90 57 90 57 80Z',edge,3)
  +path('M61 64H77V85H66L61 83Z',steel)+line('M65 69V81',3,snow)
  +line('M58 77Q72 82 85 77',2)
  +`<ellipse cx="71.5" cy="62" rx="14.5" ry="7.5" fill="${snow}" stroke-width="3"/>`
  +path('M67 58H76L81 62 76 66H67L62 62Z',ink);
 return fit(rotate(43,tool)+socket,.95);
}

function ruler(){
 return fit(rotate(-44,path('M0 33H96Q98 33 98 35V61Q98 64 95 64H0Q-2 64-2 61V35Q-2 33 0 33Z',gold,3.2)
  +path('M0 58H96V62H0Z',amber)+path('M0 35H96V39H0Z',lemon)
  +line('M0 59H96',1.7)
  +repeat(18,i=>line(`M${7+i*5} 34v${i%5?6:13}`,i%5?1.5:2.5))
  +circle(86,51,5,violet,2)+circle(86,51,2.6,snow)
  +line('M7 53H28',2.5,snow)),.89);
}

function caliper(){
 return fit(rotate(-29,path('M4 37H89V50H4Z',steel,2.6)+line('M7 40H87',2,snow)
  +line('M73 45H96',2.5)+repeat(13,i=>line(`M${13+6*i} 37v${i%2?5:8}`,1.7))
  +path('M3 49V32L9 19 15 14V37H11V77L3 63Z',steel,2.8)
  +path('M5 53V62L9 70V53Z',edge)
  +path('M35 37V14L43 21 49 37ZM35 51V77L43 68 49 51Z',steel,2.8)
  +path('M42 56 37 70V56Z',edge)
  +path('M47 36V31H55V36',gold,2)
  +path('M32 34H60V55H32Z',violet,2.6)
  +path('M36 38H56V46H36Z',snow,1.6)
  +line('M40 50H43M49 50H52',2,gold)
  +circle(52,57,4,gold,2)),.88,4,-2);
}

function pin(){
 const rod=path('M17 16H43V75C43 85 17 85 17 75Z',edge,3)
  +path('M20 17H35V80Q25 81 20 77Z',steel)+line('M25 22V76',4,snow)
  +line('M18 26Q30 33 42 26M18 65Q30 72 42 65',2.5)
  +`<ellipse cx="30" cy="16" rx="13" ry="6" fill="${snow}" stroke-width="2.8"/>`
  +circle(30,16,3,ink);
 const sleeve=path('M50 46H87V75C87 89 50 89 50 75Z',amber,3)
  +path('M53 48H75V83Q58 85 53 77Z',gold)+line('M58 57V76',3.5,lemon)
  +line('M51 68Q68 81 86 68',2)
  +`<ellipse cx="68.5" cy="46" rx="18.5" ry="10" fill="${lemon}" stroke-width="3"/>
    <ellipse cx="68.5" cy="46" rx="11" ry="5.2" fill="${purple}" stroke-width="2"/>`
  +path('M59 45Q68 37 78 45Q70 43 59 49Z',ink);
 return fit(rotate(-22,rod,30,48)+sleeve,1,2);
}

function bearing(){
 return circle(48,48,40,steel,3.4)+line('M13 44A36 36 0 0 1 56 13',3,snow)
  +line('M84 50A36 36 0 0 1 50 84',3,edge)
  +circle(48,48,32,ink,2.5)
  +circle(48,48,29,amber)+circle(48,48,24,ink)
  +circle(48,48,20,steel,2)+circle(48,48,13,snow,2.5)
  +line('M32 48A16 16 0 0 1 48 32',2,snow)
  +repeat(10,i=>{
    const a=i*Math.PI/5,x=+(48+26*Math.sin(a)).toFixed(2),y=+(48-26*Math.cos(a)).toFixed(2);
    return circle(x,y,6.9,edge,1.8)+circle(x-1.3,y-1.5,5,steel)+circle(x-2.5,y-2.7,2.4,snow);
  });
}

function gear(){
 // Lay out a symmetrical tooth profile around the pitch circle.
 const point=(a,r)=>[(48+r*Math.sin(a*Math.PI/180)).toFixed(2),(46-r*Math.cos(a*Math.PI/180)).toFixed(2)].join(' ');
 const edgePath='M'+repeat(10,i=>[[-12,32],[-6,40],[6,40],[12,32]].map(([a,r])=>point(36*i+a,r)).join(' ')+' ')+'Z';
 return `<g transform="translate(0 5)">${path(edgePath,purple,3)}</g>`+path(edgePath,steel,3)
  +line('M23 43A26 26 0 0 1 59 22',4,snow)
  +circle(48,46,23,edge,2)+circle(48,46,18,gold,2.6)
  +path('M44 36V32H52V36a11 11 0 1 1-8 0Z',snow,2.5);
}

function filter(){
 return fit(rotate(11,path('M20 68H76V75C76 93 20 93 20 75Z',purple,3)
  +path('M23 22H73V69C73 83 23 83 23 69Z',amber,2.8)
  +repeat(11,i=>{
     const x=25+i*4.6,y=68+10*(1-((x-48)/25)**2);
     return line(`M${x} 24V${y-2}`,3.1,i<3?lemon:i>8?'#ef9724':gold);
  })
  +path('M20 21H76V27C76 45 20 45 20 27Z',violet,2.6)
  +`<ellipse cx="48" cy="21" rx="28" ry="12" fill="#b9adff" stroke-width="3"/>
    <ellipse cx="48" cy="21" rx="17" ry="7" fill="${purple}" stroke-width="2"/>`
  +path('M32 21Q47 9 64 21Q48 17 34 25Z',ink)
  +line('M26 31Q30 34 37 35',2.4,'#baaaff')),.98);
}

function oilCan(){
 return path('M57 58 78 18H86L61 72Z',steel,2.8)
  +path('M69 45 82 20H84L69 51Z',edge)
  +path('M72 21 77 14H88V21Z',gold,2.6)
  +path('M24 44H15C1 44 6 71 25 71', 'none',9)
  +line('M24 44H15C1 44 6 71 25 71',3.6,edge)
  +path('M34 41V22H48V41Z',steel,2.6)+path('M32 27V15L58 8 60 14 42 21V27Z',violet,2.6)
  +path('M26 43 32 34H51L57 43Z',edge,3)
  +path('M25 42H56L64 60V79Q64 84 59 84H24Q19 84 19 79V60Z',gold,3)
  +path('M53 44H55L62 61V79Q62 82 59 82H24L21 78H53Z',amber)
  +line('M29 49 25 61V73',3.2,lemon)+line('M21 60H62',2)
  +path('M41 63Q29 77 41 77Q53 77 41 63Z',ink)
  +path('M83 29Q71 46 83 46Q95 46 83 29Z',gold,2.4);
}

function hydraulic(){
 return fit(rotate(-43,
  path('M1 41H92V54H1Z',edge,2.6)+line('M6 45H88',4,snow)
  +ring(-1,47.5,9.5,steel,2.8)+ring(97,47.5,9.5,steel,2.8)
  +path('M13 36V25H23V36ZM43 36V25H53V36Z',edge,2.6)
  +line('M13 28H23M43 28H53',2,snow)
  +path('M9 34H58V62H9Z',gold,3)+path('M10.5 53H54V60H10.5Z',amber)
  +line('M13 40H52',3.6,lemon)
  +path('M8 34H15V62H8ZM52 32H61V64H52Z',violet,2.5)
  +line('M56.5 36V44',2.5,'#c3aeff')
  +line('M64 41V54',2.5)),.92);
}

function watch(){
 return path('M42 23V9H54V23ZM19 35 11 26 20 19 29 28ZM67 28 76 19 85 26 77 35Z',steel,2.6)
  +path('M37 6H59V15H37Z',gold,2.6)
  +line('M43 7V12M48 7V12M53 7V12',1.6)
  +circle(48,54,36,violet,3.4)+circle(48,54,29,snow,2.5)
  +path('M48 54V26A28 28 0 0 1 76 54Z',gold)
  +repeat(12,i=>rotate(30*i,line(`M48 27V${i%3?31:34}`,i%3?1.7:2.8),48,54))
  +line('M42 61 62 38',3.3)
  +circle(48,54,5,gold,2.5)
  +line('M25 72Q30 80 42 82',2.5,'#b6a8ff');
}
const drawings={l01:vest,l03:lock,l13:ratchet,l07:ruler,l15:caliper,l09:pin,
 l21:bearing,l24:gear,l27:filter,l29:oilCan,l49:hydraulic,l12:watch};
window.careerArt=id=>Object.hasOwn(drawings,id)
 ?`<svg class="cr-art" viewBox="0 0 96 96" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${drawings[id]()}</svg>`
 :'';
})();
