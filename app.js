"use strict";
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => Array.from(p.querySelectorAll(s));
const icon = (name, cls = "") => `<svg aria-hidden="true" class="${cls}"><use href="#i-${name}"/></svg>`;
const arrow = icon("arrow", "arrow");
const ext = (url, text, cls = "textlink") => `<a class="${cls}" href="${url}" rel="noopener" target="_blank">${text}${icon("link")}</a>`;
const num = x => String(x).padStart(2, "0");
const picture = (file, alt = "") => `<img width="960" height="640" src="assets/${file}.webp" loading="lazy" alt="${alt}">`;
const motionOff = matchMedia("(prefers-reduced-motion: reduce)");
const currentPage=document.body.dataset.page;
const requested=new URLSearchParams(location.search);
let ring = Object.hasOwn(catalog,currentPage) ? currentPage : currentPage==="quiz" && Object.hasOwn(catalog,requested.get("ring")) ? requested.get("ring") : "";
const groupNames=Object.keys(regions);
const units = k => k==="wedding"?"2本":"1本";
const kindKey=b=>b.kind==="wedding"?b.id:"engage-"+b.id;
const byId=id=>id?.startsWith?.("engage-") ? engagement.find(b=>b.id===id.slice(7)):wedding.find(b=>b.id===id);
const brandHash=b=>"#brand-"+kindKey(b);
const amount = ([value,description])=>{
  const price=value.toLocaleString("ja-JP")+"円";
  return description==="台〜"?(value/10000)+"万円台〜":description==="〜"?price+"〜":"約"+price;
};
const kinds = [ "wedding", "engagement" ];
const link=(url,label,extra="")=>`<a class="choice" href="${url}"><span>${label}${extra?`<small>${extra}</small>`:""}</span>${arrow}</a>`;
function findLink(k,filters={}) {
  const params=new URLSearchParams(Object.entries(filters).filter(([,v])=>v));
  return k+".html"+(params.size?"?"+params:"");
}
const categories = ["すべて", ...new Set(articles.map(a => a.category))];
const storeKey = "wanoma.ateliers.v1";
let favorites = [];
try {
  const stored = JSON.parse(localStorage.getItem(storeKey) || "[]");
  if (Array.isArray(stored)) favorites = stored.filter(byId);
} catch {}
let persistent = true;
const panel=$("#panel"),content=$("#panel-body");
let screenId = "", stack = [], initial = "", lastFocus, query = "";
let step=0, answers={}, searchRing="";
const form=$("#filters");
const isFind=Boolean(form);
const journalism=currentPage==="index";
const isQuiz=currentPage==="quiz";
const supported = (k,how) => catalog[k]?.some(b=>b.courses.some(c=>c.type===how));
const budgets = {wedding:[15,20,25,30,40,60],engagement:[10,15,20,25,30,40]};
const budgetLabel=(n,k)=>units(k)+"で"+n+"万円以内";
function normalize(s) {
  return String(s).normalize("NFKC").toLowerCase().replace(/[ァ-ン]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
}
function contains(text, query) {
  const source = normalize(text);
  return normalize(query.trim()).split(/\s+/).every(t => source.includes(t));
}
function placesIn(b, area) {
  const pref = Object.keys(b.places);
  return area ? pref.filter(p => area === p || regions[area]?.includes(p)) : pref;
}
function matchingCourses(b, {area, how, wish, budget, q = ""}) {
  if (wish && wish !== "today" && !b.options.includes(wish)) return [];
  const places = placesIn(b, area);
  if (!places.length) return [];
  return b.courses.filter(c => {
    if (budget && c.quote[0] > Number(budget)*10000) return false;
    if (how && c.type !== how) return false;
    if (wish === "today" && !c.today) return false;
    const valid = places.filter(p => !c.areas || c.areas.includes(p));
    if (!valid.length) return false;
    const words = [b.name, b.reading, b.materials, c.name, methods[c.type].caption,
      methods[c.type].name, c.today ? "当日持ち帰り" : "", ...b.options.map(o => wishes[o]),
      ...valid.map(p => p + " " + b.places[p]), ...groupNames.filter(g => valid.some(p=>regions[g].includes(p)))];
    return contains(words.join(" "), q);
  });
}
function findAteliers(where,category=ring) {
  return (catalog[category]||[]).flatMap(b => {
    const courses = matchingCourses(b, where);
    if (!courses.length) return [];
    const places = placesIn(b, where.area).filter(p => courses.some(c => !c.areas || c.areas.includes(p)));
    return [{b, courses, places}];
  });
}
function locationText(b, areas) {
  return areas.length > 1 ? areas.slice(0,3).join("・") + (areas.length > 3 ? " ほか" : "") : areas[0] + "　" + b.places[areas[0]];
}
function bookmark(b, full = false) {
  const marked = favorites.includes(kindKey(b));
  const label = marked ? "保存を解除" : "保存する";
  return `<button type="button" class="${full?"save-big":"mark"}${marked?" bookmarked":""}" data-save="${kindKey(b)}" aria-label="${b.name}${marked?"の":"を"}${label}" aria-pressed="${marked}">${icon("mark")}${full?`<span>${label}</span>`:""}</button>`;
}
function indexRow({b,courses,places}) {
  const technique = [...new Set(courses.map(c => ({metal:"鍛造・彫金",wax:"鋳造",part:"一部の工程"})[c.type]))].join("／");
  const delivery = b.id==="tsuibu"&&b.kind==="engagement"&&courses.length>1?"コースによる":courses.some(c => c.today) ? (b.id === "kuno" ? "最短で制作日当日" : "最短当日") : courses[0].delivery;
  const min = courses.reduce((a,c)=>c.quote[0]<a.quote[0]?c:a).quote;
  const label=ringNames[b.kind];
  return `<div class="index-row"><a href="${brandHash(b)}">
      <span class="title"><span class="place">${locationText(b,places)}</span><span translate="no">${b.name}</span></span>
      <span class="technique"><span class="caption">製法・体験</span>${technique}</span>
      <span class="price"><span class="caption">${label}・${units(b.kind)}の目安</span><span class="unit">${label}・${units(b.kind)}　</span>${amount(min)}</span>
      <span class="timing"><span class="caption">受け取り</span>${delivery}</span>
    </a>${bookmark(b)}${arrow}</div>`;
}
function showSaves() {
  $$(".saved-link").forEach(el => el.classList.toggle("has-saves", favorites.length > 0));
}
function toggleSave(el) {
  const id = el.dataset.save;
  const add = !favorites.includes(id);
  favorites = add ? [...favorites,id] : favorites.filter(i => i !== id);
  try { localStorage.setItem(storeKey, JSON.stringify(favorites)); }
  catch { persistent = false; }
  showSaves();
  $$(`[data-save="${id}"]`).forEach(btn => {
    btn.setAttribute("aria-pressed", String(add));
    btn.setAttribute("aria-label", byId(id).name + (add ? "の保存を解除" : "を保存する"));
    btn.classList.toggle("bookmarked", add);
    if ($("span",btn)) $("span",btn).textContent = add ? "保存を解除" : "保存する";
  });
  if (screenId === "saved") paint("saved");
  if (!persistent) {
    const warning = "このブラウザではページを閉じると保存が解除されます。";
    if (panel.open) notify(warning); else if($("#found")) $("#found").textContent = warning;
  }
}

const opt = (value,label) => `<option value="${value}">${label}</option>`;
const fields = form?.elements;
const validPlaces=k=>Object.values(regions).flat().filter(p=>catalog[k].some(b=>p in b.places));
const regionsFor = k=>Object.entries(regions).map(([a,l])=>[a,l.filter(p=>validPlaces(k).includes(p))]).filter(([,l])=>l.length);
const wishList = k=>Object.entries(wishes).filter(([key])=>catalog[k].some(b=>b.options.includes(key)||key==="today"&&b.courses.some(c=>c.today)));
function fillOptions() {
  fields.area.innerHTML=opt("","すべての地域")+regionsFor(ring).map(([area,prefs])=>
    `<optgroup label="${area}">${opt(area,area+" 全域")}${prefs.map(p=>opt(p,p)).join("")}</optgroup>`).join("");
  fields.how.innerHTML=opt("","すべての製法")+Object.entries(methods).filter(([id])=>supported(ring,id)).map(([id,m])=>opt(id,m.caption)).join("");
  fields.budget.innerHTML=opt("","すべての価格")+budgets[ring].map(n=>opt(n,budgetLabel(n,ring))).join("");
  fields.wish.innerHTML=opt("","こだわりを選ぶ")+wishList(ring).map(([id,name])=>opt(id,name)).join("");
}
const formKeys=["area","how","budget","wish","q"];
function getFilters(){return isFind?Object.fromEntries(new FormData(form)):{};}
let allArticles=false,category=categories[0];
function writeParams() {
  const u=new URL(location.href);
  const inputs=journalism?{topic:category!==categories[0]?category:"",journal:allArticles?"all":""}:getFilters();
  for (const [k,v] of Object.entries(inputs)) {
    if(v)u.searchParams.set(k,v);else u.searchParams.delete(k);
  }
  history.replaceState(history.state,"",u);
}
function readParams() {
  const params=new URLSearchParams(location.search);
  if (isFind) {
    for (const name of formKeys) {
      const field=fields[name], value=params.get(name)||"";
      if(field.value===value)continue;
      field.value=value.slice(0,64);
      if (field.tagName==="SELECT" && field.selectedIndex<0)field.value="";
    }
    updateList();
  }
  if (journalism) {
    category=categories.includes(params.get("topic"))?params.get("topic"):categories[0];
    allArticles=params.get("journal")==="all";
    updateJournal();
  }
}
function updateList(){
  const params=getFilters();
  const rows=findAteliers(params);
  $$("[data-current]").forEach(note=>{
    const k=note.dataset.current;
    note.textContent=fields[k].selectedOptions[0].label;
    note.closest("button").classList.toggle("chosen",!!fields[k].value);
  });
  $("#found").innerHTML=`<b>${rows.length}</b> 件の工房${params.wish==="today"?"（一部の仕様に限ります）":""}`;
  $("#reset").hidden=!Object.values(params).some(Boolean);
  $("#list").innerHTML=rows.map(indexRow).join("") || `<div class="empty"><p>条件に合う工房が見つかりませんでした。</p><button data-all class="advance">条件をクリアして探す${arrow}</button></div>`;
}
function changeFilters(){writeParams();updateList();}
function selectFilter(key,value) {
  if(!isFind)return;
  if(panel.open){
    closeView();
    history.replaceState(null,"",location.pathname+location.search);
  }
  if (key) fields[key].value=value;else form.reset();
  changeFilters();
  $("#found").scrollIntoView({block:"nearest"});
  (key?document.querySelector("[data-current="+key+"]").closest("button"):$(".filters-head button")).focus({preventScroll:true});
}
if (isFind) {
  fillOptions();
  form.addEventListener("input", changeFilters);
  form.addEventListener("change", changeFilters);

  form.addEventListener("submit",e=>{e.preventDefault();changeFilters();fields.q.blur();});
  $("#reset").onclick=()=>selectFilter();
}
function articlePhoto({file, width, height, alt, focus = "center"}, loading = "lazy") {
  return `<img src="assets/${file}.webp" width="${width}" height="${height}" loading="${loading}" alt="${alt}" style="object-position:50% ${focus}">`;
}
function updateJournal() {
  $("#categories").innerHTML = categories.map(c=>`<button data-category="${c}" aria-pressed="${category===c}">${c}</button>`).join("");
  $(".special").hidden=category!=="すべて"&&category!=="作り方";
  const set = articles.filter(a => category===categories[0] || a.category===category);
  $("#stories").innerHTML = set.slice(0,allArticles ? set.length : 3).map(a =>
    `<article class="entry"><div class="image-link">${articlePhoto(a.photo)}</div>
     <div><p class="small">${a.category}</p><h3><a href="#reading-${articles.indexOf(a)+1}">${a.title}</a></h3></div></article>`
  ).join("");
  $("#read-more").hidden = set.length<=3;
  $("#read-more").textContent = allArticles ? "最初の3本に戻す" : "読みものをもっと見る";
  $("#read-more").setAttribute("aria-expanded", String(allArticles));
}
if(journalism)$("#read-more").onclick = () => {
  allArticles = !allArticles;
  updateJournal();
  writeParams();
  if (allArticles) $$("#stories a")[3]?.focus({preventScroll:true});
  else $("#journal").scrollIntoView();
};
const header = (en, ja, text = "") => `<p class="english">${en}</p><h2 id="panel-title" tabindex="-1">${ja}</h2>${text ? `<p class="lead">${text}</p>` : ""}`;
const choice = (title, attr, more = "") => `<button class="choice" ${attr}><span>${title}${more ? `<small>${more}</small>` : ""}</span>${arrow}</button>`;
const group = items => `<div class="choices">${items.join("")}</div>`;
const contact = (text="運営会社へのお問い合わせ") => ext("https://madey.jp/contact/", text, "solid");
const smallResults = rows => `<div class="results">${rows.map(indexRow).join("")}</div>`;
const askBrand = `<button class="textlink" data-open="partners">掲載内容の修正・写真のご提供</button>`;
const menu = ()=>header("Menu","目次")+group([
  link("wedding.html","結婚指輪を探す"),
  link("engagement.html","婚約指輪を探す"),
  link("quiz.html","工房診断"),
  choice("保存した工房",'data-open="saved"'),
  link("index.html#pickup","ピックアップ工房"),
  link("index.html#journal","読みもの"),
  link("about.html","トワノワについて"),
  choice("工房・ブランドの方へ",'data-open="partners"')
]);
function areaChoices() {
  return header("Area","地域から探す","掲載のある地域から、工房を訪ねたい場所をお選びください。") +
    `<div class="regions">${regionsFor(ring).map(([name,prefs]) =>
      `<div><button data-region="${name}">${name}${arrow}</button><div>${prefs.map(p=>`<button data-region="${p}">${p}</button>`).join("")}</div></div>`
    ).join("")}</div><button class="advance" data-region="">全国の工房を見る${arrow}</button>`;
}
function techniqueChoices() {
  return header("Craft","製法から探す","ご自身の手で、どこまで仕立てたいですか。") +
    group(Object.entries(methods).map(([id, m]) => choice(m.name, `data-how="${id}"`, m.caption + "　" + m.text)))+
    `<button class="advance" data-how="">製法の指定を外す${arrow}</button>`;
}
const priceInfo=k=>`${ringNames[k]}${units(k)}の価格例や参考額をもとに絞り込みます。価格帯は下限を使用します。`;
function priceChoices(){
 return header("Budget","価格から探す",priceInfo(ring))+group(budgets[ring].map(n=>choice(budgetLabel(n,ring),`data-budget="${n}"`)))+`<button class="advance" data-budget="">価格の指定を外す${arrow}</button>`;
}
const pricing=()=>header("Price guide","価格の見方",priceInfo(ring))+
 `<p class="narrative">コースごとに公式の価格例、見積もり例、平均価格帯の下限などを掲載しています。コース別の案内がない場合は、工房全体の参考額を使います。</p>
 <p class="narrative">複数のコースが合う場合は、最も低い参考額と最短の受け取り時期を表示します。コースごとの金額の根拠と納期は、各工房の紹介でご確認いただけます。</p>
 <p class="narrative">表示額は確定見積もりではありません。石や加工、素材の相場、サイズなどで変わります。ご予約前に希望する仕様での総額をお確かめください。</p>`;
const search=()=>header("Search","工房と読みものを探す")+
 `<div class="search-rings" role="group" aria-label="指輪の種類">${kinds.map(k=>`<button data-search-kind="${k}" aria-pressed="${searchRing===k}">${ringNames[k]}を探す</button>`).join("")}</div>
 <label class="search-box">${icon("search")}<input name="site-search" type="search" maxlength="64" autocomplete="off" aria-label="検索する言葉" placeholder="鎌倉、槌目、プラチナ…"></label>
 <div class="suggestions">${["東京","京都","槌目","刻印","プラチナ"].map(t=>`<button class="textlink" data-query="${t}">${t}</button>`).join("")}</div>
 <div id="hits" aria-live="polite"></div>`;
function updateHits(){
 const items=[{category:"手仕事の特集",title:"ひと打ちごとに、光を宿す。",intro:"槌目の模様と金槌、金属の仕上げ",body:[],key:"story"},
    ...articles.map((a,i)=>({...a,key:"reading-"+(i+1)}))]
    .filter(a=>contains([a.title,a.category,a.intro,...a.body].join(" "),query));
 const found=searchRing?findAteliers({q:query},searchRing):[];
 const shop=searchRing? (query.trim()?`<h3>${ringNames[searchRing]}（${found.length}件）</h3>`+(found.length?smallResults(found):'<p class="hint">該当する工房がありません。別の言葉でお試しください。</p>'):"")+`<a class="advance" href="${findLink(searchRing,{q:query.trim()})}">地域・製法・価格で探す${arrow}</a>`:'<p class="hint">工房を検索するには、指輪の種類をお選びください。</p>';
 $("#hits").innerHTML=shop+(query.trim()&&items.length?`<h3>読みもの・特集（${items.length}）</h3>`+group(items.map(a=>choice(a.title,`data-open="${a.key}"`,a.category))):"");
}
function saved(){
 const rows=favorites.map(id=>byId(id)).filter(Boolean).map(b=>({b,courses:b.courses,places:Object.keys(b.places)}));
 return header("Bookmarks","保存した工房", rows.length?"このブラウザに保存している工房です。":"気になる工房のしおりマークを押すと、ここに保存できます。")+(rows.length?smallResults(rows):"")+group(kinds.map(k=>link(k+".html",ringNames[k]+"を探す")));
}
function detail(b) {
  return `<div class="detail-head">${header(b.kind==="wedding"?"Wedding Rings":"Engagement Rings",b.name)}${bookmark(b,true)}</div>
    <div class="switches">${kinds.map(k=>catalog[k].find(x=>x.id===b.id)).filter(Boolean).map(s=>`<a href="${brandHash(s)}" ${s.kind===b.kind?'aria-current="true"':""}>${ringNames[s.kind]}</a>`).join("")}</div>
    <p class="eyebrow">${Object.keys(b.places).join("・")}</p>
    ${shots(b)}
    <h3>${b.title}</h3><p class="narrative">${b.experience}</p>
    <div class="course-list">
      ${b.courses.map(c=>`<section><h4>${c.name}</h4><p class="tags">${methods[c.type].caption}</p>
        <dl class="facts"><dt>制作時間</dt><dd>${c.time}</dd><dt>受け取り</dt><dd>${c.delivery}</dd>
        <dt>価格の目安</dt><dd>${units(b.kind)}　${amount(c.quote)}</dd>${c.areas ? `<dt>対応地域</dt><dd>${c.areas.join("・")}</dd>`:""}</dl><p class="quote-note">${c.quote[2]}</p></section>`).join("")}
    </div>
    <p class="hint">${b.note}</p>
    <dl class="facts summary"><dt>素材</dt><dd>${b.materials}</dd><dt>料金について</dt><dd>${b.price}</dd><dt>主な店舗</dt><dd>${Object.entries(b.places).map(([k,v])=>`${k}（${v}）`).join("<br>")}</dd></dl>
    <p class="hint">公式サイトの公開情報をもとに編集しています。店舗や仕様によって料金・納期・対応内容が異なります。予約前に最新の情報をお確かめください。</p>
    <div class="detail-links">${ext(b.url,"公式サイトで詳細を見る","solid")}
      ${b.more ? ext(b.more[1],b.more[0]) : ""}${b.shops ? ext(b.shops,"店舗一覧") : ""}
    </div>
    <div class="sharing"><button class="copy" data-copy="${kindKey(b)}">${icon("copy")}この工房のURLをコピー</button>${askBrand}</div>
    <input id="share-fallback" class="fallback" aria-label="工房紹介のURL" readonly hidden>`;
}

function shots(b){
 const set=collections.find(item=>item.id===b.id);
 if(!set)return "";
 const pic=set.photos[b.kind==="engagement"?1:0];
 return `<div class="banner">${picture(pic[0],b.name+"　"+pic[1])}</div>`;
}
const questions = [
  {name:"how",title:"どの工程を体験しますか。",options:Object.entries(methods).map(([id,m])=>[id,m.name,m.text])},
  {name:"area",title:"どの地域で探しますか。",options:groupNames.map(g=>[g,g])},
  {name:"wish",title:"何を大切にしますか。",options:[
    ["today","作ったその日に持ち帰る"],["private","貸切の空間で過ごす"],["film","制作の様子を映像に残す"],
    ["script","手書きの文字を刻む"],["hammer","槌目の風合いを楽しむ"],["gem","小さな石を添える"]
  ]}
];
function matchAnswers(a) {
  const attempts = [
    [a,""],
    [{how:a.how,area:a.area},"こだわり"],
    [{area:a.area,wish:a.wish},"製法"],
    [{area:a.area},"製法とこだわり"]
  ];
  for (const [filters,omit] of attempts) {
    const rows = findAteliers(filters);
    if (rows.length) return {rows,filters,omit};
  }
  return {rows:[],filters:{},omit:"すべての条件"};
}
function updateQuiz(move=true) {
  const target=$("#question");
  if (!ring) {
    target.innerHTML=`<p class="eyeline">はじめに</p><h2 tabindex="-1">どちらの指輪を探しますか。</h2>
      <p class="hint">種類を選んだら、三つの質問にお答えください。</p>`+
      group(kinds.map(k=>choice(ringNames[k],`data-kind="${k}"`)));
  } else if(step===questions.length){
    const {rows,filters,omit}=matchAnswers(answers);
    const prefs=[answers.how && methods[answers.how].name,answers.area,answers.wish && wishes[answers.wish]].filter(Boolean);
    const heading=!prefs.length?"全国の工房":omit?"ご希望に近い工房":"ご希望に合う工房";
    const intro=omit?`すべての条件に合う工房がないため、${omit}の指定を外してご紹介します。`:`${ringNames[ring]}をつくれる工房が${rows.length}件あります。`;
    target.innerHTML=`<p class="eyeline">${ringNames[ring]}の診断結果</p><h2 tabindex="-1">${heading}</h2><p class="lead">${intro}</p>
    ${prefs.length?`<p class="eyebrow">選んだ条件　${prefs.join(" ／ ")}</p>`:""}
    ${filters.wish?`<p class="hint">「${wishes[filters.wish]}」の対応は店舗や仕様によって異なります。</p>`:""}${smallResults(rows)}
    <div class="quiz-links"><a class="advance" href="${findLink(ring,filters)}">価格などで絞り込む${arrow}</a><button class="textlink" data-restart>最初から診断する</button></div>`;
  } else {
    const item=questions[step];
    const options=item.options.filter(([key])=>step!==2||wishList(ring).some(([id])=>id===key));
    target.innerHTML=`<p class="eyeline">${ringNames[ring]}　${num(step+1)} / 03</p>
     <h2 tabindex="-1">${item.title}</h2><div class="progress"><i style="width:${(step+1)*100/3}%"></i></div>`+
      group([...options,["","まだ決めていない"]].map(([v,label,note])=>choice(label,`data-answer="${v}" aria-pressed="${answers[item.name]===v}"`,note)));
  }
  $("#prev-question").hidden=!ring;
  if(!move) return;
  const url=new URL(location.href);
  if(ring) url.searchParams.set("ring",ring);else url.searchParams.delete("ring");
  history.replaceState(null,"",url);
  $("h2",target).focus({preventScroll:true});
  if(target.getBoundingClientRect().top<0)target.scrollIntoView({block:"start"});
  if(!motionOff.matches)target.animate([{opacity:.2,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:350});
}
function reading(a, i) {
  const related = [1,2,5,0,1,3][i];
  return `<p class="eyebrow">${a.category}</p>${header("Journal", a.title)}
    <div class="banner">${articlePhoto(a.photo, "eager")}</div>
    <p class="intro">${a.intro}</p>
    ${a.body.map(p=>`<p class="prose">${p}</p>`).join("")}
    <div class="endnote">${ext(a.url,"関連記事を読む（メイデ）")}</div>
    ${group([choice("次の読みもの",`data-open="reading-${related+1}"`,articles[related].title),link("wedding.html","結婚指輪を探す"),link("engagement.html","婚約指輪を探す")])}`;
}
const story = () => `<p class="eyebrow">手仕事の特集</p>${header("Vol. 01","ひと打ちごとに、光を宿す。")}
  <div class="banner">${picture("hammer","指輪の表面に槌目を打つ様子")}</div>
  <p class="intro">槌目と書いて、つちめ。金槌を打ち下ろすたびに生まれる、小さなくぼみのことです。</p>
  <p class="prose">工房の窓辺で、指輪を少し傾けてみてください。正面で光っていた一面が陰り、その隣の面がふっと明るくなる。手元が動くたび、ひとつずつ光が移っていきます。</p>
  <h3>手の癖が、模様になる。</h3>
  <p class="prose">芯金と呼ばれる棒に指輪を通し、少しずつ回しながら金槌を当てます。打つ強さも、隣の一打との間隔も、ふたりで少しずつ違うもの。同じ道具を使った二本を並べると、その違いがよく見えます。</p>
  <figure>${picture("tsuchi","光の反射が異なる二本の槌目の指輪")}<figcaption>指を動かすたびに光を返す、槌目の表情。</figcaption></figure>
  <h3>仕上げを選ぶときに。</h3>
  <p class="prose">細かな槌目と、大きな面が残る槌目。鏡のように磨いたものと、つやを抑えたもの。工房に見本があれば、同じ幅で見比べてみましょう。光の返り方の好みを伝えると、仕上げを相談しやすくなります。</p>
  <div class="choices">${link("wedding.html?wish=hammer","槌目の結婚指輪を探す")}${link("engagement.html?wish=hammer","槌目の婚約指輪を探す")}</div><p class="hint">この記事の写真はAIによるイメージです。</p>`;
const partners = () => `${header("For ateliers","工房・ブランドの方へ")}
  <h3>無料掲載・情報の更新</h3>
  <p class="narrative">結婚指輪や婚約指輪の制作にお客様ご自身が一工程でも携われる工房・ブランドの掲載を受け付けています。写真がない場合も、工房の基本情報と制作内容をご紹介できます。</p>
  <p class="narrative">写真の追加や内容の修正をご希望の方は、工房名と掲載URL、ご希望の内容をお知らせください。写真については、掲載許可とご提供方法を担当者から確認いたします。</p>
  <h3>取材・特集掲載のご相談</h3>
  <p class="narrative">こだわりの技法や工房の魅力を伝える有料の特集掲載、ウェブ集客のご相談は、運営会社の株式会社トライブメディアが承ります。</p>
  <p class="hint">お問い合わせは、現行サイト「メイデ」の窓口へ移ります。</p>${contact("掲載について相談する")}`;
const notes = () => `${header("Editorial notes","掲載情報と写真について")}
  <p class="narrative">「トワノワ」は株式会社トライブメディアが運営する「メイデ」のリニューアル案です。工房の公式サイトなどで公開されている情報をもとに編集しています。掲載は各社による監修や提携を示すものではありません。</p>
  <p class="narrative">掲載情報は2026年12月14日時点のものです。素材の相場やオプションによって料金や受け取り時期が変わります。ご予約に際しては各工房の公式サイトをご確認ください。</p>
  <p class="narrative">工房の紹介には各ブランドからの提供写真を、読みものには「メイデ」に掲載された写真を使用しています。特集「ひと打ちごとに、光を宿す。」の写真はAIによるイメージです。</p>
  <p class="narrative">保存した工房はお使いのブラウザ内に記録されます。診断への回答は外部に送信されません。</p>
  ${askBrand}`;
const screens = {menu,saved,search,story,notes,partners};
if(isFind)Object.assign(screens,{areas:areaChoices,methods:techniqueChoices,price:priceChoices,pricing});
function canOpen(id) {
  return Object.hasOwn(screens,id) || (/^brand-/.test(id) && !!byId(id.slice(6))) ||
    (/^reading-\d+$/.test(id) && !!articles[Number(id.slice(8))-1]);
}
function paint(key, scroll = 0, focus) {
  screenId = key;
  $("#message").textContent = "";
  $("#back").hidden = !stack.length;
  const kind = key.split("-")[0];
  panel.dataset.kind = kind;
  if (kind === "brand") content.innerHTML = detail(byId(key.slice(6)));
  else if (kind === "reading") {
    const i = Number(key.slice(8))-1;
    content.innerHTML = reading(articles[i],i);
  } else content.innerHTML = screens[key]();
  if (key === "search") {
    const input = $(".search-box input");
    input.value = query;
    updateHits();
    input.oninput = () => {query=input.value;updateHits();};
    input.onkeydown = e => {if (e.key === "Enter") input.blur();};
  }
  if (!panel.open) panel.showModal();
  panel.scrollTop = scroll;
  const target = focus ? $$(`a,button`,content).find(a=> a.getAttribute("href")===focus || a.dataset.open===focus) : null;
  (target || (key === "search" && matchMedia("(pointer:fine)").matches && !scroll ? $(".search-box input") : $("#panel-title"))).focus({preventScroll:true});
  if (!motionOff.matches) content.animate([{opacity:0,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:280});
}
function enter(id, fromLocation = false) {
  const key = id;
  if (!canOpen(key)) return;
  if (!panel.open) {
    lastFocus = document.activeElement;
    stack = [];
    initial = fromLocation ? "" : location.hash;
    if (!fromLocation) history.pushState({overlay:true,initial},"","#"+key);
    else if (history.state?.overlay) initial = history.state.initial;
  } else {
    stack.push({key:screenId,scroll:panel.scrollTop,focus:document.activeElement?.getAttribute("href")||document.activeElement?.dataset.open});
    history.replaceState(history.state,"","#"+key);
  }

  if (key === "search") {query="";searchRing=ring;}
  paint(key);
}
function closeView() {
  panel.close();
  stack = [];
  screenId = "";
  if (lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
}
function dismiss() {
  if (history.state?.overlay) history.back();
  else {
    history.replaceState(null,"",location.pathname+location.search+initial);
    closeView();
  }
}
$("#back").onclick = () => {
  const prev = stack.pop();
  if (prev) {
    history.replaceState(history.state,"","#"+prev.key);
    paint(prev.key,prev.scroll,prev.focus);
  } else dismiss();
};
panel.addEventListener("cancel", e => {e.preventDefault();dismiss();});
panel.addEventListener("click", e => {
  if (e.target !== panel) return;
  const r = panel.getBoundingClientRect();
  if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dismiss();
});
let notifyTimer;
function notify(text) {
  clearTimeout(notifyTimer);
  $("#message").textContent = text;
  notifyTimer = setTimeout(()=>$("#message").textContent="",2700);
}
async function copyLink(id) {
  const value = new URL(byId(id).kind+".html#brand-"+id,location.href).href;
  try {
    await navigator.clipboard.writeText(value);
    notify("工房のURLをコピーしました");
  } catch {
    const fallback = $("#share-fallback");
    if (!fallback) return;
    fallback.hidden = false;
    fallback.value = value;
    fallback.focus();
    fallback.select();
    notify("表示されたURLを選択してコピーしてください");
  }
}

document.addEventListener("click",e=>{
  const el=e.target.closest("button,a");
  if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const d=el.dataset;
  const hash=el.getAttribute("href");
  if(hash?.startsWith("#")&&canOpen(hash.slice(1))){e.preventDefault();enter(hash.slice(1));}
  else if(d.open)enter(d.open);
  else if(d.close!==undefined)dismiss();
  else if(d.save)toggleSave(el);
  else if(d.copy)copyLink(d.copy);
  else if(d.all!==undefined)selectFilter();
  else if(d.region!==undefined)selectFilter("area",d.region);
  else if(d.budget!==undefined)selectFilter("budget",d.budget);
  else if(d.how!==undefined)selectFilter("how",d.how);
  else if(d.query){query=d.query;$(".search-box input").value=query;updateHits();}
  else if(d.searchKind){
    searchRing=d.searchKind;
    $$("[data-search-kind]").forEach(t=>t.setAttribute("aria-pressed",t===el?"true":"false"));updateHits();
  } else if(d.category){
    category=d.category;allArticles=false;updateJournal();writeParams();
    $('#categories [aria-pressed="true"]').focus({preventScroll:true});
  } else if(d.kind){ring=d.kind;updateQuiz();}
  else if(d.answer!==undefined){
    answers[questions[step].name]=d.answer;
    step++;updateQuiz();
  } else if(d.restart!==undefined){
    ring="";answers={};step=0;updateQuiz();
  }
});
function route(){
  const key=location.hash.slice(1);
  const moved={quiz:"quiz.html",meaning:"about.html",about:"about.html",directory:"index.html#discover",areas:"index.html#discover",methods:"index.html#discover"};
  if(!canOpen(key)&&Object.hasOwn(moved,key)){location.replace(moved[key]);return;}
  if(panel.open&&screenId!==key)closeView();
  if(!panel.open&&canOpen(key))enter(key,true);
}
if(journalism){mountBanners();mountPortfolios();}
if(isQuiz){
  updateQuiz(false);
  $("#prev-question").onclick=()=>{
    if(step>0)step--;
    else {answers={};ring="";}
    updateQuiz();
  };
}
window.addEventListener("popstate",()=>{if(!panel.open&&!canOpen(location.hash.slice(1)))readParams();route();});
window.addEventListener("hashchange",route);
window.addEventListener("pageshow",e=>{if(e.persisted){try{favorites=JSON.parse(localStorage.getItem(storeKey)||"[]").filter(byId);}catch{}showSaves();readParams();$$("[data-save]").forEach(el=>{const b=byId(el.dataset.save);if(b)el.outerHTML=bookmark(b,el.classList.contains("save-big"));});}});
readParams();
showSaves();
route();
