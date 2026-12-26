const openAlbum = (()=>{
  const $=id=>document.getElementById(id);
  const message=text=>$("albumStatus").textContent=text;
  let cards=[], current=null, photo="", reading=false, operation=0;
  function storage(action) {
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open("pokenest-cards",1);
      req.onupgradeneeded=()=>req.result.createObjectStore("cards",{keyPath:"id"});
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{
        const db=req.result;
        const tx=db.transaction("cards",action?"readwrite":"readonly");
        const store=tx.objectStore("cards");
        if(action) action(store);
        const result=store.getAll();
        tx.oncomplete=()=>{cards=result.result.sort((a,b)=>b.time-a.time);render();resolve();};
        tx.onabort=()=>reject(tx.error);
        db.close();
      };
    });
  }
  function render(){
    const query=$("cardSearch").value.trim().toLowerCase();
    const list=cards.filter(c=>(!$("starsOnly").checked || c.star) && (c.name+" "+c.set).toLowerCase().includes(query));
    $("totalCards").textContent=cards.length+" 条收藏　·　"+cards.reduce((n,c)=>n+c.qty,0)+" 张　·　★ "+cards.filter(c=>c.star).length+" 珍藏";
    $("sleeves").replaceChildren();
    $("exportCards").disabled=!cards.length;
    for(const c of list) {
      const b=document.createElement("button");
      const img=new Image();
      img.alt="";img.loading="lazy";img.src=c.photo;
      const title=document.createElement("b");
      title.textContent=(c.star?"★ ":"")+c.name;
      const sub=document.createElement("small");
      sub.textContent=[c.set,"× "+c.qty].filter(Boolean).join("　");
      b.append(img,title,sub);
      b.onclick=()=>editCard(c);
      $("sleeves").append(b);
    }
    message(list.length?"":cards.length?"没有符合条件的卡牌":"卡册还是空的。拍下第一张卡牌，记下它的名字吧！");
  }
  function preview(src){
    photo=src;
    $("previewCard").hidden=!src;
    if(src) $("previewCard").src=src;
    else $("previewCard").removeAttribute("src");
  }
  function editCard(c){
    operation++;
    current=c;
    reading=false;
    $("saveCard").disabled=false;
    $("cardForm").reset();
    $("albumTitle").textContent=c?"编辑卡牌":"收录卡牌";
    $("cardName").value=c?.name||"";
    $("cardSet").value=c?.set||"";
    $("copies").value=c?.qty||1;
    $("favorite").checked=!!c?.star;
    $("deleteCard").hidden=!c;
    $("deleteCard").textContent="移除";
    $("cardError").textContent="";
    preview(c?.photo||"");
    $("cardBox").showModal();
  }
  $("addCard").onclick=()=>editCard(null);
  $("closeCard").onclick=()=>$("cardBox").close();
  $("cardSearch").oninput=$("starsOnly").onchange=render;
  $("photoInput").onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    const task=++operation;
    reading=$("saveCard").disabled=true;
    $("cardError").textContent="";
    try {
      if(!/^image\/(png|jpeg|webp)$/.test(file.type)) throw Error();
      const bitmap=await createImageBitmap(file);
      const scale=Math.min(1,1440/Math.max(bitmap.width,bitmap.height));
      const canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      if(task===operation){
        preview(canvas.toDataURL("image/jpeg",.9));
        if(!$("cardName").value) $("cardName").value=file.name.replace(/\.[^.]+$/,"").slice(0,60);
      }
    } catch {if(task===operation)$("cardError").textContent="请选择可读取的 JPEG、PNG 或 WebP 图片。";}
    finally {if(task===operation) reading=$("saveCard").disabled=false;}
  };
  async function commit(action){
    $("saveCard").disabled=true;
    try{
      $("cardSearch").value="";$("starsOnly").checked=false;
      await storage(action);$("cardBox").close();
    }catch{$("cardError").textContent="保存失败，请检查存储权限和剩余空间。";}
    finally{$("saveCard").disabled=false;}
  }
  $("cardForm").onsubmit=e=>{
    e.preventDefault();
    if(reading)return;
    const name=$("cardName").value.trim();
    if(!photo||!name){$("cardError").textContent="请先选择卡图并填写名称。";return;}
    const c={id:current?.id||crypto.randomUUID(),time:Date.now(),name,set:$("cardSet").value.trim(),qty:+$("copies").value,star:$("favorite").checked,photo};
    commit(store=>store.put(c));
  };
  $("deleteCard").onclick=()=>{
    if(!current)return;
    if($("deleteCard").textContent==="移除"){$("deleteCard").textContent="确认移除";return;}
    const id=current.id;
    commit(store=>store.delete(id));
  };
  $("exportCards").onclick=()=>{
    const link=document.createElement("a");
    link.download="PokeNest-"+new Date().toISOString().slice(0,10)+".json";
    link.href=URL.createObjectURL(new Blob([JSON.stringify({format:"PokeNest/1",cards})],{type:"application/json"}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  $("importCards").onclick=()=>$("albumFile").click();
  $("albumFile").onchange=async e=>{
    const file=e.target.files[0];e.target.value="";
    if(!file)return;
    try{
      const data=JSON.parse(await file.text());
      if(data.format!=="PokeNest/1"||!Array.isArray(data.cards)) throw Error();
      const ids=new Set(cards.map(c=>c.id)), fresh=[];
      for(const c of data.cards){
        if(typeof c.id!=="string"||!c.id||typeof c.name!=="string"||!c.name.trim()||c.name.length>60||
          typeof c.set!=="string"||c.set.length>80||!Number.isInteger(c.qty)||c.qty<1||c.qty>9999||
          typeof c.star!=="boolean"||!Number.isFinite(c.time)||typeof c.photo!=="string"||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(c.photo)) throw Error();
        if(ids.has(c.id)) continue;
        ids.add(c.id);
        const img=new Image();img.src=c.photo;await img.decode();
        fresh.push(c);
      }
      $("cardSearch").value="";$("starsOnly").checked=false;
      await storage(store=>fresh.forEach(c=>store.add(c)));
      message("导入 "+fresh.length+" 条，跳过已有记录 "+(data.cards.length-fresh.length)+" 条。");
    }catch{message("导入失败，请检查卡册文件和存储空间。");}
  };
  return ()=>storage().catch(()=>message("无法打开本地卡册，请允许浏览器使用本地存储。"));
})();
