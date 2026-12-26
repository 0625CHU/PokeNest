function setupCompanions(art, portrait) {
  const $ = id => document.getElementById(id);
  const dexKey = "trainer.dex.v1", petKey = "trainer.pet.v1";
  const dex = nationalDex, mon = id => dex[id-1];
  const number = p => "#" + String(p.id).padStart(4,"0");
  const dayOf = now => Math.floor((now.getTime()+28800000)/86400000);
  const local = new Map(art.map(entry=>[entry[0],entry]));
  let temporary = false;
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function save(key,value) {
    try { localStorage.setItem(key,JSON.stringify(value)); }
    catch { temporary = true; }
  }
  function picture(p) {
    if(local.has(p.id) || [54,94,131,151,333].includes(p.id)) return portrait([p.id]);
    // The sheet has 12 columns of 40 × 30 icons. Cell zero is the egg placeholder.
    const col=p.id%12, row=Math.floor(p.id/12);
    return `<span class="portrait sprite" aria-hidden="true" style="--col:${col};--row:${row}"></span>`;
  }
  const stats = ["HP","攻击","防御","特攻","特防","速度"];
  const strengths = ["生命力充沛","擅长物理进攻","善于抵挡物理招式","擅长特殊进攻","善于抵挡特殊招式","更容易抢先出招"];
  function describe(p) {
    const max = Math.max(...p.stats);
    const best = stats.filter((_,i)=>p.stats[i]===max);
    if(best.length===6) return `六项种族值都是 ${max}，能力十分均衡。`;
    return best.length>1 ? `${best.join("、")}并列最高，种族值均为 ${max}。` :
      `${best[0]}种族值最高（${max}），${strengths[p.stats.indexOf(max)]}。`;
  }
  let today, selected, lastDay, unlocked = new Set(), pageIndex = 0;
  const narrow = matchMedia("(max-width:800px)");
  let size = narrow.matches ? 8 : 16;
  narrow.addEventListener("change",()=>{
    const first = $("roster").querySelector('[aria-pressed="true"]') ? pageIndex*size + Array.from($("roster").children).findIndex(b=>+b.value===selected) : pageIndex*size;
    size = narrow.matches ? 8 : 16;
    pageIndex = Math.floor(first/size);
    if(!$("dex").hidden) render();
  });
  for(let i=1;i<=9;i++) $("generation").add(new Option("第 "+i+" 世代",i));
  function matchup(rows,labels) {
    return labels.map(([factor,label])=>{
      const types=Object.keys(rows).filter(t=>rows[t]===factor);
      return types.length ? `<div><b>${label}</b> ${types.join(" · ")}</div>` : "";
    }).join("");
  }
  function show(p) {
    const defending=p.type.split(" / ");
    const values={};
    for(const [type,row] of Object.entries(typeChart))
      values[type]=defending.reduce((value,t)=>value*row[t],1);
    $("weakness").innerHTML=matchup(values,[[4,"弱点 ×4"],[2,"弱点 ×2"],[.5,"抵抗 ×½"],[.25,"抵抗 ×¼"],[0,"免疫"]])+"<small>按自身属性计算，未计入特性、道具和场地。</small>";
    selected=p.id;
    $("profile").innerHTML = picture(p) + `<div>
      <small>${number(p)} · 第 ${p.gen} 世代 · ${p.id===today?"今日伙伴":p.kind}</small>
      <h2>${p.name}<em>${p.type}</em></h2>
      <p>${p.height} m · ${p.weight} kg　特性 · ${p.ability}</p>
      <p>${local.get(p.id)?.[3] || p.kind+"。"+describe(p)}</p></div>`;
    $("moves").replaceChildren();
    for(const [name,type,category,power] of p.moves) {
      const b=document.createElement("button");
      b.innerHTML=`<b>${name}</b><small>${type} · ${category}${power?" · <span>威力 "+power+"</span>":""}</small>`;
      b.setAttribute("aria-controls","moveInfo");
      b.onclick=()=>{
        for(const item of $("moves").children) item.setAttribute("aria-pressed",item===b);
        const d=moveDetails[name];
        const priority=d.priority>0?"先制 +"+d.priority:d.priority<0?"优先度 "+d.priority:"普通优先度";
        const acc=d.acc?"命中 "+d.acc+"%":category==="变化"?"无需命中判定":"跳过命中判定";
        $("moveInfo").innerHTML=`<small>${d.target}　${acc}　PP ${d.pp}　${priority}</small><p>${d.text}</p>`;
        if(category!=="变化" && typeChart[type]){
          const row={...typeChart[type]};
          if(name==="冷冻干燥") row["水"]=2;
          if(name==="飞身重压") for(const t in row) row[t]*=typeChart["飞行"][t];
          const note=["黑夜魔影","自然之怒","愤怒门牙","蛮干","双倍奉还","镜面反射","金属爆炸","复仇","搏命","角钻","地裂","绝对零度"].includes(name);
          $("moveInfo").innerHTML+='<div class="matchups"><small>对单属性目标 · '+(note?"特殊伤害仅列属性免疫":"按招式基础属性")+'</small>'+
            matchup(row,note?[[0,"无效"]]:[[4,"克制 ×4"],[2,"克制 ×2"],[.5,"抵抗 ×½"],[.25,"抵抗 ×¼"],[0,"无效"]])+'</div>';
        }
      };
      $("moves").append(b);
    }
    $("moves").firstElementChild.click();
    for (const b of $("roster").children) b.setAttribute("aria-pressed",+b.value===selected);
  }
  function render() {
    const query=$("findMon").value.trim().replace(/^#/,"");
    const generation=+$("generation").value;
    const list=dex.filter(p=>(!generation || p.gen===generation) &&
      (!$("owned").checked || unlocked.has(p.id)) &&
      (!query || p.id===Number(query) || (unlocked.has(p.id) && p.name.includes(query))));
    const pages=Math.ceil(list.length/size);
    pageIndex=Math.max(0,Math.min(pageIndex,pages-1));
    $("roster").replaceChildren();
    for(const p of list.slice(pageIndex*size,(pageIndex+1)*size)) {
      const button=document.createElement("button");
      button.value=p.id;
      button.disabled=!unlocked.has(p.id);
      button.setAttribute("aria-pressed",selected===p.id);
      button.innerHTML=button.disabled ? `<span>?</span>${number(p)}` : picture(p)+p.name;
      button.onclick=()=>show(p);
      $("roster").append(button);
    }
    $("prev").disabled=!pageIndex;
    $("next").disabled=pageIndex+1>=pages;
    $("counter").textContent=pages ? `${pageIndex+1} / ${pages}` : "没有匹配的伙伴";
    $("hint").textContent= temporary ? "浏览器未允许存储，进度仅在本页有效。" :
      unlocked.size===dex.length ? "全国图鉴已集齐！每天重温一位伙伴。" : "每天来访解锁一只 · 北京时间零点更新 · 集齐前不重复";
  }
  function openToday() {
    $("generation").value=$("findMon").value="";
    $("owned").checked=false;
    pageIndex=Math.floor((today-1)/size);
    show(mon(today));
    render();
  }
  for(const id of ["generation","owned","findMon"]) $(id).oninput=()=>{pageIndex=0;render();};
  $("prev").onclick=()=>{pageIndex--;render();};
  $("next").onclick=()=>{pageIndex++;render();};
  $("backToday").onclick=openToday;

  function updateDaily(now) {
    const day=dayOf(now);
    if(day===lastDay) return;
    const data=read(dexKey);
    if(Array.isArray(data?.ids)) unlocked=new Set(data.ids.filter(id=>Number.isInteger(id)&&id>0&&mon(id)));
    if(data?.day===day && unlocked.has(data.today)) today=data.today;
    else {
      // A deterministic pick keeps simultaneous first visits in different tabs in sync.
      const pool=unlocked.size===dex.length ? dex : dex.filter(p=>!unlocked.has(p.id));
      today=pool[((day*397+unlocked.size*71)%pool.length+pool.length)%pool.length].id;
      unlocked.add(today);
      save(dexKey,{day,today,ids:[...unlocked]});
    }
    lastDay=day;
    const p=mon(today);
    $("daily").innerHTML=picture(p)+"<span><small>每日宝可梦</small>"+p.name+"</span>";
    $("collected").max=dex.length;
    $("collected").value=unlocked.size;
    $("progress").textContent=`已解锁 ${unlocked.size} / ${dex.length}`;
    if(!$("dex").hidden) openToday();
    $("answers").replaceChildren();renderPet();
  }

  const starters=[1,4,7];
  const responses={
    1:["它用藤鞭轻轻碰了碰你的手。","它把树果藏在叶片下，慢慢嚼了起来。","一起去湖边晒晒太阳吧！"],
    4:["它眯起眼睛，尾巴上的火苗亮了起来。","它把树果烤得暖乎乎的，分给你一半。","今天想和你一起去探险！"],
    7:["它从壳里探出头，蹭了蹭你的手心。","它用水枪洗了洗树果，一口吃掉了。","要不要来湖边打水漂？"]
  };
  let pet;
  function loadPet() {
    const data=read(petKey);
    pet={id:starters.includes(data?.id)?data.id:1, friends:{}};
    for(const id of starters) {
      const f=data?.friends?.[id];
      pet.friends[id]={bond:Math.min(100,Math.max(0,Number(f?.bond)||0)),fed:f?.fed};
    }
  }
  const artUrls=new Map();
  loadPet();
  function petPicture(p) {
    return artUrls.has(p.id) ? `<img class="portrait" alt="" src="${artUrls.get(p.id)}">` : picture(p);
  }
  function setArt(id,url) {
    if(artUrls.has(id)) URL.revokeObjectURL(artUrls.get(id));
    if(url) artUrls.set(id,url);
    else artUrls.delete(id);
    const p=mon(id);
    $("starters").children[starters.indexOf(id)].innerHTML=petPicture(p)+p.name;
    if(pet.id===id) renderPet($("speech").textContent);
  }
  function artStore(id,action,file) {
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open("pokenest-art",1);
      request.onupgradeneeded=()=>request.result.createObjectStore("avatars");
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{
        const db=request.result;
        const tx=db.transaction("avatars",action==="get"?"readonly":"readwrite");
        const store=tx.objectStore("avatars");
        const result=action==="put"?store.put(file,id):action==="delete"?store.delete(id):store.get(id);
        tx.oncomplete=()=>resolve(result.result);
        tx.onabort=()=>reject(tx.error);
        db.close();
      };
    });
  }
  for(const id of starters) artStore(id,"get").then(file=>{
    if(file) {
      setArt(id,URL.createObjectURL(file));
    }
  }).catch(()=>{});
  let editingId;
  $("chooseArt").onclick=()=>{
    editingId=pet.id;
    $("petFile").click();
  };
  $("petFile").onchange=async e=>{
    const file=e.target.files[0], id=editingId;
    e.target.value="";
    if(!file) return;
    const url=URL.createObjectURL(file);
    try {
      if(!["image/gif","image/png","image/webp"].includes(file.type)) throw Error();
      const preview=new Image();
      preview.src=url;
      await preview.decode();
    } catch {
      URL.revokeObjectURL(url);
      $("speech").textContent="这张图无法打开，请选 GIF、WebP 或 PNG。";
      return;
    }
    setArt(id,url);
    try { await artStore(id,"put",file); }
    catch { $("speech").textContent="动图已换好，但浏览器未能保存，仅本次有效。"; }
  };
  $("restoreArt").onclick=async()=>{
    const id=pet.id;
    setArt(id,null);
    try { await artStore(id,"delete"); }
    catch { $("speech").textContent="浏览器未能保存这次更改。"; }
  };
  function renderPet(line) {
    const p=mon(pet.id), f=pet.friends[p.id];
    $("restoreArt").hidden=!artUrls.has(p.id);
    if($("petFace").dataset.art!==(artUrls.get(p.id)||String(p.id))) {
      $("petFace").dataset.art=artUrls.get(p.id)||String(p.id);
      $("petFace").innerHTML=petPicture(p)+"<span></span>";
    }
    $("petFace").lastElementChild.textContent=`${p.name}　♥ ${f.bond}`;
    positionPet();
    $("petFace").setAttribute("aria-label", "与"+p.name+"互动，亲密度 "+f.bond);
    for (const b of $("starters").children) b.setAttribute("aria-pressed",+b.value===pet.id);
    $("petBox").dataset.friend=p.id;
    $("petInfo").textContent=`${number(p)} · ${p.type} · 特性 ${p.ability}`;
    $("speech").textContent=line || responses[p.id][2];
    $("affection").value=f.bond;
    $("bond").textContent=temporary ? "暂时无法保存互动记录" : `♥ 亲密度 ${f.bond} / 100`;
    $("feed").disabled=f.fed===lastDay;
    $("feed").textContent=$("feed").disabled?"今天吃饱啦":"喂树果";
  }
  const chats={
    1:[
      ["背上的种子又长大了一点。今天去哪儿晒太阳？","去湖边","好！我用藤鞭给咱们搭个秋千。","留在这里","那就挨着你坐。记得给我留一小块阳光哦。"],
      ["草丛里有一颗树果，闻起来酸酸的。","尝一口","酸得我叶子都卷起来啦！","种下来","明年就有一整棵树的树果了！"]
    ],
    4:[
      ["捡到两颗栗子！火候就交给我吧。","烤香一点","啪！壳裂开了。小心烫，先吹一吹。","慢慢来","小火慢烤……我给你留了最大的一颗。"],
      ["今晚想看点亮晶晶的东西。","数星星","一颗，两颗……咦，那颗怎么会飞？","看萤火虫","嘘，别动。有一只停在你肩膀上！"]
    ],
    7:[
      ["捡到一块扁扁的石头，要不要试试打水漂？","你先来","一、二、三……哇，跳了五下！轮到你啦。","一起扔","扑通！两圈水波刚好碰到一起啦。"],
      ["今天想学我的拿手绝活吗？","水枪","先鼓起腮帮子……噗！啊，纸巾在哪儿？","缩入壳中","第一步，要有一个壳。嗯……借你我的小毯子吧。"]
    ]
  };
  const modes={1:["☘","小叶子在等你"],4:["✦","来烤烤火吧"],7:["◯","一起去玩水？"]};
  const pats={1:["再挠挠叶子下面嘛。","呼噜……种子也被摸暖啦。"],4:["手心好暖，再来一下！","嘿嘿，尾巴尖都热起来了。"],7:["下巴这边也要！","好舒服……差点就缩回壳里睡着了。"]};
  const turns={1:0,4:0,7:0};
  let streak=0, lastPat=0, bubbleTimer;
  function bubble(text) {
    clearTimeout(bubbleTimer);
    $("helloPet").textContent=text;
    $("helloPet").classList.add("visible");
    bubbleTimer=setTimeout(()=>$("helloPet").classList.remove("visible"),3500);
  }
  function mood(){
    const hour=(new Date().getUTCHours()+8)%24;
    if(hour>=23||hour<6) return "嘘……还没睡呀？";
    if(pet.friends[pet.id].fed===lastDay) return "肚子饱饱的，陪我玩吧！";
    return modes[pet.id][1];
  }
  function burst(action) {
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anchor=$("starters").querySelector('[aria-pressed=true]');
    const feeding=action==="feed";
    $("starters").querySelectorAll("i").forEach(el=>el.remove());
    for(let i=0;i<6;i++){
      const fx=document.createElement("i");
      fx.setAttribute("aria-hidden","true");
      const berry=feeding && i===0;
      fx.textContent=berry?"🍓":i%2?modes[pet.id][0]:"♥";
      fx.style.color=i%2?({1:"#9ef5ac",4:"#ffcb60",7:"#8ee8ff"})[pet.id]:"#ff89aa";
      anchor.append(fx);
      const x=(i%2?1:-1)*(22+Math.random()*28);
      const motion=fx.animate(berry?[
        {transform:"translate(0,85px) scale(1.4)",opacity:0},
        {transform:"translate(0,8px) scale(1.5)",opacity:1,offset:.65},
        {transform:"translate(0,0) scale(.2)",opacity:0}
      ]:[
        {opacity:0,transform:"translateY(5px) scale(.2)"},
        {opacity:1,offset:.28},
        {opacity:0,transform:`translate(${x}px,${-34-Math.random()*36}px) scale(1.3)`}
      ],{duration:berry?580:950,delay:berry?0:i*65+(feeding?370:0),fill:"both",easing:"ease-out"});
      motion.onfinish=()=>fx.remove();
    }
    $("speech").animate([{opacity:.45,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:200});
  }
  function interact(key){
    $("answers").replaceChildren();
    const id=pet.id, f=pet.friends[id];
    if(key==="feed" && f.fed===lastDay) return;
    let line=responses[id][key==="feed"?1:0];
    if(key==="pat"){
      const now=Date.now();
      streak=now-lastPat<4500?(streak+1)%3:0;
      lastPat=now;
      if(streak) line=pats[id][streak-1];
    } else lastPat=0;
    if(key==="feed") f.fed=lastDay;
    if(key==="chat"){
      const story=chats[id][turns[id]++%chats[id].length];
      line=story[0];
      for(const i of [1,3]){
        const answer=document.createElement("button");
        answer.textContent=story[i];
        answer.onclick=()=>{
          $("answers").replaceChildren();
          renderPet(story[i+1]);
          burst("reply");
        };
        $("answers").append(answer);
      }
    }
    const before=f.bond;
    f.bond=Math.min(100,f.bond+({pat:2,feed:5,chat:1})[key]);
    save(petKey,pet);
    renderPet(line);
    if(f.bond>before && !temporary) $("bond").textContent+="　+"+(f.bond-before);
    burst(key);
  }
  for(const id of starters) {
    const b=document.createElement("button");
    b.innerHTML=picture(mon(id))+mon(id).name;
    b.value=id;
    b.onclick=()=>{
      if(id===pet.id) return interact("pat");
      $("answers").replaceChildren();
      lastPat=0;pet.id=id;save(petKey,pet);renderPet(responses[id][2]);burst("switch");
    };
    $("starters").append(b);
  }
  const positionPet=enableDragging($("pet"),$("petFace"),$("homePet"));
  $("petFace").onpointerenter=()=>bubble(mood());
  $("petFace").onfocus=()=>bubble(mood());
  $("petFace").onclick=()=>{
    $("answers").replaceChildren();
    renderPet(mood()+" 点点我的头像吧。");
    $("petBox").showModal();
    burst("hello");
  };
  $("petBox").onclose=()=>bubble(pet.friends[pet.id].bond>=30?"下次还坐你旁边！":"待会儿见～");
  $("petClose").onclick=()=>$("petBox").close();
  for(const key of ["pat","feed","chat"]) $(key).onclick=()=>interact(key);
  window.addEventListener("storage",e=>{
    if(e.key===dexKey){lastDay=undefined;updateDaily(new Date());}
    if(e.key===petKey){loadPet();$("answers").replaceChildren();renderPet();}
  });
  return {updateDaily,openToday};
}






