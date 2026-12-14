"use strict";
const collections = [
  {
    id:"kamakura",
    text:"金槌の跡が光を散らす、槌目の指輪。仕上げの表情を選び、ふたりの手で磨き上げるまでを体験できます。",
    photos:[
      ["kamakura-7","槌目の結婚指輪","小さな石と手打ちの跡が光を返す、ふたつの輪。"],
      ["kamakura-1","素材を選ぶ","試着しながら、幅や肌になじむ金属の色を見比べます。"],
      ["kamakura-11","仕上げを選ぶ","光を抑えた表面には、金属の静かな質感が残ります。"]
    ]
  }
];
function addSwipe(element, move) {
  let start;
  element.addEventListener("touchstart",e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
  element.addEventListener("touchcancel",()=>{start=null;},{passive:true});
  element.addEventListener("touchend",e=>{
    if (!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>Math.max(38,Math.abs(dy)*1.5)) move(dx<0?1:-1);
    start=null;
  },{passive:true});
}
function mountBanners() {
  const cover=$(".cover");
  const panels=$$(".banner-item",cover),tabs=$$("[data-slide]",cover),play=$("#rotate");
  let current=0, auto=!motionOff.matches, timer;
  let hovered=false, inView=true;
  function schedule() {
    clearTimeout(timer);
    play.innerHTML=icon(auto?"pause":"play");
    play.setAttribute("aria-label",auto?"自動再生を一時停止":"自動再生を開始");
    if (!auto||hovered||!inView||document.hidden||panel.open) return;
    timer=setTimeout(()=>select(current+1),9300);
  }
  function select(index,manual=false) {
    if(manual) auto=false;
    current=(index+panels.length)%panels.length;
    panels.forEach((slide,i)=>{
      slide.classList.toggle("active",i===current);
      slide.inert=i!==current;
      slide.setAttribute("aria-hidden",String(i!==current));
      tabs[i].setAttribute("aria-pressed",String(i===current));
    });
    schedule();
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>select(i,true));
  $$("[data-move]",cover).forEach(button=>button.onclick=()=>select(current+Number(button.dataset.move),true));
  play.onclick=()=>{auto=!auto;hovered=false;schedule();};
  cover.addEventListener("keydown",e=>{
    if (!["ArrowRight","ArrowLeft"].includes(e.key)) return;
    const isTab=tabs.includes(e.target);
    const banner=panels.includes(e.target);
    e.preventDefault();select(current+(e.key==="ArrowRight"?1:-1),true);
    if(isTab||banner)(isTab?tabs[current]:panels[current]).focus({preventScroll:true});
  });
  cover.addEventListener("focusin",e=>{if(e.target!==play&&e.target.matches(":focus-visible")){auto=false;schedule();}});
  cover.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){hovered=true;schedule();}});
  cover.addEventListener("pointerleave",()=>{hovered=false;schedule();});
  motionOff.addEventListener("change",e=>{if(e.matches){auto=false;schedule();}});
  document.addEventListener("visibilitychange",schedule);
  new MutationObserver(schedule).observe(panel,{attributes:true,attributeFilter:["open"]});
  new IntersectionObserver(([item])=>{inView=item.isIntersecting;schedule();}).observe(cover);
  addSwipe(cover,amount=>select(current+amount,true));
  select(0);
}
function mountPortfolios() {
  const container=$("#portfolios");
  collections.forEach(({id,text,photos},n)=>{
    const b=wedding.find(b=>b.id===id);
    const stage=document.createElement("article");
    stage.className="portfolio";
    stage.dataset.studio=id;
    stage.innerHTML=`<div class="folio-media">
      <a class="folio-view" href="#brand-${id}" aria-label="${b.name}の紹介を見る">
        ${photos.map(([file,name],i)=>`<img class="${i===0?"front":""}" loading="lazy" src="assets/${file}.webp" width="800" height="800" alt="${b.name}　${name}" aria-hidden="${i!==0}">`).join("")}
      </a>
      <div class="folio-note"><span class="counter">01 / ${num(photos.length)}</span><span class="photo-caption" aria-live="polite">${photos[0][2]}</span>
      <button data-turn="-1" aria-label="前の写真">${arrow}</button><button data-turn="1" aria-label="次の写真">${arrow}</button></div>
    </div>
    <div class="portfolio-body">
      <p class="eyeline">${Object.keys(b.places).join("・")}</p>
      <div class="portfolio-title"><h3><a href="#brand-${id}" translate="no">${b.name}</a></h3>${bookmark(b)}</div>
      <p>${text}</p>
      <div class="thumbnails" role="group" aria-label="${b.name}の写真を切り替える">
      ${photos.map(([file,name],i)=>`<button aria-label="${name}" aria-pressed="${i===0}"><img src="assets/${file}.webp" width="128" height="128" loading="lazy" alt=""></button>`).join("")}
      </div>
      <a href="#brand-${id}" class="advance">この工房を見る${arrow}</a>
    </div>`;
    container.append(stage);
    let index=0;
    const thumbs=$$(".thumbnails button",stage),images=$$(".folio-view img",stage);
    function change(i){
      index=(i+photos.length)%photos.length;
      thumbs.forEach((t,j)=>{
        t.setAttribute("aria-pressed",String(j===index));
        images[j].classList.toggle("front",j===index);
        images[j].setAttribute("aria-hidden",String(j!==index));
      });
      $(".counter",stage).textContent=num(index+1)+" / "+num(photos.length);
      $(".photo-caption",stage).textContent=photos[index][2];
    }
    thumbs.forEach((t,i)=>{
      t.onpointerenter=e=>{if (e.pointerType==="mouse")change(i);};
      t.onclick=()=>change(i);
      t.onfocus=e=>{if (t.matches(":focus-visible")) change(i);};
      t.onkeydown=e=>{if(["ArrowRight","ArrowLeft"].includes(e.key)){change(index+(e.key==="ArrowRight"?1:-1));thumbs[index].focus();}};
    });
    $$("[data-turn]",stage).forEach(button=>button.onclick=()=>change(index+Number(button.dataset.turn)));
    addSwipe($(".folio-view",stage),dir=>change(index+dir));
  });
}
