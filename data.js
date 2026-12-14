const methods = {
  metal: { name: "金属を叩く", caption: "鍛造・彫金", text: "金属の棒を曲げ、叩いて磨く", icon: "hammer" },
  wax: { name: "原型を削る", caption: "ワックス・鋳造", text: "ロウを削り、形を自由に作る", icon: "wax" },
  part: { name: "一部の工程に携わる", caption: "工程の一部に参加", text: "模様を刻む、ふたつに分かつなど、職人と工程を分け合う", icon: "rings" }
};
const regions = {
  "北海道・東北": ["北海道","青森","岩手","秋田","宮城"],
  "関東": ["東京","神奈川","千葉","埼玉"],
  "中部": ["愛知","静岡","長野"],
  "関西": ["大阪","京都","兵庫"],
  "中国・四国": ["広島","岡山"],
  "九州・沖縄": ["福岡","沖縄"]
};
const wishes = {
  today: "当日持ち帰り", script: "手書き刻印", film: "制作動画つき", private: "貸切工房",
  hammer: "槌目模様", wave: "ウェーブ", gem: "石留め", wood: "木目金"
};

const wedding = [
  {
    id: "kamakura", name: "鎌倉彫金工房", reading: "かまくらちょうきんこうぼう Kamakura Chokin Kobo",
    places: { 神奈川:"鎌倉・横浜元町", 東京:"蔵前", 大阪:"中崎町" },
    title: "金属を曲げるところから、最後の磨きまで。",
    experience: "棒状の金属を切って丸め、つなぎ目を溶接。木槌で少しずつ輪を整え、表面を磨きます。金槌で模様を打つ「つちめ」なら、一打ごとに表情が変わります。",
    options: ["hammer","script","wave","gem"], materials: "プラチナ900、K18ゴールド各色",
    price: "素材や幅、追加加工により変動。公式サイトで1本ずつ見積もれます。",
    courses: [{type:"metal", name:"手作り結婚指輪", time:"約3時間", delivery:"最短当日", today:true}],
    note: "石留めなどの追加加工は約4〜5週間のお預かり。内側の通常刻印なら当日受け取れます。",
    url: "https://kamakura-chokin.com/course/marriage/"
  },
  {
    id:"tsuibu", name:"ついぶ東京工房", reading:"ついぶとうきょうこうぼう tsuibu",
    places:{ 東京:"原宿・表参道" },
    title:"原宿の工房で、金属を叩くか、原型を削るか。",
    experience:"端正な形が好きなら、棒状の金属から仕上げまでを体験するシンプルリングコースへ。形をじっくり考えたいふたりには、何度か工房に通って原型を作るコースもあります。",
    options:["hammer","wave","gem"], materials:"プラチナ900、K18ゴールド各色",
    price:"1本あたり、シンプルは約9万〜22万円、ワックスは約15万〜28万円。",
    courses:[{type:"metal",name:"シンプルリング", time:"約3時間", delivery:"最短当日",today:true},{type:"wax",name:"ワックスデザイン", time:"1回約3時間", delivery:"約5週間"}],
    note:"ワックスは2〜4回来店が目安。シンプルでも石留めなどを追加する場合は後日のお渡しです。",
    url:"https://tsuibutokyo.com/wedding-ring"
  },
  {
    id:"aigis",name:"AIGIS",reading:"アイギス あいぎす",
    places:{ 東京:"表参道", 千葉:"千葉", 大阪:"梅田・中崎町" },
    title:"指輪を作るふたりの表情も、写真と動画に。",
    experience:"鍛造では熱した金属を丸め、叩いて形を整えます。模様や曲線にこだわるなら、ロウを削って原型を作るコースも。制作中のふたりの姿を写真と動画で残せます。",
    options:["script","gem","film","hammer"], materials:"プラチナ、K18ゴールド各色など",
    price:"1本あたり、鍛造は53,000円から、ワックスは100,000円から。幅やサイズで変わります。",
    courses:[{type:"metal",name:"鍛造",time:"2〜3時間",delivery:"当日〜2か月",today:true},{type:"wax",name:"ワックス",time:"3〜4時間",delivery:"1.5〜2か月"}],
    note:"当日受け取りを希望する場合は、対応デザインと追加加工の有無を店舗にご確認ください。",
    url:"https://aigis-ring.com/marriage-ring/"
  },
  {
    id:"uchimari",name:"uchimari",reading:"ウチマリ うちまり",
    places:{東京:"神楽坂",大阪:"北浜"},
    title:"貸切のアトリエで、指輪に模様を刻む。",
    experience:"ライトコースなら、用意された指輪の土台に模様をつけるところから参加できます。ベーシックでは筒状のワックスを切り出すところから。どちらも一組ずつの貸切です。",
    options:["private","film"], materials:"プラチナ900、K14・K18ゴールドなど",
    price:"公式の制作例はプラチナ900、幅2.5mm、後光彫りで1本179,300円。号数による追加料金あり。",
    courses:[{type:"part",name:"ライト",time:"約2時間半",delivery:"入金後最長2か月"},{type:"wax",name:"ベーシック",time:"約4時間",delivery:"入金後最長2か月"}],
    note:"作るのはどちらも指輪の原型です。選べるデザインと料金は共通で、当日にコースを変更できます。",
    url:"https://www.uchimari.com/faq/", more:["価格例","https://www.uchimari.com/marriage_price/"]
  },
  {
    id:"crafy",name:"CRAFY",reading:"クラフィ くらふぃ",
    places:{ 東京:"目黒・表参道・吉祥寺", 神奈川:"鎌倉", 埼玉:"川越", 長野:"軽井沢", 京都:"京都", 大阪:"大阪", 広島:"広島" },
    title:"ふたりの作業風景を、一本のムービーに。",
    experience:"金属を溶接し、叩いて磨くところまで体験できます。複雑な形にしたいならワックスを削る方法も。制作の様子は撮影・編集した映像で受け取れます。",
    options:["film","script","gem"], materials:"プラチナ、ゴールド各色など",
    price:"1本の制作費11,000円に、重さに応じた金属代とオプション料金が加わります。",
    courses:[{type:"metal",name:"金属加工",time:"2時間半〜3時間",delivery:"最短当日",today:true},{type:"wax",name:"ワックス制作",time:"2時間半〜3時間",delivery:"2週間〜1.5か月"}],
    note:"金属加工でも石留めは約2週間から。制作前に見積もりを確認できます。",
    url:"https://www.kochentertainment.com/handmade/marriage-ring/",more:["料金の仕組み","https://www.kochentertainment.com/price/"]
  },
  {
    id:"mokumeganeya",name:"杢目金屋",reading:"もくめがねや Mokumeganeya",
    places:{ 宮城:"仙台",東京:"銀座・新宿",神奈川:"横浜",千葉:"千葉・柏",埼玉:"大宮",静岡:"静岡",愛知:"名古屋",大阪:"梅田・阿倍野",京都:"京都",兵庫:"神戸三宮",広島:"広島" },
    title:"つながった二つの指輪を、ふたりで分け合う。",
    experience:"「つながるカタチ」では、職人がひと続きの木目模様から作った二つのリングを、ふたりの手で上下に動かして分け合います。分けた跡も一対の指輪のしるしになります。",
    options:["wood"], materials:"色の異なる金属を重ねて作る木目金",
    price:"公式の購入平均はペアで55万〜60万円前後。分け合う体験は有料です。",
    courses:[{type:"part",name:"わかちあうセレモニー",time:"店舗に確認",delivery:"制作開始から約2か月"}],
    note:"対象は「つながるカタチ」。注文、セレモニー、受け取りと、複数回に分けてお店を訪れます。",
    url:"https://www.mokumeganeya.com/tsunagaru/",more:["直営店一覧","https://www.mokumeganeya.com/shop/"]
  },
  {
    id:"ringram",name:"ringram",reading:"リングラム りんぐらむ",
    places:{北海道:"函館",青森:"弘前・青森・八戸・下田",秋田:"秋田",岩手:"盛岡",宮城:"仙台",東京:"表参道",神奈川:"横浜元町",愛知:"名古屋",京都:"京都",大阪:"梅田",兵庫:"神戸",広島:"広島",福岡:"福岡"},
    title:"好きな幅を選び、金属を一つの輪に。",
    experience:"彫金コースはリングの幅を選び、金属を丸めて仕上げます。ワックスコースでは、ロウのような素材で作った原型を職人に託します。",
    options:["gem"], materials:"彫金はプラチナ900、K18イエロー・ピンクゴールド",
    price:"彫金コースの加工料は0円。金属代と、選んだオプションの料金がかかります。",
    courses:[{type:"metal",name:"彫金制作",time:"約3時間",delivery:"最短当日",today:true},{type:"wax",name:"ワックス制作",time:"約3時間",delivery:"約1〜1.5か月",areas:["宮城","東京","神奈川","愛知","大阪","兵庫","広島","福岡"]}],
    note:"石を入れる場合は彫金でも約4週間。ワックス制作は仙台・表参道・横浜元町・名古屋・大阪梅田・神戸・広島・福岡店に対応しています。",
    url:"https://ringram.jp/bridal/engraving/",more:["ワックス制作","https://ringram.jp/bridal/wax/"], shops:"https://ringram.jp/shop/"
  },
  {
    id:"smith",name:"工房Smith札幌",reading:"こうぼうすみす さっぽろ スミス",
    places:{北海道:"札幌"},
    title:"札幌で、切り出しから磨きまでを体験。",
    experience:"指のサイズに合わせて金属を切り、つないで木槌で丸く整えたら、最後は自分で磨きます。ロウから形を削り出して、職人が金属に仕上げる方法も選べます。",
    options:["script","gem"], materials:"プラチナ、K18ゴールドなど",
    price:"1本の基本料金11,000円に、貴金属代と追加加工の料金が加わります。",
    courses:[{type:"metal",name:"彫金工法",time:"約2〜3時間",delivery:"当日〜3週間",today:true},{type:"wax",name:"WAX工法",time:"約2〜3時間",delivery:"3週間〜"}],
    note:"完全予約制。石留めなどを依頼する場合は、仕上がる日を予約時に相談しておきましょう。",
    url:"https://sapporo-smith.jp/course-marriage/"
  },
  {
    id:"renri",name:"renri",reading:"レンリ れんり",
    places:{神奈川:"横浜"},
    title:"色味の異なるゴールドを、横浜で見比べる。",
    experience:"職人とデザインを相談し、一本の金属から指輪を作ります。ピンクやグリーンなどのゴールドを選び、ハンマーで表面に表情をつけることもできます。",
    options:["hammer","gem"], materials:"プラチナ900、イエロー・グリーン・グレーゴールドなど",
    price:"制作料金22,000円から。別途、材料費とオプション加工費がかかります。",
    courses:[{type:"metal",name:"手作り結婚指輪",time:"相談込み約3時間",delivery:"最短当日",today:true}],
    note:"シンプルなデザインで追加加工がない場合は当日受け取り可。石留めなどを加える場合は約4週間です。",
    url:"https://renri.jp/marriage/"
  },
  {
    id:"kuno",name:"ケイウノ",reading:"K.UNO けいうの",
    places:{東京:"自由が丘",愛知:"名古屋・本山",大阪:"心斎橋",岡山:"岡山",福岡:"福岡",沖縄:"おもろまち"},
    title:"デザインを相談してから、別の日にふたりで制作。",
    experience:"初回はデザインの打ち合わせ。制作日には、金属を成形するか、ワックスで原型を作ります。繊細な形を希望する場合は、デザイン画を見ながら相談できます。",
    options:["gem"], materials:"プラチナ950、K18ゴールド各色など",
    price:"ワックスコースはペアでK18が188,100円から、プラチナが219,300円から。",
    courses:[{type:"metal",name:"貴金属",time:"約2時間",delivery:"最短で制作日当日",today:true},{type:"wax",name:"ワックス",time:"約2時間",delivery:"制作日から約3週間"}],
    note:"制作日は初回相談の2週間後以降です。手作りコースに対応する店舗に事前にご相談ください。",
    url:"https://www.k-uno.co.jp/diy/plan/marriage/wax/",more:["貴金属コース","https://www.k-uno.co.jp/diy/plan/marriage/metal/"]
  }
];

