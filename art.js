'use strict';
(() => {
const wheel=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/60})">
  <circle r="58" fill="#243141" stroke="#152130" stroke-width="3"/>
  ${Array.from({length:24},(_,i)=>'<path d="M-6 -60H5L9 -48H-2Z" fill="#344151" stroke="#192331" stroke-width="1.8" transform="rotate('+i*15+')"/>').join('')}
  <circle r="43" fill="#243141" stroke="#526070" stroke-width="2"/><circle r="37" fill="#131f2d"/><circle r="31" fill="#ffc044" stroke="#b9721d" stroke-width="4"/>
  <circle r="21" fill="#da8a21" stroke="#ffe19a" stroke-width="2"/><circle r="12" fill="#ffce63" stroke="#b87822" stroke-width="2"/>
  ${Array.from({length:8},(_,i)=>'<circle cy="-17" r="2.3" fill="#3f3f42" transform="rotate('+i*45+')"/>').join('')}</g>`;
window.loaderDrawing=()=>`<svg viewBox="0 0 640 370" role="img" aria-label="Фронтальный погрузчик с кабиной, подъёмной стрелой, гидроцилиндром и ковшом" class="loader-drawing">
<defs><linearGradient id="paint" x1="0.2" y1="0" x2="0.3" y2="1"><stop stop-color="#ffdb74"/><stop offset=".5" stop-color="#ffb82e"/><stop offset="1" stop-color="#e79213"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#94b4c5"/><stop offset=".5" stop-color="#567889"/><stop offset="1" stop-color="#304759"/></linearGradient>
<pattern id="grille" width="5" height="3" patternUnits="userSpaceOnUse"><rect width="5" height="3" fill="#253242"/><path d="M0 0h5" stroke="#6e7880" stroke-width="1"/></pattern></defs>
<ellipse cx="315" cy="318" rx="284" ry="14" fill="#301b5e" opacity=".1"/>
<g stroke-linejoin="round" stroke-linecap="round" stroke="#233042" stroke-width="3">
<path d="M101 207h335l-5 58H129Z" fill="#253144"/><path d="m218 204 69-48 100 12 47 58-52 33H234Z" fill="#445264"/>
<path d="M79 149h144l28 33v49H80l-30-20 8-42Z" fill="url(#paint)"/><path d="M55 179h29v48l-31-10Z" fill="#eb8f12"/><rect x="50" y="186" width="9" height="20" rx="3" fill="#fc5546"/>
<path d="M67 156l26-17h112l22 15Z" fill="#fff0b0"/><path d="M84 161h66v42H80Z" fill="url(#grille)"/><path d="M158 158v45M207 153v50" stroke="#86551d" stroke-width="1.8"/><path d="M170 166h26m-26 6h26m-26 6h26m-26 6h26" stroke-width="2.5"/>
<path d="M114 140V91h-6V79h21v11h-5v50" fill="#2b3848"/><path d="M129 84h-21" stroke="#64717d"/><path d="M206 143V82h-10V71h13l5 6v66" fill="#273442"/>
<path d="M225 92l9-29h115l10 15 23 103-33 23H230Z" fill="#273646"/>
<path d="M229 63l11-11h110l16 10-5 8H226Z" fill="url(#paint)"/><rect x="250" y="44" width="18" height="8" rx="2" fill="#2c3744"/><path d="M251 43v-7q7-8 14 0v7Z" fill="#ff9b1c"/>
<path d="M243 77h38v89h-41Zm48 0h51l17 74-12 12h-56Z" fill="url(#glass)" stroke="#151e2b"/>
<path d="m244 128 29-50h8v8l-36 61Zm48-7 25-43h13l-38 65Z" fill="#d6f3fc" opacity=".23" stroke="none"/>
<path d="M252 132v-21l10-3 4 26 14 6v14h-28ZM295 146h11v-25l6-4 8 30h13v12h-38Z" fill="#283b4b" stroke="none" opacity=".88"/>
<path d="M344 154l-8-20m-8 2 16-6" stroke-width="4"/><path d="M356 84h22v22" fill="none"/><rect x="372" y="95" width="12" height="24" rx="4" fill="#4a5d69"/>
<path d="M227 169h122v25H240Z" fill="#ffbc39"/><path d="M231 174h54v13h-50Z" fill="#283445"/><path d="M258 203h55v63h-55Z" fill="#363e48"/><path d="M255 213h59m-59 15h59m-59 15h59m-59 15h59" stroke="#acb6c0" stroke-width="5"/>
<path d="M73 234q29-65 119-53 41 4 61 39l-18 8q-36-48-91-31l-53 42Z" fill="url(#paint)"/>
<path d="m329 211 33-30 96 2 36 40-18 10-36-26h-71l-25 20Z" fill="url(#paint)"/>
<path d="M360 180l25-39 30 9 113 103-15 18-98-75-42 8Z" fill="#d68412"/>
<path d="m369 170 25-52 25 2 124 131-14 18-128-116-9 23Z" fill="url(#paint)"/>
<path d="m397 129 136 128" stroke="#ffdc75" stroke-width="4"/>
<path d="m322 196 96-52" stroke-width="15"/><path d="m322 196 96-52" stroke="#b8c5cc" stroke-width="9"/>
<path d="m323 196 51-28" stroke="#344150" stroke-width="23"/><path d="m323 194 50-27" stroke="#f1a326" stroke-width="14"/>
<path d="M416 155Q447 171 460 198L510 240" fill="none" stroke-width="5"/>
<path d="m449 167 78 24 13 54" fill="none" stroke-width="9"/><path d="m450 166 73 25" fill="none" stroke="#c9d3da" stroke-width="4"/>
<path d="M506 213l31 16 21 50 59 20 6 11-98-1-15-11-14-45Z" fill="url(#paint)"/>
<path d="m514 221 14-7 25 48 46 23 19 14-60-20-21-50Z" fill="#344253"/>
<path d="m503 254 21 14 15 30 78 1-88 6-18-12Z" fill="#cb7814"/>
<path d="M529 309h96" stroke-width="7"/>
${[[322,195],[399,134],[416,149],[524,254],[529,193]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#e7a23c"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#394452" stroke="none"/>').join('')}
<path d="M62 226h48l-2 20H68Z" fill="#263343"/>
</g>
${wheel(163,253,66)}${wheel(409,252,67)}
<g fill="none" stroke="#6952bd" stroke-width="1.5"><path d="M175 170 147 106 81 106"/><path d="M387 165 450 65h64"/><path d="M563 290 590 200h28"/></g>
${[[175,170],[387,165],[563,290]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5" stroke="white" stroke-width="2" fill="#7354df"/>').join('')}
<g font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#5941ab"><text x="50" y="98">Engine</text><text x="458" y="55">Cylinder</text><text x="557" y="191">Bucket</text></g>
</svg>`;
})();
