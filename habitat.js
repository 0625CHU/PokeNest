// The landscape can stretch to fill a screen. Each illustrated group has its
// own viewBox so its proportions stay the same on phones and wide monitors.
(() => {
  const lake = document.querySelector(".wallpaper");
  let seed=132;
  function random() {
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  const series=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join("");
  const n=x=>Math.round(x*10)/10;
  const use=(id,x,y,size=1,angle=0)=>`<use href="#${id}" transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${size.toFixed(2)})"/>`;

  // Shared ink, berry trees, meadow plants and water lilies
  const plants=`
  <linearGradient id="meadow" x2="0" y2="1">
    <stop stop-color="#b8db61"/><stop offset=".48" stop-color="#75ba62"/><stop offset="1" stop-color="#28846b"/>
  </linearGradient>
  <linearGradient id="leafLight" x2=".9" y2=".75">
    <stop stop-color="#dded81"/><stop offset=".4" stop-color="#94cf58"/><stop offset="1" stop-color="#409456"/>
  </linearGradient>
  <linearGradient id="leafShade" x2=".7" y2="1">
    <stop stop-color="#57b76a"/><stop offset="1" stop-color="#14645d"/>
  </linearGradient>
  <g id="blade">
    <path fill="currentColor" d="M0 1Q-19-12-7-45Q10-29 0 1"/>
    <path fill="#173f4b" opacity=".22" d="M0 1Q-7-19-7-45Q-19-12 0 1"/>
  </g>
  <g id="sprig">
    <use href="#blade" transform="rotate(-50)" style="color:#2b9563"/>
    <use href="#blade" transform="rotate(-18) scale(.72 1.32)" style="color:#6db956"/>
    <use href="#blade" transform="rotate(26) scale(1.14)" style="color:#409f63"/>
    <use href="#blade" transform="rotate(64) scale(.94 .83)" style="color:#257957"/>
  </g>
  <g id="daisy">
    ${series(6,i=>`<ellipse cy="-6" rx="3.6" ry="5.8" transform="rotate(${i*60})" fill="currentColor"/>`)}
    <circle r="4.8" fill="#f7a934"/><ellipse cx="-1" cy="-1.5" rx="3.6" ry="2.4" fill="#ffda56"/>
  </g>
  <g id="bloom">
    <path d="M0 0Q6 15-4 32" fill="none" stroke="#4d8f4a" stroke-width="2.6"/>
    <path fill="#479955" d="M2 19Q6 5 20 8Q16 17 2 19M0 22Q-11 21-14 10Q-4 9 0 22"/>
    <use href="#daisy"/>
  </g>
  <g id="oran">
    <path d="M-3-12Q-5-20 6-23" fill="none" stroke="#415846" stroke-width="3"/>
    <path d="M0-12C13-19 20-7 16 4S5 20-4 17S-20 0-16-8Q-12-17 0-12" fill="var(--fruit-base,#4d91dc)" stroke="#2d5063" stroke-width="1.9"/>
    <path d="M-16-2Q-5 18 12 6Q6 21-6 15Q-14 10-16-2" fill="var(--fruit-low,#405ab3)"/>
    <path d="M-2-11Q-13-10-17-17L-7-16-9-21-2-16 4-21 3-16 14-17Q8-10-2-11" fill="#94bc56" stroke="#306754" stroke-width="1.6"/>
    <ellipse cx="-8" cy="-5" rx="4.5" ry="3" fill="var(--fruit-shine,#b6f6fa)" transform="rotate(-30 -8 -5)"/>
    <circle cx="7" cy="3" r="2" fill="var(--fruit-dot,#375698)"/><circle cx="3" cy="7" r="1.4" fill="var(--fruit-dot,#385897)"/>
  </g>
  <g id="branch">
    <path fill="#165046" d="M-4-10H414q-6 42-75 34-29 36-68 19-12 29-67 24-38 43-92 33-42 64-84 41Q8 168-4 165Z"/>
    <path fill="#276c51" d="M-5-4H486q-31 31-79 20-9 22-48 15-25 35-77 18-9 26-50 19-31 28-75 14-15 28-61 34-23 32-80 13L-5 160Z"/>
    <path fill="none" stroke="#453e3e" stroke-width="13" d="M-20 133Q100 66 178 58T330-10"/>
    <path fill="none" stroke="#8c6546" stroke-width="4" d="M-22 129Q82 72 174 56"/>
    ${series(38,i=>{
      const x=5+random()*435, y=(1-x/470)**1.3*108+random()*32-18;
      return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(78+random()*100)}) scale(${(.54+random()*.87).toFixed(2)})">
        <path fill="${i%3===1?'url(#leafLight)':'url(#leafShade)'}" d="M0 0Q-30-20 2-55Q26-14 0 0"/>
        <path fill="none" stroke="#124438" stroke-opacity=".31" stroke-width="1.5" d="M0 1Q-4-13 1-40"/></g>`;
    })}
    ${use('oran',61,160,1.08,-17)}${use('oran',94,152,.82,23)}

    <path fill="#0f4b48" opacity=".48" d="M0 135Q53 66 166 48T310-1H0Z"/>
  </g>
  <g id="pad">
    <ellipse cy="4" rx="41" ry="12" fill="#183e59" opacity=".34"/>
    <path fill="#286a53" d="M-38-3Q-44 13 3 13T40-3L5-10Z"/>
    <path fill="#7abf59" d="M-4 1-31 5C-58-8-9-18 23-12S43 10 9 10Q-15 11-25 7Z"/>
    <path fill="#afdb65" d="M-38-1Q-37-15 16-13Q-21-9-23 2L-32 4Z"/>
    <path stroke="#508e44" fill="none" d="M2 0l20 6M2-2l8-8"/>
  </g>
  <g id="lily">
    <use href="#pad"/>
    <path fill="#d75c91" d="M1-2Q-19-1-23-16L-8-12Q-6-21 1-27L8-12L22-16Q19-1 1-2"/>
    <path fill="#ffd0de" d="M0-1Q-14-3-18-23L-3-14 1-25Q8-19 7-13L18-22Q14-3 0-1"/>
    <path fill="#ff94b6" d="M1-1Q-16-1-22-10L-8-9 1-16 9-8 22-12Q17-2 1-1"/>
    <ellipse cy="-5.5" rx="7" ry="3" fill="#ffe39a"/>
  </g>
  <path id="glint" fill="currentColor" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11"/>
  <radialGradient id="firefly"><stop stop-color="#fffcc1"/><stop offset=".18" stop-color="#ffe56d" stop-opacity=".68"/><stop offset="1" stop-color="#ffc637" stop-opacity="0"/></radialGradient>
  <g id="lightbug"><circle r="14" fill="url(#firefly)"/><circle r="2.4" fill="#ffffc0"/></g>`;


  // A picnic at the water's edge
  const artwork=(id,x,y,size)=>`<image href="artwork/${id}.png" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  const swimmers=`
  <g id="wake">
    <ellipse rx="133" ry="17" fill="#154e76" opacity=".38"/>
    <g fill="none" stroke-linecap="round">
      <path d="M-90-15C-203 0-159 20-43 19M92 14Q204-1 89-12M-171 8q16 12 57 12m68 8q70 5 110-2" stroke="#ddffff" stroke-width="3.5"/>
      <path d="M-126 7Q-56 13-17 11M65 7l65-3M107 17l56-6m-242 30h68" stroke="#8eefff" stroke-width="4.5"/>
    </g>
  </g>
`;
  const sky=`
    <div class="sun"></div>
    <svg class="landscape" viewBox="0 0 1440 900" preserveAspectRatio="none">
      <defs>
        <linearGradient id="lake" x2="0" y2="1">
          <stop stop-color="var(--shore)"/><stop offset=".28" stop-color="var(--water)"/><stop offset="1" stop-color="var(--deep)"/>
        </linearGradient>
        <linearGradient id="hills" x2=".2" y2=".85">
          <stop stop-color="var(--slope)"/><stop offset="1" stop-color="var(--hill)"/>
        </linearGradient>
        <linearGradient id="vapor" x2=".05" y2=".95">
          <stop stop-color="#fffef2"/><stop offset=".55" stop-color="var(--mist)"/><stop offset="1" stop-color="var(--haze)"/>
        </linearGradient>
        <linearGradient id="trail"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
        <path id="fir" d="M0 0L-8 25L-5 23L-13 41L-8 39L-19 62L-12 60L-24 80Q0 85 24 80L12 60L20 61L9 38L14 41L6 23L9 25Z"/>
        <path id="treeline" d="M0 0v-28Q-1-45 15-42Q12-64 40-63Q44-80 57-71Q67-77 72-63Q89-68 89-44Q109-48 109-32V0Z"/>
        <g id="puff">
          <path fill="url(#vapor)" d="M0 150Q3 129 46 130Q47 108 71 107Q71 83 96 81Q105 60 126 69Q130 42 159 45Q167 6 212 5Q264 2 270 54Q304 39 318 76Q342 65 352 97Q383 93 391 124Q423 119 449 142Q382 156 239 151T0 150Z"/>
          <path fill="var(--mist)" d="M68 116Q76 85 98 86Q106 71 126 74Q141 38 169 54Q170 7 224 10Q208 4 187 12Q163 23 159 45Q126 40 126 69Q103 59 96 81Q72 83 68 116Z"/>
          <path fill="var(--sky)" opacity=".32" d="M122 101Q148 90 161 107Q161 85 189 88Q209 58 229 84Q238 72 259 85Q277 107 298 97Q253 119 222 108Q181 127 147 114Z"/>
          <path fill="var(--mist)" d="M0 150Q72 144 116 152T270 156L289 159H60ZM311 158Q396 150 463 155Z"/>
        </g>
      </defs>
      <g id="clouds">
        <use href="#puff" transform="translate(-117 109) scale(1.08 .98)"/>
        <use href="#puff" transform="translate(165 248) scale(.61 .41)"/>
        <use href="#puff" transform="translate(1566 140) scale(-1.14 1.25)"/>
        <use href="#puff" transform="translate(1338 247) scale(-.94 .67)"/>
        <g fill="var(--mist)">
          <path d="M343 91q40-19 74-9 19-17 55-2 56 0 72 7ZM787 138q17-11 53-11 20-25 67-4 41-4 77 13ZM289 332h261l-145 8ZM911 299q62-6 135-4l87 6Z" opacity=".6"/>
          <path d="M213 285q51-11 98-5l39 6ZM1030 366q129-16 260 0Z"/>
        </g>
      </g>
      <g opacity="var(--night)" fill="#fff">
        ${series(202,i=>{
          const x=random()*1440, y=random()*472;
          return i%16 ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(.45+random()*1.15)}" opacity="${n(.2+random()*.75)}"/>` :
            `<g style="color:#ffeeb8">${use('glint',x,y,.4+random()*.56,9)}</g>`;
        })}
        <path d="M169 217l154 -66 -150 68Z" fill="url(#trail)" transform="rotate(180 246 185)" opacity=".85"/>
      </g>
      <path fill="var(--ridge)" d="M0 344Q111 392 150 385Q176 379 226 413L320 454Q374 452 389 437L437 421Q459 418 516 458Q551 475 595 472Q629 471 663 489Q692 500 741 480Q777 448 821 457Q919 439 991 397Q1031 366 1076 409Q1147 465 1208 404L1343 355L1440 292V552H0Z"/>
      <path fill="var(--haze)" opacity=".4" d="M302 467Q424 429 454 424Q424 457 419 472L348 480ZM732 494Q854 439 886 448Q839 491 732 494M969 416L1021 385Q1058 390 1088 427L1049 410L1023 414L1025 404Z"/>
      <path fill="url(#hills)" d="M0 291Q94 321 172 406T366 469Q481 435 670 530L805 548Q836 513 961 487T1146 436Q1183 408 1232 423Q1323 431 1440 365V568H0Z"/>
      <path d="M7 448Q215 480 391 498L450 486Q576 501 625 535L677 558H0ZM1440 379Q1354 399 1261 473Q1231 489 1180 474Q1050 461 907 536L884 552H1440Z" fill="var(--hill)"/>
      <g fill="var(--mist)" opacity=".21">
        <path d="M50 477Q390 482 525 507L201 496ZM1316 460Q1133 475 944 490Q1058 462 1316 460ZM533 516h327l-217 6Z"/>
      </g>
      <path fill="url(#lake)" d="M0 529H1440V900H0Z"/>
      <path fill="var(--hill)" opacity=".28" d="M0 533Q487 536 680 529L461 547H566L365 571L445 577L0 595ZM890 529H1440V625L1051 561L1114 552L848 537L969 536Z"/>
      <g fill="var(--woods)">
        ${series(126,i=>{
          const dx=i%63*8, s=(1-dx/550)*(.44+random()*.54);
          const x=i>=63?1440-dx:dx, y=514+dx*.07;
          return use('treeline',x-s*50,y,s);
        })}
        <path d="M0 483Q144 523 486 534L559 549Q394 555 297 567L0 595ZM1440 450Q1302 533 977 531L887 553L1440 566Z"/>
      </g>
      <g fill="var(--pines)">
        ${series(130,i=>{
          const dx=i%65*6, t=dx/390;
          return use('fir',i<65?dx:1440-dx,482+109*t-(1-t)*random()*81,.14+(1-t)*(.68+random()*.8));
        })}
        <path d="M0 485Q180 537 367 582L449 598L80 623L0 632ZM1440 485Q1260 537 1067 583L989 597L1440 617Z"/>
      </g>
      <g opacity=".24" fill="var(--woods)">
        <path d="M0 630L387 602L312 632L377 631L145 657L250 661L0 685ZM1440 616L1031 597L1134 623L1110 624L1440 705Z"/>
      </g>
      <g stroke-linecap="round">
        ${series(250,()=>{
          const y=random()*360, x=random()*1440;
          return `<path stroke="${random()<.25?'var(--hill)':'var(--shore)'}" stroke-width="${n(1+random()*y*.012)}" opacity="${n(.12+random()*.4)}" d="M${n(x)} ${n(536+y)}h${n(8+random()*68)}"/>`;
        })}
        ${series(74,()=>{
          const y=random()*310, x=1110+(random()-.5)*(y+132);
          return `<path stroke="#fff3c2" stroke-width="${n(random()*3+.9)}" opacity="${n(random()*.6+.18)}" d="M${n(x)} ${n(600+y)}h${n(5+random()*44)}"/>`;
        })}
      </g>
      <g style="color:#ffffdb" opacity=".85">
        ${series(32,()=>use('glint',140+random()*1150,555+random()*350,.22+random()*.51))}
      </g>
    </svg>
    <svg class="moon" viewBox="0 0 80 80"><path fill="#fff5ce" d="M52 4A37 37 0 1 0 76 52A32 32 0 0 1 52 4"/></svg>`;


  function flowers(width,ground,count){
    return series(count,i=>{
      const x=random()*width, y=ground(x)-random()*22;
      const color=["#fffae9","#ffdf60","#ff9c8b","#fffdd2","#fffafa"][i%5];
      return `<g style="color:${color}">${use('bloom',x,y,.44+random()*.6,random()*68-34)}</g>`;
    });
  }
  function bugs(width,base,count) {
    return `<g opacity="var(--night)">${series(count,()=>use("lightbug",random()*width,base+random()*80,.42+random()*.6))}</g>`;
  }
  const meadow=`
    <svg class="picnic" viewBox="0 0 530 315">
      <g class="ink">
        <path fill="#256e56" d="M0 242Q346 308 530 315L795 690H0Z"/>
        <path fill="url(#meadow)" d="M0 162Q159 187 243 211Q409 238 538 322H0Z"/>
        ${series(11,i=>use("sprig",i*40,178+i*9,random()*.56+.6,i*1.4))}
        ${flowers(440,x=>183+x*.24,26)}
        <ellipse fill="#226344" opacity=".55" cx="181" cy="239" rx="106" ry="20"/>
        <g transform="translate(300 0) scale(-1 1)">${artwork(25,6,-14,280)}</g>
        <ellipse fill="#266343" opacity=".6" cx="341" cy="265" rx="109" ry="19"/>
        ${artwork(133,251,65,216)}
        ${use("sprig",9,242,1.65,31)}
        ${use("sprig",65,249,1.1,6)}
        <path fill="url(#leafShade)" d="M-5 219Q95 229 202 256L230 239L223 253L243 247L239 263L344 278L454 276L526 316H0Z"/>
        ${series(19,i=>use("sprig",i*26,274+i*3,.68+random()*.45,random()*50-20))}
        ${flowers(478,x=>251+x*.12,35)}
        <image href="ball.svg" x="180" y="240" width="51" height="51" transform="rotate(-21 205 266)"/>
        ${series(12,i=>use("sprig",i*40-12,320+i*2,.7+random()*.74,i*5-35))}
      </g>
      <g opacity="var(--night)">
        ${[[26,140],[75,210],[162,251],[234,70],[308,115],[370,98],[423,166],[453,231],[497,251],[482,150]].map(([x,y],i)=>use("lightbug",x,y,.47+i%4*.16)).join("")}
      </g>
    </svg>
    <svg class="lagoon" viewBox="0 0 550 410">
      <g class="ink">
        <g class="deepWater" transform="translate(18 -30)">
        ${use("wake",327,228,1.08)}
        ${artwork(131,176,-39,306)}
        </g>
        ${use("pad",235,314,.89)}
        ${use("lily",322,295,1.16)}
        ${use("pad",372,279,.55)}
        ${use("pad",29,351,.52)}
        ${use("lily",57,370,.72)}
        <g class="shallows">
        ${use("wake",149,327,.62)}
        ${artwork(54,78,193,154)}
        <path d="M220 243q7-16 11-4t-11 4m-131 17q-7-17-11-7t11 7" fill="#c3faff"/>
        </g>
      </g>
      <g style="color:#fff9ce">${use("glint",241,270,.9)}${use("glint",210,290,.5)}${use("glint",50,308,.8)}${use("glint",392,248,.87)}</g>
    </svg>
    <svg class="reeds" viewBox="0 0 380 200">
      <g class="ink">
        <path d="M0 200Q128 123 249 121Q315 108 380 48V200Z" fill="url(#leafShade)"/>
        ${series(13,i=>use('sprig',i*29+27,200-i*7,.6+random()*.92,-27+random()*33))}
        ${flowers(350,x=>219-x*.35,25)}
        ${series(13,i=>use('sprig',i*29+27,225-i*3,random()*.7+1,random()*42-36))}
      </g>
      ${bugs(340,105,7)}
    </svg>`;
  lake.innerHTML=`
    <svg width="0" height="0" style="position:absolute"><defs>${plants}${swimmers}</defs></svg>
    ${sky}
    <svg class="starMap" viewBox="0 0 146 120">
      <g transform="rotate(-21 74 63)">
        <path d="M22 62 37 26 72 12 107 26 122 62 107 97 72 112 37 97Z M22 62H57M87 62H122M57 62 62 51 72 47 82 51 87 62 82 73 72 77 62 73Z" fill="none" stroke="#b5ddff" stroke-width="1.5" opacity=".82"/>
        ${series(8,i=>use('glint',72+50*Math.cos(i*Math.PI/4),62+50*Math.sin(i*Math.PI/4),i%2===0?.77:.51))}
        <circle cx="72" cy="62" r="5" fill="#ffebb1"/>
        <g fill="#e6ffff"><circle cx="57" cy="62" r="2.6"/><circle cx="87" cy="62" r="2.6"/><circle cx="72" cy="47" r="2.6"/><circle cx="72" cy="77" r="2.6"/></g>
      </g>
    </svg>
    <svg class="canopy west" viewBox="0 0 500 235"><g class="ink"><use href="#branch"/></g></svg>
    <svg class="canopy east" viewBox="0 0 500 235"><g class="ink"><use href="#branch"/></g></svg>
    <svg class="skyMew" viewBox="0 0 310 200">
      <g class="ink">${artwork(151,55,0,200)}</g>
    </svg>
    ${meadow}`;
})();