const articles = [
  {
    category: "作り方", title:"金属を叩く、ろうを削る。鍛造と鋳造の違い",
    photo:{file:"tools",width:750,height:500,alt:"木槌や金槌、リングゲージに囲まれた指輪"},
    intro:"ふたりが手を動かす時間を想像すると、向いている作り方が見えてきます。",
    body:["鍛造では、棒状の金属を曲げて輪にし、叩いて形を整えます。ハンマーの跡を模様として残すのも楽しみのひとつ。完成した指輪をその日に着けて帰れる工房もあります。","ワックスを用いた鋳造では、ふたりが作るのはロウの原型。丸みやひねりを少しずつ削り出します。金属に置き換える工程は工房に任せるため、受け取りは後日です。","予約のときは、希望のデザインを見せて「どこまで自分たちで作れますか」と聞いてみてください。"],
    url:"https://madey.jp/tips/＜手作り結婚指輪＞鋳造と鍛造、違い＆選び方は/"
  },
  {
    category:"素材・デザイン", title:"プラチナとゴールド、ふたりに似合う色の選び方",
    photo:{file:"metal",width:600,height:600,alt:"金色と銀色の地金を組み合わせた槌目の指輪"},
    intro:"ふだん身に着けている時計やアクセサリーを、試着の日に持っていきましょう。",
    body:["まずは幅と形が同じ指輪を並べて、色だけを比べてみます。プラチナの白い輝きとイエローゴールドの温かさ。お店の照明と窓際の光でも、印象が変わります。","手元をじっと見るだけでなく、少し離れて鏡に映してみましょう。いつもの服や時計となじむか、全身で見ると判断しやすくなります。","好きな色が違ったら、幅や表面の仕上げをおそろいに。色を変えても、ふたりらしい一対になります。"],
    url:"https://madey.jp/tips/結婚指輪はプラチナ？それともゴールド？お気に/"
  },
  {
    category:"選び方", title:"工房を訪ねる前に、相談したい三つのこと",
    photo:{file:"column-scene",width:840,height:560,alt:"指輪のデザインを相談しながらスケッチを描く手元"},
    intro:"お店に行く前に、どんな時間を過ごしたいかをふたりで話してみましょう。",
    body:["ひとつめは、手を動かしたい工程。仕上げまで自分たちで磨きたいか、模様をつける工程だけに集中したいかで、選ぶコースが変わります。","ふたつめは、2本分の総額。表示金額に金属代は含まれるか、刻印や石留めにいくら加わるかを確認します。","最後は、いつから着けたいか。前撮りに使うなら、式の日よりも前撮りの日をお店に伝えましょう。サイズ直しの日数も含めて相談できると安心です。"],
    url:"https://madey.jp/tips/手作り結婚指輪はこんな人におすすめ！メリット/"
  },
  {
    category:"作り方", title:"指輪の内側に、ふたりだけの言葉を刻む",
    photo:{file:"pair",width:828,height:827,focus:"bottom",alt:"鎌倉彫金工房の銀色とピンクゴールドの結婚指輪"},
    intro:"同じ文字を刻むほかに、お互いへの言葉を交換する選び方もあります。",
    body:["指輪の内側は、着けているときには見えない小さな手紙のような場所。イニシャルと記念日にしたり、ふたつ並べると一文になる短い言葉を選んだり。まずは紙に書き出して比べてみましょう。","使える記号や文字数は幅とサイズでも変わります。手書きの文字にしたい場合は、原稿の渡し方と追加料金、完成日を確認してください。"],
    url:"https://madey.jp/tips/2人の絆をより強くする♡結婚指輪の刻印は何を入/"
  },
  {
    category:"選び方", title:"指になじむ幅と形を、試着で見つける",
    photo:{file:"column-pair",width:750,height:500,alt:"トレーに並ぶ幅や形の異なる指輪の見本"},
    intro:"数字ではほんの少しの幅の差も、指に通すと印象が変わります。",
    body:["試着の最初は、同じ素材で細め、やや太めのふたつを比べます。次に、同じ幅で、角の丸い甲丸と平らな平打ちを試しましょう。ひとつずつ条件を変えると、好きな理由が見つかります。","軽く手を握って、隣の指に当たる感覚も確かめて。婚約指輪と重ねて使いたいなら、試着のときに一緒に着けてみるのがおすすめです。"],
    url:"https://madey.jp/tips/細い指、太い指自分に似合うリングを知りたい/"
  },
  {
    category:"素材・デザイン", title:"結婚指輪にダイヤモンドを添えるなら",
    photo:{file:"diamond",width:400,height:400,focus:"78%",alt:"花のそばに置いた一粒のダイヤモンドが輝く指輪"},
    intro:"石の大きさだけでなく、位置と留め方にもふたりの好みが表れます。",
    body:["一粒を正面に置くと、手元を動かすたびに光が集まります。小さな石をいくつか並べると、指に沿うラインが際立ちます。ふたりだけのしるしにするなら、内側にあしらう方法もあります。","毎日着けたい人は、石の出っ張りや手触りをサンプルで確認してみましょう。後から石を足せるかどうか、メンテナンスの方法もお店に聞いておくと選びやすくなります。"],
    url:"https://madey.jp/tips/今さら聞けない！ダイヤモンドの基本を知りたい/"
  }
];
const weddingPrices = {
  kamakura: [[246000,"試算","公式の見積もり例は1本123,000円。同じ仕様を2本選んだ場合の試算です。"]],
  tsuibu: [[180000,"〜","1本約9万〜22万円を2本で試算。"],[300000,"〜","1本約15万〜28万円を2本で試算。"]],
  aigis: [[106000,"〜","鍛造1本53,000円からの2本分。"],[200000,"〜","ワックス1本100,000円からの2本分。"]],
  uchimari: [[358600,"例","プラチナ900、2.5mm幅に後光彫りを施した2本の例。"]],
  crafy: [[188000,"〜","ストレート、約2mm幅のPt950とK18ピンクゴールドの例。金属代70,000円〜と96,000円〜、制作費2本22,000円の合計。"]],
  mokumeganeya: [[550000,"平均帯","公式のペア平均55万〜60万円前後をもとに表示。わかちあう体験料は別途必要です。"]],
  ringram: [[151200,"〜","公式の彫金制作例、68,900円〜と82,300円〜の合計。追加加工は別途。"],[249700,"〜","ワックス制作例、132,000円〜と117,700円〜の合計。追加加工は別途。"]],
  smith: [[240000,"目安","公式の予算の目安は2本24万〜30万円程度。"]],
  renri: [[255000,"例","公式の制作例にある154,000円と101,000円の合計。"]],
  kuno: [[120000,"台〜","1.8mm幅、1本6万円台からの2本分。ペア割引適用前の参考額です。"],[188100,"〜","K18を2本作る場合の金額。"]]
};
const engagement = [
  {
    id:"kamakura",title:"輪を磨き上げ、一粒の輝きを職人に託す。",
    experience:"金属を曲げてつなぎ、木槌で丸く整えます。やすりと研磨で表面を仕上げたら、選んだダイヤモンドの取り付けを職人に任せます。",
    options:["script","wave","hammer","gem"],materials:"プラチナ900、K18ゴールド各色",
    price:"指輪本体に、ダイヤモンド代と追加加工費がかかります。",
    courses:[{type:"metal",name:"手作り婚約指輪",time:"約3時間",delivery:"約4〜5週間",quote:[143700,"試算","公式の指輪本体の試算例123,000円に、0.03ctのダイヤ20,700円を加算。石の留め方や加工により変動します。"]}],
    note:"0.03ctのダイヤは爪留めの対象外です。デザインと石のサイズを一緒に相談してみてください。",
    url:"https://kamakura-chokin.com/course/engage/"
  },
  {
    id:"tsuibu",title:"日常になじむ細身の指輪から、曲線の美しい一本まで。",
    experience:"棒状の材料を曲げるシンプルリング、ろうを削るワックスリング、細身のグレインダイヤリングから選べます。石留めは工房のスタッフが担当します。",
    options:["gem"],materials:"プラチナ900、K18ゴールドなど",
    price:"グレインダイヤリングはダイヤと加工費を含めた定額制。ほかのコースは石やデザインにより変わります。",
    courses:[
      {type:"metal",name:"グレインダイヤリング",time:"工房に確認",delivery:"工房に確認",quote:[88000,"定額","指輪・ダイヤモンド・加工費を含むグレインダイヤリングの価格。"]},
      {type:"metal",name:"シンプルリング",time:"約3時間",delivery:"約3週間",quote:[253400,"例","プラチナ900、0.15ct、甲丸型、2.5mm幅の例。"]},
      {type:"wax",name:"ワックスリング",time:"制作で2回来店",delivery:"約5週間",quote:[276000,"例","プラチナ900、0.2ct、ウェーブ、2.5mm幅の例。"]}
    ],
    note:"完成までの期間はコースと追加加工によって異なります。石を留める日数も含めてご確認ください。",
    url:"https://tsuibutokyo.com/engagedment-ring"
  },
  {
    id:"aigis",title:"鍛造とワックス、贈りたい形から製法を選ぶ。",
    experience:"鍛造では火で熱した金属を丸め、叩いて指輪を作ります。原型を形づくるワックスでは、細かな曲線もデザインに取り込めます。",
    options:["gem"],materials:"プラチナ、ゴールドなど",
    price:"石のグレード、素材、幅などにより変わります。コースの表示価格に含まれる内容は店舗でお確かめください。",
    courses:[
      {type:"metal",name:"鍛造",time:"2〜3時間",delivery:"当日〜2か月",today:true,quote:[88000,"〜","鍛造コースの公式表示額。ダイヤの仕様により変動します。"]},
      {type:"wax",name:"ワックス",time:"2〜3時間",delivery:"1.5〜2か月",quote:[200000,"〜","ワックスコースの公式表示額。石や意匠により変動します。"]}
    ],
    note:"当日に受け取りたい方は、ご希望の石とデザインで対応できるか、来店前にお確かめください。",
    url:"https://aigis-ring.com/engagement-ring/"
  },
  {
    id:"uchimari",title:"原型に、相手を思い浮かべた模様を刻む。",
    experience:"チューブ状のろうから指輪の原型を切り出すベーシックと、用意された土台に模様や形を施すライト。金属に仕立てる工程と石留めは職人に託します。",
    options:["gem","private"],materials:"プラチナ900、K18ゴールドなど",
    price:"リング、ダイヤモンド、石枠、追加加工の内容で決まります。",
    courses:[{type:"part",name:"ライト",time:"約2時間",delivery:"約2か月"},{type:"wax",name:"ベーシック",time:"約3時間",delivery:"約2か月"}],
    quote:[292600,"〜","掲載例のリング132,000円、ダイヤ126,500円〜、石枠34,100円の合計。"],
    note:"土台から形づくりたいか、デザインする工程に集中したいかでコースを選べます。",
    url:"https://www.uchimari.com/engage/",more:["価格例","https://www.uchimari.com/engage_price/"]
  },
  {
    id:"crafy",title:"ろうから削り出す一本と、制作中の記録。",
    experience:"ワックスを切って、少しずつ理想の形に削ります。原型を金属に置き換え、ダイヤモンドを留めるのは職人の仕事。制作中の様子は映像に残ります。",
    options:["gem","film"],materials:"プラチナ、ゴールド各色など",
    price:"1本の制作費に金属とダイヤモンドの料金が加わります。",
    courses:[{type:"wax",name:"婚約指輪制作",time:"約2時間半",delivery:"約2週間〜1.5か月",quote:[110000,"例","プラチナ950、0.05ctのフクリン留めの例。制作費11,000円と指輪代99,000円の合計。"]}],
    note:"完成品の受け取りには制作後の日数が必要です。贈る予定日を伝えておきましょう。",
    url:"https://www.kochentertainment.com/handmade/engagementring/course/",more:["料金の仕組み","https://www.kochentertainment.com/price/"]
  },
  {
    id:"ringram",title:"甲丸と平打ち。細身の輪の輪郭を選ぶ。",
    experience:"棒状の金属を曲げて、婚約指輪の腕を形づくります。完成した土台にダイヤモンドを留めるのは工房の職人です。",
    options:["gem"],materials:"プラチナ900、K18イエロー・ピンクゴールド",
    price:"指輪本体・台座とダイヤモンドを合わせた金額になります。金属の重さと選ぶ石によって変動します。",
    courses:[{type:"metal",name:"婚約指輪 彫金制作",time:"約2〜3時間",delivery:"約4週間",quote:[103100,"試算","公式の制作例89,900円〜に、石代13,200円〜を合算した試算です。石の組み合わせは店舗にご確認ください。"]}],
    note:"対応店舗と石留めの仕様は、公式サイトの店舗一覧でご確認ください。",
    url:"https://ringram.jp/bridal/engraving_eng/",shops:"https://ringram.jp/shop/"
  },
  {
    id:"smith",title:"札幌で、石を引き立てる輪を手で仕上げる。",
    experience:"金属を叩いて仕立てる彫金と、ろうで原型を形づくるWAXから選べます。細かな石留めや加工は職人が担当します。",
    options:["gem"],materials:"プラチナ、K18ゴールドなど",
    price:"基本料金に貴金属代と石・オプションの料金を加えます。",
    courses:[{type:"metal",name:"彫金工法",time:"約2〜3時間",delivery:"当日〜3週間",today:true},{type:"wax",name:"WAX工法",time:"約2〜3時間",delivery:"3週間〜"}],
    quote:[150000,"目安","公式のよくある質問で紹介されている15万〜20万円前後を参考に表示。"],
    note:"当日受け取りはデザインにより異なります。特殊な石枠は約1か月を見込んでください。",
    url:"https://sapporo-smith.jp/course-engagement/"
  },
  {
    id:"renri",title:"横浜・馬車道で、石に似合う色を探す。",
    experience:"デザインや予算をアトリエで相談し、金属をハンマーで叩いて輪を仕立てます。ダイヤモンドの取り付けと仕上げは職人が引き受けます。",
    options:["gem"],materials:"プラチナ、K18ゴールドなど",
    price:"金属の種類と量、ダイヤモンドの大きさや品質で変わります。",
    courses:[{type:"metal",name:"手作り婚約指輪",time:"工房に確認",delivery:"約1〜1.5か月",quote:[176000,"例","公式の婚約指輪の制作例から。石の品質やデザインで変動します。"]}],
    note:"完成した指輪の当日受け取りはできません。サイズが分からない場合は、贈った後のお直しを相談できます。",
    url:"https://renri.jp/engagement/"
  },
  {
    id:"kuno",title:"指輪を磨き、ダイヤモンドを支える石座まで。",
    experience:"平らな地金から輪を作り、つなぎ目を整えて磨いた後、石を支える石座を取り付けます。職人が指輪を預かり、石を留めて仕上げます。",
    options:["gem"],materials:"プラチナ950、K18ゴールド各色",
    price:"センターダイヤを含まないK18の指輪本体は128,000円から。下の参考例はダイヤ込みです。",
    courses:[{type:"metal",name:"貴金属コース",time:"4時間〜",delivery:"制作の1週間後以降",quote:[212700,"例","K18、6本爪のダイヤモンドを含む公式制作例。"]}],
    note:"初回の相談から制作日までは2週間以上必要です。石留めの日数も含めて計画を立てましょう。",
    url:"https://www.k-uno.co.jp/diy/plan/engagement/"
  }
];
wedding.forEach(b=>{
  const rates = weddingPrices[b.id];
  b.kind = "wedding";
  b.courses.forEach((c,i)=>{c.quote=rates[i] || rates[0];});
});
engagement.forEach(b=>{
  const base=wedding.find(a=>a.id===b.id);
  Object.assign(b,{kind:"engagement",name:base.name,reading:base.reading,places:base.places});
  b.courses.forEach(c=>{c.quote=c.quote||b.quote;});
});
const catalog = {wedding, engagement};
const ringNames = {wedding:"結婚指輪", engagement:"婚約指輪"};