function enableDragging(box,face,reset){
  const key="trainer.pet.position";
  let pos, drag, suppress=false;
  try {pos=JSON.parse(localStorage.getItem(key));} catch {}
  const clamp=(v,max)=>Math.min(Math.max(0,v),max);
  function limits(){
    return [Math.max(1,innerWidth-box.offsetWidth-12),Math.max(1,innerHeight-box.offsetHeight-(innerWidth<=800?86:12))];
  }
  function place(){
    if(!box.offsetWidth)return;
    const [w,h]=limits();
    const [x,y]=pos||(innerWidth<=800 && innerHeight<=690 ? [.06,72/h] : [.98,.96]);
    box.style.left=6+clamp(x*w,w)+"px";
    box.style.top=6+clamp(y*h,h)+"px";
    box.classList.toggle("edgeLeft",x<.3);
    box.classList.toggle("edgeTop",y*h<60);
  }
  function remember(){try{localStorage.setItem(key,JSON.stringify(pos));}catch{}}
  face.title="按住拖动 · 点击互动 · 方向键微调";
  face.ondragstart=()=>false;
  face.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    suppress=false;
    const rect=box.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top};
    face.setPointerCapture(e.pointerId);
  };
  face.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!suppress && Math.hypot(dx,dy)<6)return;
    suppress=true;
    box.classList.add("dragging");
    const [w,h]=limits();
    pos=[clamp((drag.left-6+dx)/w,1),clamp((drag.top-6+dy)/h,1)];
    place();
  };
  face.onlostpointercapture=()=>{
    if(suppress) remember();
    box.classList.remove("dragging");
    drag=null;
  };
  face.addEventListener("click",e=>{
    if(suppress && e.detail){e.stopImmediatePropagation();e.preventDefault();}
    suppress=false;
  },true);
  face.onkeydown=e=>{
    if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key))return;
    e.preventDefault();
    const [w,h]=limits(), [x,y]=pos||(innerWidth<=800 && innerHeight<=690 ? [.06,72/h] : [.98,.96]);
    pos=[clamp(x+(e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0)*16/w,1),
         clamp(y+(e.key==="ArrowUp"?-1:e.key==="ArrowDown"?1:0)*16/h,1)];
    place();remember();
  };
  reset.onclick=()=>{pos=null;remember();place();box.querySelector("dialog").close();};
  new ResizeObserver(place).observe(box);
  window.addEventListener("resize",place);
  return place;
}
