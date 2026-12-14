"use strict";
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => Array.from(p.querySelectorAll(s));
const icon = (name, cls = "") => `<svg aria-hidden="true" class="${cls}"><use href="#i-${name}"/></svg>`;
const arrow = icon("arrow", "arrow");
const ext = (url, text, cls = "textlink") => `<a class="${cls}" href="${url}" rel="noopener" target="_blank">${text}${icon("link")}</a>`;
const num = x => String(x).padStart(2, "0");
const picture = (file, alt = "") => `<img width="960" height="640" src="assets/${file}.webp" loading="lazy" alt="${alt}">`;
const motionOff = matchMedia("(prefers-reduced-motion: reduce)");
const byId = id => brands.find(b => b.id === id);
const groupNames = Object.keys(regions);
const allAreas = Object.values(regions).flat();
const categories = ["すべて", ...new Set(articles.map(a => a.category))];
const storeKey = "wanoma.ateliers.v1";
let favorites = [];
try {
  const stored = JSON.parse(localStorage.getItem(storeKey) || "[]");
  if (Array.isArray(stored)) favorites = stored.filter(byId);
} catch {}
let persistent = true;

const verses = [
  ["ひとつの時を、","ふたつの指環に。"],
  ["手をかけた分、","愛おしくなる。"],
  ["並んで座る、","ふたりの時間。"]
];
const cover = $(".cover");
let scene = 0;
function turnPage(amount) {
  scene = (scene + amount + verses.length) % verses.length;
  cover.dataset.scene = scene;
  $$(".panoramas picture").forEach((item, i) => {
    item.classList.toggle("on", i === scene);
    item.setAttribute("aria-hidden", String(i !== scene));
  });
  $(".verse").innerHTML = verses[scene].map(line => `<span>${line}</span>`).join("");
  $("#current").textContent = num(scene + 1);
  if (!motionOff.matches) {
    $(".verse").animate([{opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"none"}],{duration:720,easing:"ease-out"});
  }
}
let swipe;
cover.addEventListener("touchstart", e => {
  swipe = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
cover.addEventListener("touchend", e => {
  if (!swipe) return;
  const dx = e.changedTouches[0].clientX - swipe.clientX;
  const dy = e.changedTouches[0].clientY - swipe.clientY;
  if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.6)) turnPage(dx > 0 ? -1 : 1);
  swipe = null;
}, {passive:true});
cover.addEventListener("keydown", e => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    turnPage(e.key === "ArrowLeft" ? -1 : 1);
  }
});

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
function matchingCourses(b, {area, how, wish, q = ""}) {
  if (wish && wish !== "today" && !b.options.includes(wish)) return [];
  const places = placesIn(b, area);
  if (!places.length) return [];
  return b.courses.filter(c => {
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
function findAteliers(where) {
  return brands.flatMap(b => {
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
  const marked = favorites.includes(b.id);
  const label = marked ? "保存を解除" : "保存する";
  return `<button type="button" class="${full?"save-big":"mark"}${marked?" bookmarked":""}" data-save="${b.id}" aria-label="${b.name}${marked?"の":"を"}${label}" aria-pressed="${marked}">${icon("mark")}${full?`<span>${label}</span>`:""}</button>`;
}
function indexRow({b, courses, places}) {
  const technique = courses.map(c => ({metal:"鍛造・彫金",wax:"鋳造",part:"一部の工程"})[c.type]).join("／");
  const delivery = courses.some(c => c.today) ? (b.id === "kuno" ? "最短で制作日当日" : "最短当日") : courses[0].delivery;
  return `<div class="index-row">
    <a href="#brand-${b.id}">
      <span class="title"><span class="place">${locationText(b, places)}</span><span translate="no">${b.name}</span></span>
      <span class="technique"><span class="caption">製法・体験</span>${technique}</span>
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
    if (panel.open) notify(warning); else $("#found").textContent = warning;
  }
}

const form = $("#filters");
const fields = form.elements;
const opt = (value,label) => `<option value="${value}">${label}</option>`;
fields.area.innerHTML = opt("","すべての地域") + Object.entries(regions).map(([area,prefs]) =>
  `<optgroup label="${area}">${opt(area,area+" 全域")}${prefs.map(p => opt(p,p)).join("")}</optgroup>`).join("");
fields.how.innerHTML = opt("","すべての製法") + Object.entries(methods).map(([id,m]) => opt(id, m.caption)).join("");
fields.wish.innerHTML = opt("","こだわりを選ぶ") + Object.entries(wishes).map(([id,name]) => opt(id,name)).join("");
let allBrands = false, allArticles = false, category = categories[0];
function getFilters() {return Object.fromEntries(new FormData(form));}
function setFilters(data) {
  for (const name of ["area","how","wish","q"]) {
    const el = fields[name];
    el.value = String(data[name] || "").slice(0,64);
    if (el.tagName === "SELECT" && el.selectedIndex < 0) el.value = "";
  }
}
function writeParams() {
  const u = new URL(location.href);
  const entries = {...getFilters(),list:allBrands?"all":"",topic:category!==categories[0]?category:"",journal:allArticles?"all":""};
  for (const [k,v] of Object.entries(entries)) {
    if (v) u.searchParams.set(k,v);
    else u.searchParams.delete(k);
  }
  history.replaceState(history.state,"",u);
}
function updateList() {
  const filters = getFilters();
  const active = Object.values(filters).some(v=>v.trim());
  const results = findAteliers(filters);
  $("#found").innerHTML = `<b>${results.length}</b> 件の工房${filters.wish === "today"?"（一部の仕様に限ります）":""}`;
  $("#reset").hidden = !active;
  const group = active || allBrands ? results : results.slice(0,5);
  $("#list").innerHTML = group.map(indexRow).join("") || `<div class="empty"><p>条件に合う工房が見つかりませんでした。</p><button class="advance" data-all>すべての工房を見る${arrow}</button></div>`;
  $("#show-more").hidden = active || results.length <= 5;
  $("#show-more").innerHTML = (allBrands ? "最初の5件に戻す" : `すべての工房を見る（${results.length}件）`) + icon("down");
  $("#show-more").setAttribute("aria-expanded", String(allBrands));
}
function changeFilters() {
  allBrands = false;
  writeParams();
  updateList();
}
form.addEventListener("input", changeFilters);
form.addEventListener("submit", e => {e.preventDefault();changeFilters();fields.q.blur();});
$("#reset").onclick = () => {form.reset();changeFilters();fields.area.focus({preventScroll:true});};
$("#show-more").onclick = () => {
  allBrands = !allBrands;
  updateList();
  writeParams();
  if (allBrands) $$("#list .index-row a")[5]?.focus({preventScroll:true});
  else $("#directory").scrollIntoView();
};

function updateJournal() {
  $("#categories").innerHTML = categories.map(c=>`<button data-category="${c}" aria-pressed="${category===c}">${c}</button>`).join("");
  const set = articles.filter(a => category===categories[0] || a.category===category);
  $("#stories").innerHTML = set.slice(0,allArticles ? set.length : 3).map(a =>
    `<article class="entry"><div class="image-link">${picture(a.image)}</div>
     <div><p class="small">${a.category}</p><h3><a href="#reading-${articles.indexOf(a)+1}">${a.title}</a></h3></div></article>`
  ).join("");
  $("#read-more").hidden = set.length<=3;
  $("#read-more").textContent = allArticles ? "最初の3本に戻す" : "読みものをもっと見る";
  $("#read-more").setAttribute("aria-expanded", String(allArticles));
}
$("#read-more").onclick = () => {
  allArticles = !allArticles;
  updateJournal();
  writeParams();
  if (allArticles) $$("#stories a")[3]?.focus({preventScroll:true});
  else $("#journal").scrollIntoView();
};
function readParams() {
  const params = Object.fromEntries(new URL(location.href).searchParams);
  setFilters(params);
  category = categories.includes(params.topic) ? params.topic : categories[0];
  allArticles = params.journal === "all";
  allBrands = params.list === "all";
  updateList();
  updateJournal();
  showSaves();
}

const panel = $("#panel");
const content = $("#panel-body");
let screenId = "", stack = [], initial = "", lastFocus, query = "";
let step = 0, answers = {};
const header = (en, ja, text = "") => `<p class="english">${en}</p><h2 id="panel-title" tabindex="-1">${ja}</h2>${text ? `<p class="lead">${text}</p>` : ""}`;
const choice = (title, attr, more = "") => `<button class="choice" ${attr}><span>${title}${more ? `<small>${more}</small>` : ""}</span>${arrow}</button>`;
const group = items => `<div class="choices">${items.join("")}</div>`;
const contact = (text="運営会社へのお問い合わせ") => ext("https://madey.jp/contact/", text, "solid");
const smallResults = rows => `<div class="results">${rows.map(indexRow).join("")}</div>`;
const askBrand = `<button class="textlink" data-open="partners">掲載内容の修正・写真のご提供</button>`;
const menu = () => header("Menu","目次") + group([
  choice("工房を探す", 'data-jump="directory"'),
  choice("ふたりの工房診断", 'data-open="quiz"'),
  choice("保存した工房", 'data-open="saved"'),
  choice("手仕事の特集", 'data-open="story"',"ひと打ちごとに、光を宿す。"),
  choice("読みもの", 'data-jump="journal"'),
  choice("環の間について", 'data-open="about"'),
  choice("工房・ブランドの方へ", 'data-open="partners"')
]);
function areaChoices() {
  return header("Area","地域から探す","掲載のある地域から、工房を訪ねたい場所をお選びください。") +
    `<div class="regions">${Object.entries(regions).map(([name,prefs]) =>
      `<div><button data-region="${name}">${name}${arrow}</button><div>${prefs.map(p=>`<button data-region="${p}">${p}</button>`).join("")}</div></div>`
    ).join("")}</div><button class="advance" data-all>全国の工房を見る${arrow}</button>`;
}
function techniqueChoices() {
  return header("Craft","製法から探す","ふたりの手で、どこまで仕立てたいですか。") +
    group(Object.entries(methods).map(([id, m]) => choice(m.name, `data-how="${id}"`, m.caption + "　" + m.text)))+
    `<button class="advance" data-open="reading-1">鍛造と鋳造の違いを読む${arrow}</button>`;
}
function search() {
  return header("Search","工房と読みものを探す") +
    `<label class="search-box">${icon("search")}<input name="site-search" type="search" maxlength="64" autocomplete="off" aria-label="検索する言葉" placeholder="鎌倉、槌目、プラチナ…"></label>
    <div class="suggestions">${["東京","京都","槌目","刻印","プラチナ"].map(t=>`<button class="textlink" data-query="${t}">${t}</button>`).join("")}</div>
    <div id="hits" aria-live="polite"></div>`;
}
function updateHits() {
  const hits = findAteliers({q:query});
  const items = [{category:"手仕事の特集",title:"ひと打ちごとに、光を宿す。",intro:"槌目の模様と金槌、金属の仕上げ",body:[],key:"story"},
    ...articles.map((a,i)=>({...a,key:"reading-"+(i+1)}))]
    .filter(a => contains([a.title, a.category,a.intro,...a.body].join(" "),query));
  $("#hits").innerHTML = query.trim() ? (
    (hits.length ? `<h3>工房（${hits.length}）</h3>` + smallResults(hits) : "") +
    (items.length ? `<h3>読みもの・特集（${items.length}）</h3>` +
    group(items.map(a => choice(a.title,`data-open="${a.key}"`,a.category))) : "")
    || '<p class="empty">見つかりませんでした。別の言葉でお試しください。</p>') :
    `<p class="hint">工房名、地名、素材、仕上げなどで検索できます。</p>`;
}
function saved() {
  const rows = findAteliers({}).filter(({b}) => favorites.includes(b.id));
  return header("Bookmarks","保存した工房", rows.length ? "このブラウザに保存している工房です。" : "気になる工房のしおりマークを押すと、ここに保存できます。") +
    (rows.length ? smallResults(rows) : "") + `<button class="advance" data-jump="directory">工房を探す${arrow}</button>`;
}
function detail(b) {
  return `<div class="detail-head">${header("Atelier",b.name)}${bookmark(b,true)}</div>
    <p class="eyebrow">${Object.keys(b.places).join("・")}</p>
    ${b.image ? `<div class="banner">${picture(b.image,b.alt)}</div>` : ""}
    <h3>${b.title}</h3><p class="narrative">${b.experience}</p>
    <div class="course-list">
      ${b.courses.map(c=>`<section><h4>${c.name}</h4><p class="tags">${methods[c.type].caption}</p>
        <dl class="facts"><dt>制作時間</dt><dd>${c.time}</dd><dt>受け取り</dt><dd>${c.delivery}</dd>
        ${c.areas ? `<dt>対応地域</dt><dd>${c.areas.join("・")}</dd>`:""}</dl></section>`).join("")}
    </div>
    <p class="hint">${b.note}</p>
    <dl class="facts summary"><dt>素材</dt><dd>${b.materials}</dd><dt>料金の目安</dt><dd>${b.price}</dd><dt>主な店舗</dt><dd>${Object.entries(b.places).map(([k,v])=>`${k}（${v}）`).join("<br>")}</dd></dl>
    <p class="hint">公式サイトの公開情報をもとに編集しています。店舗や仕様によって料金・納期・対応内容が異なります。予約前に最新の情報をお確かめください。</p>
    <div class="detail-links">${ext(b.url,"公式サイトで詳細を見る","solid")}
      ${b.more ? ext(b.more[1],b.more[0]) : ""}${b.shops ? ext(b.shops,"店舗一覧") : ""}
    </div>
    <div class="sharing"><button class="copy" data-copy="${b.id}">${icon("copy")}この工房のURLをコピー</button>${askBrand}</div>
    <input id="share-fallback" class="fallback" aria-label="工房紹介のURL" readonly hidden>`;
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
function quiz() {
  if (step === questions.length) {
    const {rows,filters,omit} = matchAnswers(answers);
    const prefs = [answers.how && methods[answers.how].name,answers.area,answers.wish && wishes[answers.wish]].filter(Boolean);
    const heading = !prefs.length ? "全国の工房" : omit ? "ご希望に近い工房" : "ご希望に合う工房";
    const intro = omit ? `すべての条件に合う工房がないため、${omit}の指定を外してご紹介します。` :
      prefs.length ? `選んだ条件に合う工房が${rows.length}件あります。` : "各工房の製法と受け取り時期を見比べてみてください。";
    return header("Your selection",heading,intro) + (prefs.length ? `<p class="eyebrow">選んだ条件　${prefs.join(" ／ ")}</p>` : "") +
      (filters.wish ? `<p class="hint">「${wishes[filters.wish]}」の対応は店舗や仕様によって異なります。</p>` : "") +
      smallResults(rows)+ `<div class="quiz-links"><button class="advance" data-result>一覧で絞り込む${arrow}</button><button class="textlink" data-restart>診断をやり直す</button></div>`;
  }
  const item = questions[step];
  return `<p class="eyebrow">ふたりの工房診断</p>${header(`Question　${num(step+1)} / 03`,item.title)}
    <div class="progress"><i style="width:${(step+1)*100/3}%"></i></div>` +
    group([...item.options,["","まだ決めていない"]].map(([value,label,hint])=>choice(label,`data-answer="${value}" aria-pressed="${answers[item.name]===value}"`,hint)));
}

function reading(a, i) {
  const related = [1,2,5,0,1,3][i];
  return `<p class="eyebrow">${a.category}</p>${header("Journal", a.title)}
    <div class="banner">${picture(a.image)}</div>
    <p class="intro">${a.intro}</p>
    ${a.body.map(p=>`<p class="prose">${p}</p>`).join("")}
    <div class="endnote">${ext(a.url,"関連記事を読む（メイデ）")}</div>
    ${group([choice("次の読みもの",`data-open="reading-${related+1}"`,articles[related].title),choice("工房を探す",'data-jump="directory"')])}`;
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
  <button class="advance" data-wish="hammer">槌目を選べる工房を見る${arrow}</button>`;
const about = () => `${header("Wanoma","環の間（わのま）")}
  <div class="banner wide">${picture("kobo","庭の緑を望む作業台と二脚の椅子")}</div>
  <p class="intro">一対の指輪を表す「環」と、ふたりが向き合う時間と空間を表す「間」。</p>
  <p class="prose">指輪をつくる数時間が、これからの暮らしの中で、何度も思い返したくなるひとときになるように。そんな願いを込めて、環の間と名づけました。</p>
  <h3>工房の選び方</h3><p class="prose">一本の金属から輪を仕立てる。ろうを削り、原型をつくる。職人が仕立てた指輪に、最後のひと手間を添える。環の間では、結婚指輪の制作にふたりが一工程でも携われる工房やブランドをご紹介しています。</p>
  <button class="advance" data-open="quiz">ふたりの工房診断へ${arrow}</button>`;
const partners = () => `${header("For ateliers","工房・ブランドの方へ")}
  <h3>無料掲載・情報の更新</h3>
  <p class="narrative">結婚指輪の制作にお客様ご自身が一工程でも携われる工房・ブランドの掲載を受け付けています。写真がない場合も、工房の基本情報と制作内容をご紹介できます。</p>
  <p class="narrative">写真の追加や内容の修正をご希望の方は、工房名と掲載URL、ご希望の内容をお知らせください。写真については、掲載許可とご提供方法を担当者から確認いたします。</p>
  <h3>取材・特集掲載のご相談</h3>
  <p class="narrative">こだわりの技法や工房の魅力を伝える有料の特集掲載、ウェブ集客のご相談は、運営会社の株式会社トライブメディアが承ります。</p>
  <p class="hint">お問い合わせは、現行サイト「メイデ」の窓口へ移ります。</p>${contact("掲載について相談する")}`;
const notes = () => `${header("Editorial notes","掲載情報と写真について")}
  <p class="narrative">「環の間」は株式会社トライブメディアが運営する「メイデ」のリニューアル案です。工房の公式サイトなどで公開されている情報をもとに編集しています。掲載は各社による監修や提携を示すものではありません。</p>
  <p class="narrative">2026年12月14日時点の制作案です。素材の相場やオプションによって料金や受け取り時期が変わります。ご予約に際しては各工房の公式サイトをご確認ください。</p>
  <p class="narrative">表紙、手仕事の特集、環の間の紹介には、AIで生成したイメージ写真を使用しています。特定の店舗や商品の写真ではありません。工房紹介と読みものの写真は「メイデ」掲載のものです。</p>
  <p class="narrative">保存した工房はお使いのブラウザ内に記録されます。診断への回答は外部に送信されません。</p>
  ${askBrand}`;

const screens = {menu, areas:areaChoices, methods:techniqueChoices, quiz, saved, search, story, meaning:about, notes, partners};
function canOpen(id) {
  return Object.hasOwn(screens,id) || (/^brand-/.test(id) && !!byId(id.slice(6))) ||
    (/^reading-\d+$/.test(id) && !!articles[Number(id.slice(8))-1]);
}
function paint(key, scroll = 0, focus) {
  screenId = key;
  $("#message").textContent = "";
  $("#back").hidden = !stack.length && !(key === "quiz" && step > 0);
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
  const key = id==="about" ? "meaning" : id;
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
  if (key === "quiz") {step = 0;answers = {};}
  if (key === "search") query = "";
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
  if (screenId === "quiz" && step > 0) {
    step--;
    paint("quiz");
    return;
  }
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
function jump(id, data) {
  if (panel.open) closeView();
  if (data) {setFilters(data);allBrands = true;updateList();writeParams();}
  history.replaceState(null,"","#"+id);
  const node = document.getElementById(id);
  node.setAttribute("tabindex","-1");
  node.focus({preventScroll:true});
  node.scrollIntoView();
}
let notifyTimer;
function notify(text) {
  clearTimeout(notifyTimer);
  $("#message").textContent = text;
  notifyTimer = setTimeout(()=>$("#message").textContent="",2700);
}
async function copyLink(id) {
  const value = location.href.split(/[?#]/)[0] + "#brand-" + id;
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
  const el = e.target.closest("button,a");
  if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const d=el.dataset;
  const hash = el.getAttribute("href");
  if (hash?.startsWith("#") && canOpen(hash.slice(1))) {e.preventDefault();enter(hash.slice(1));}
  else if (d.open) enter(d.open);
  else if (d.close!==undefined) dismiss();
  else if (d.move) turnPage(Number(d.move));
  else if (d.jump) jump(d.jump);
  else if (d.save) toggleSave(el);
  else if (d.copy) copyLink(d.copy);
  else if (d.all!==undefined) jump("directory",{});
  else if (d.region) jump("directory",{area:d.region});
  else if (d.how) jump("directory",{how:d.how});
  else if (d.wish) jump("directory",{wish:d.wish});
  else if (d.query) {
    query=d.query;
    $(".search-box input").value = query;
    updateHits();
  } else if (d.category) {
    category=d.category;
    allArticles=false;
    updateJournal();
    writeParams();
    $('#categories [aria-pressed="true"]').focus({preventScroll:true});
  } else if (d.answer!==undefined) {
    answers[questions[step].name]=d.answer;
    step++;
    paint("quiz");
  } else if (d.restart!==undefined) {
    step=0;answers={};paint("quiz");
  } else if (d.result!==undefined) jump("directory",matchAnswers(answers).filters);
});
function route() {
  const key = location.hash.slice(1);
  if (panel.open && screenId !== key) closeView();
  if (!panel.open && canOpen(key)) enter(key,true);
}
window.addEventListener("popstate",()=>{
  const u = new URL(location.href);
  if (Object.entries(getFilters()).some(([k,v]) => (u.searchParams.get(k)||"")!==v) ||
    (u.searchParams.get("topic")||categories[0])!==category ||
    (u.searchParams.get("list")==="all")!==allBrands || (u.searchParams.get("journal")==="all")!==allArticles) readParams();
  route();
});
window.addEventListener("hashchange",route);
window.addEventListener("pageshow",()=>{if(panel.open) panel.scrollTop = 0;});
readParams();
route();
