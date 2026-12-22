/** Text in Turkish, English and Japanese, in that order. */
export type L3 = readonly [tr: string, en: string, ja: string];

/** What a player can actually see on a slide. */
export const TRAITS = {
  hairs: ["Kenarda basit tüyler", "Simple hairs along the edge", "縁に並ぶ単純な毛"],
  longhairs: ["Uzun, kıvrık dikencikler", "Long, curved bristles", "長く曲がった剛毛"],
  starhairs: ["Yıldız biçimli tüyler", "Star-shaped hairs", "星形の毛"],
  disc: [
    "Ortada birleşip disk oluşturan kollar",
    "Arms fused into a central disc",
    "中央で円盤状に合わさる腕",
  ],
  green: ["Sık dizilmiş küçük hücreler", "Tightly packed small cells", "ぎっしり並ぶ小さな細胞"],
  dark: ["Işık geçirmeyen koyu doku", "Dark tissue that blocks the light", "光を通さない暗い組織"],
  hollow: ["Boş ya da çok açık merkez", "Hollow or very pale centre", "空洞または淡い中心部"],
  angular: ["Köşeli dış hat", "Angular outline", "角ばった輪郭"],
  pith: [
    "Ortada iri, yuvarlak hücreler",
    "Large round cells in the middle",
    "中央の大きな丸い細胞",
  ],
  shrinking: [
    "Kenara doğru küçülen hücreler",
    "Cells that shrink towards the edge",
    "縁に向かって小さくなる細胞",
  ],
  airspaces: [
    "İnce duvarlı geniş hava boşlukları",
    "Wide air spaces with thin walls",
    "薄い壁に囲まれた広い空隙",
  ],
  strand: [
    "Belirgin bir iletim demeti",
    "A distinct conducting strand",
    "はっきりした通道組織の束",
  ],
  oilcells: [
    "Dağınık, belirgin salgı hücreleri",
    "Scattered, distinct secretory cells",
    "散在するはっきりした分泌細胞",
  ],
  uniform: [
    "Belirgin deseni olmayan ince doku",
    "Fine tissue with no clear pattern",
    "はっきりした模様のない細かい組織",
  ],
  darknet: ["Koyu, düzensiz hücre ağı", "Dark, irregular cell network", "暗く不規則な細胞の網目"],
  scattered: ["Dağınık iletim demetleri", "Scattered vascular bundles", "散在する維管束"],
  ridged: ["Çıkıntılı dış kenar", "Ridged outer edge", "隆起のある外縁"],
  midrib: ["Aşağı doğru şişkin orta damar", "Midrib that bulges downwards", "下側にふくらむ主脈"],
  blade: [
    "Damarın iki yanında ince yaprak ayası",
    "Thin leaf blade on both sides of the vein",
    "葉脈の両側に伸びる薄い葉身",
  ],
  crescent: ["Hilal biçimli damar demeti", "Crescent-shaped vein bundle", "三日月形の維管束"],
  grains: ["Serbest polen taneleri", "Loose pollen grains", "ばらばらの花粉粒"],
  oval: ["Oval, badem biçimli taneler", "Oval, almond-shaped grains", "楕円形・アーモンド形の粒"],
  poresrim: [
    "Kenarında gözenekleri olan yuvarlak taneler",
    "Round grains with pores on the rim",
    "縁に孔のある丸い粒",
  ],
  furrow: ["Tane boyunca uzanan oluk", "Furrow along the grain", "粒に沿って走る溝"],
  spines: ["Dikenli küreler", "Spiny spheres", "とげのある球"],
  ring: [
    "Kesintisiz iletim dokusu halkası",
    "Unbroken ring of conducting tissue",
    "途切れない通道組織の環",
  ],
  wings: [
    "Gövdede karşılıklı iki çıkıntı",
    "Two opposite ridges on the stem",
    "茎の向かい合う2本の稜",
  ],
  lobed: ["Yıldız gibi loblu kesit", "Star-like, lobed section", "星のように裂けた断面"],
  resin: [
    "Halkanın dışında reçine kanalları",
    "Resin ducts outside the ring",
    "環の外側にある樹脂道",
  ],
  darkcells: [
    "Kabukta tek tek koyu hücreler",
    "Single dark cells in the bark",
    "皮層に点在する暗い細胞",
  ],
  skin: [
    "Tek sıra belirgin dış hücreler",
    "One clear row of outer cells",
    "一列に並ぶ明瞭な表皮細胞",
  ],
  veins: ["Açık renkli damar ağı", "Pale network of veins", "淡い色の葉脈の網目"],
} satisfies Record<string, L3>;
export type Trait = keyof typeof TRAITS;

export type Kind = "stem" | "leaf" | "root" | "pollen" | "hair";
export const KIND_NAMES: Record<Kind, L3> = {
  stem: ["Gövde kesiti", "Stem section", "茎の断面"],
  leaf: ["Yaprak kesiti", "Leaf section", "葉の断面"],
  root: ["Kök / köksap kesiti", "Root or rhizome section", "根・根茎の断面"],
  pollen: ["Polen", "Pollen", "花粉"],
  hair: ["Yüzey tüyleri", "Surface hairs", "表面の毛"],
};

export type Credit = { by: string; license: string; page: string };
export type Species = {
  id: string;
  name: L3;
  sci: string;
  kind: Kind;
  /** Slide shown as the suspect's sample. */
  slide: string;
  /** Slide shown as evidence; a second photo of the same plant when there is one. */
  evidence?: string;
  /** The two structures the player should recognise. */
  traits: readonly [Trait, Trait];
  /** Arguably visible as well, so never offered as a wrong answer. */
  also: readonly Trait[];
  fact: L3;
  /** Record in the Etnoherba atlas, only where the species is the same. */
  atlas?: string;
  photo?: { src: string } & Credit;
  /** Missing for photos taken by the club. */
  credit?: Credit;
  evidenceCredit?: Credit;
};

const commons = (by: string, license: string, file: string): Credit => ({
  by,
  license,
  page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`,
});
const plantPhoto = (file: string, by: string, license: string, name: string) => ({
  src: `/plant-photos/${file}.jpg`,
  ...commons(by, license, name),
});
const slide = (n: number) => `/mikroskop/s${String(n).padStart(2, "0")}.webp`;

export const SPECIES: readonly Species[] = [
  {
    id: "fig",
    name: ["İncir", "Fig", "イチジク"],
    sci: "Ficus carica",
    kind: "leaf",
    slide: slide(1),
    traits: ["hairs", "green"],
    also: ["shrinking", "uniform", "dark", "skin", "blade", "midrib"],
    atlas: "ege-6",
    fact: [
      "İncir aslında içe dönmüş bir çiçek topluluğudur: yüzlerce küçük çiçek meyvenin içinde açar.",
      "A fig is really an inside-out cluster of flowers: hundreds of tiny blooms open inside it.",
      "イチジクの実は、内側に向かって咲く花の集まり。中に何百もの小さな花が隠れている。",
    ],
  },
  {
    id: "geranium",
    name: ["Itır", "Rose geranium", "ローズゼラニウム"],
    sci: "Pelargonium graveolens",
    kind: "stem",
    slide: slide(2),
    traits: ["hairs", "green"],
    also: ["longhairs", "uniform", "dark", "angular", "ridged"],
    fact: [
      "Itırın gül kokusu, yapraklarındaki salgı tüylerinde üretilen uçucu yağdan gelir.",
      "Its rose scent comes from essential oil made in glandular hairs on the leaves.",
      "バラのような香りは、葉の腺毛でつくられる精油によるもの。",
    ],
  },
  {
    id: "sage",
    name: ["Adaçayı", "Sage", "セージ"],
    sci: "Salvia sp.",
    kind: "stem",
    slide: slide(3),
    traits: ["hollow", "angular"],
    also: ["green", "ridged", "ring", "lobed", "hairs", "pith"],
    fact: [
      "Dört köşeli gövde, nane ve lavantayı da içeren ballıbabagiller ailesinin tanıtıcı özelliğidir.",
      "A four-cornered stem is a hallmark of the mint family, which also includes mint and lavender.",
      "四角い茎は、ミントやラベンダーも含むシソ科の目印。",
    ],
  },
  {
    id: "lavender",
    name: ["Lavanta", "Lavender", "ラベンダー"],
    sci: "Lavandula sp.",
    kind: "stem",
    slide: slide(4),
    traits: ["pith", "shrinking"],
    also: ["hairs", "longhairs", "airspaces", "skin", "green", "uniform"],
    fact: [
      "Lavanta yağı, çiçek ve yaprak yüzeyindeki minik salgı bezlerinde birikir.",
      "Lavender oil collects in tiny glands on the surface of the flowers and leaves.",
      "ラベンダーの精油は、花や葉の表面にある小さな腺にたまる。",
    ],
  },
  {
    id: "plum",
    name: ["Erik (genç sürgün)", "Plum (young shoot)", "スモモ（若い新芽）"],
    sci: "Prunus sp.",
    kind: "stem",
    slide: slide(5),
    traits: ["dark", "pith"],
    also: ["angular", "ring", "ridged", "lobed", "green", "shrinking", "darknet"],
    fact: [
      "Erik, kiraz, kayısı ve badem aynı cinsin, Prunus’un üyeleridir.",
      "Plums, cherries, apricots and almonds all belong to the same genus, Prunus.",
      "スモモ、サクランボ、アンズ、アーモンドは、みな同じサクラ属（Prunus）の仲間。",
    ],
  },
  {
    id: "bogbean",
    name: ["Su yoncası", "Bogbean", "ミツガシワ"],
    sci: "Menyanthes trifoliata",
    kind: "stem",
    slide: slide(6),
    traits: ["airspaces", "strand"],
    also: ["uniform", "crescent", "ring", "scattered", "pith", "darknet"],
    fact: [
      "Gövdesindeki hava boşlukları, suya gömülü kısımlara oksijen ulaşmasını sağlar.",
      "Air spaces in its stem carry oxygen to the parts that sit under water.",
      "茎の空隙が、水に沈んだ部分まで酸素を届ける。",
    ],
  },
  {
    id: "zedoary",
    name: ["Beyaz zerdeçal", "White turmeric", "ガジュツ（白ウコン）"],
    sci: "Curcuma zedoaria",
    kind: "root",
    slide: slide(7),
    traits: ["oilcells", "uniform"],
    also: ["green", "darkcells", "darknet", "scattered", "strand"],
    fact: [
      "“Kök” denen kısmı aslında yer altında yatay büyüyen bir gövdedir: köksap.",
      "The part we call its root is really a stem that grows sideways underground: a rhizome.",
      "「根」と呼ばれる部分は、実は地中を横に伸びる茎、根茎である。",
    ],
  },
  {
    id: "burdock",
    name: ["Dulavratotu", "Burdock", "ゴボウ"],
    sci: "Arctium lappa",
    kind: "root",
    slide: slide(8),
    traits: ["darknet", "uniform"],
    also: ["green", "dark", "strand", "airspaces", "darkcells"],
    fact: [
      "Dulavratotunun kancalı başları, cırt cırtlı bandın icadına ilham verdi.",
      "Burdock’s hooked burrs inspired the invention of hook-and-loop fastener tape.",
      "ゴボウの仲間の鉤のある実は、面ファスナーの発明のヒントになった。",
    ],
  },
  {
    id: "ruscus",
    name: ["Tavşan memesi", "Butcher’s broom", "ナギイカダ"],
    sci: "Ruscus aculeatus",
    kind: "stem",
    slide: slide(9),
    traits: ["scattered", "ridged"],
    also: ["green", "ring", "pith", "strand", "airspaces", "skin", "dark"],
    fact: [
      "Yaprak sandığımız dikenli parçalar yassılaşmış gövdelerdir; çiçekler onların ortasında açar.",
      "What look like prickly leaves are flattened stems, and the flowers open in the middle of them.",
      "とげのある葉に見えるものは平たくなった茎で、花はその真ん中に咲く。",
    ],
  },
  {
    id: "celery",
    name: ["Kereviz", "Celery", "セロリ"],
    sci: "Apium graveolens",
    kind: "leaf",
    slide: slide(10),
    traits: ["midrib", "blade"],
    also: ["green", "strand", "uniform", "crescent", "hollow"],
    fact: [
      "Kereviz sapındaki “ipler”, bitkiyi dik tutan esnek kollenkima dokusudur.",
      "The strings in a celery stalk are collenchyma, flexible tissue that holds the plant upright.",
      "セロリの「すじ」は、植物を支えるしなやかな厚角組織である。",
    ],
  },
  {
    id: "lily",
    name: ["Zambak", "Lily", "ユリ"],
    sci: "Lilium sp.",
    kind: "pollen",
    slide: slide(11),
    evidence: slide(12),
    traits: ["grains", "oval"],
    also: ["furrow", "uniform", "dark"],
    fact: [
      "Zambak poleni yağlı ve yapışkandır, bu yüzden leke yapar. Zambaklar kediler için çok zehirlidir.",
      "Lily pollen is oily and sticky, which is why it stains. Lilies are highly poisonous to cats.",
      "ユリの花粉は油分があって粘るため、しみになりやすい。ユリは猫にとって猛毒。",
    ],
  },
  {
    id: "cleavers",
    name: ["Yapışkan otu", "Cleavers", "ヤエムグラ"],
    sci: "Galium aparine",
    kind: "hair",
    slide: slide(13),
    traits: ["longhairs", "dark"],
    also: ["hairs", "green", "ridged"],
    fact: [
      "Kahveyle aynı ailedendir; tohumları kavrulup kahve yerine kullanılmıştır.",
      "It belongs to the coffee family, and its seeds have been roasted as a coffee substitute.",
      "コーヒーと同じアカネ科で、種子を炒って代用コーヒーにすることもあった。",
    ],
  },
  {
    id: "linden",
    name: ["Ihlamur", "Linden", "フユボダイジュ"],
    sci: "Tilia cordata",
    kind: "pollen",
    slide: slide(14),
    atlas: "art-3",
    traits: ["grains", "poresrim"],
    also: ["dark", "oval", "furrow"],
    fact: [
      "Ihlamurun iç kabuğundaki uzun lifler yüzyıllarca ip ve hasır yapımında kullanıldı.",
      "Long fibres from linden’s inner bark were made into rope and mats for centuries.",
      "内樹皮の長い繊維は、何世紀にもわたり縄や敷物に使われてきた。",
    ],
    photo: plantPhoto("bb41f812e52a17b9", "Toubib at Dutch Wikipedia", "CC BY-SA 3.0", "Linde.jpg"),
    credit: commons("Ittybittykittycommittee", "CC BY-SA 4.0", "Tilia cordata pollen.jpg"),
  },
  {
    id: "stjohn",
    name: ["Sarı kantaron", "St John’s wort", "セイヨウオトギリ"],
    sci: "Hypericum perforatum",
    kind: "stem",
    slide: slide(15),
    atlas: "art-1",
    traits: ["ring", "wings"],
    also: ["pith", "ridged", "shrinking", "skin", "green"],
    fact: [
      "Yaprakları ışığa tutunca delikli görünür; noktalar aslında saydam yağ bezleridir.",
      "Hold a leaf to the light and it looks pierced; the dots are really clear oil glands.",
      "葉を光にかざすと穴が開いて見えるが、その点は透明な油腺である。",
    ],
    photo: plantPhoto(
      "7ef5a680e06eefc4",
      "Didier Descouens",
      "CC BY-SA 4.0",
      "(MHNT) Hypericum perforatum flower and buttons.jpg",
    ),
    credit: commons(
      "RolfDieterMueller",
      "CC BY 3.0",
      "Hypericum perforatum stem cross section.jpg",
    ),
  },
  {
    id: "plantain",
    name: ["Sinirotu", "Broadleaf plantain", "セイヨウオオバコ"],
    sci: "Plantago major",
    kind: "leaf",
    slide: slide(16),
    atlas: "bay-1",
    traits: ["midrib", "crescent"],
    also: ["green", "blade", "strand", "skin", "pith", "dark", "airspaces", "shrinking"],
    fact: [
      "Basılmaya dayanıklıdır; bu yüzden patikaların ve yolların kenarında bolca yetişir.",
      "It tolerates being trodden on, so it thrives along footpaths and roadsides.",
      "踏まれても強いので、小道や道ばたによく生える。",
    ],
    photo: plantPhoto(
      "87588bdb4b241166",
      "Rasbak",
      "CC BY-SA 3.0",
      "Grote weegbree bloeiwijze Plantago major subsp. major.jpg",
    ),
    credit: commons(
      "Botanius",
      "CC BY-SA 4.0",
      "Флуоресцентная микрофотография поперечного среза жилки листа подорожника большого (Plantago major L.).jpg",
    ),
  },
  {
    id: "poppy",
    name: ["Gelincik", "Common poppy", "ヒナゲシ"],
    sci: "Papaver rhoeas",
    kind: "pollen",
    slide: slide(17),
    atlas: "sam-5",
    traits: ["grains", "furrow"],
    also: ["oval", "dark", "uniform"],
    fact: [
      "Tohumları toprakta yıllarca bekleyebilir ve toprak karıştırılınca topluca çimlenir.",
      "Its seeds can wait in the soil for years, then sprout together when the ground is disturbed.",
      "種子は土の中で何年も待ち、土が掘り返されると一斉に芽を出す。",
    ],
    photo: plantPhoto(
      "ad9098c4070697dd",
      "Dietmar Rabich",
      "CC BY-SA 4.0",
      "Dülmen, Fröbelstraße, Mohn am Feldrand -- 2021 -- 9174.jpg",
    ),
    credit: commons("Wanderfee11", "CC BY-SA 4.0", "Papaver rhoeas Pollen 400x.jpg"),
  },
  {
    id: "olive",
    name: ["Zeytin", "Olive", "オリーブ"],
    sci: "Olea europaea",
    kind: "hair",
    slide: slide(18),
    atlas: "ege-7",
    traits: ["starhairs", "disc"],
    also: ["longhairs", "hairs"],
    fact: [
      "Yaprağın altını örten bu şemsiye gibi tüyler su kaybını azaltır ve yaprağa gümüşi rengini verir.",
      "These umbrella-like hairs cover the underside of the leaf, saving water and giving it a silver sheen.",
      "葉の裏を覆う傘のような毛が水分の蒸発を抑え、銀色の輝きを生む。",
    ],
    credit: commons(
      "Viginio Leonti",
      "CC BY-SA 4.0",
      "Peli stellati sulla pagina inferiore della foglia di Ulivo (Olea europaea).jpg",
    ),
  },
  {
    id: "gilaburu",
    name: ["Gilaburu", "Guelder rose", "セイヨウカンボク"],
    sci: "Viburnum opulus",
    kind: "stem",
    slide: slide(19),
    atlas: "sam-1",
    traits: ["lobed", "ring"],
    also: ["green", "pith", "ridged", "angular", "wings", "shrinking", "skin"],
    fact: [
      "Çiçek kümesinin dışındaki gösterişli çiçekler kısırdır; görevleri böcek çekmektir.",
      "The showy outer flowers of each cluster are sterile; their job is to attract insects.",
      "花房の外側にある目立つ花は実をつけず、虫を呼ぶ役目をもつ。",
    ],
    photo: plantPhoto(
      "77fbdf4ca9787fdb",
      "Lestat (Jan Mehlich)",
      "CC BY-SA 3.0",
      "Viburnum 01.JPG",
    ),
    credit: commons("Anatoly Mikhaltsov", "CC BY 4.0", "Анатомия побега Viburnum opulus.jpg"),
  },
  {
    id: "pine",
    name: ["Çam", "Pine", "マツ"],
    sci: "Pinus sp.",
    kind: "stem",
    slide: slide(20),
    traits: ["ring", "resin"],
    also: ["ridged", "airspaces", "dark", "green", "pith", "skin", "shrinking"],
    fact: [
      "Reçine kanalları çamın yara bandıdır: akan reçine yarayı kapatır, böcekleri uzak tutar.",
      "Resin ducts are the pine’s bandage: the resin seals wounds and keeps insects out.",
      "樹脂道は松の絆創膏。流れ出た樹脂が傷をふさぎ、虫を防ぐ。",
    ],
    credit: commons(
      "Berkshire Community College",
      "CC0",
      "Gymnosperm Stem- Two Year Pinus - 36186452811.jpg",
    ),
  },
  {
    id: "elder",
    name: ["Mürver", "Elder", "ニワトコ"],
    sci: "Sambucus sp.",
    kind: "stem",
    slide: slide(21),
    traits: ["darkcells", "skin"],
    also: ["pith", "green", "airspaces", "dark", "oilcells", "strand", "shrinking"],
    fact: [
      "Yumuşak mürver özü, ince mikroskop kesiti alırken örnekleri tutmak için kullanılırdı.",
      "Soft elder pith was used to hold specimens while cutting thin sections for the microscope.",
      "やわらかいニワトコの髄は、顕微鏡用の薄い切片を切るとき試料を挟むのに使われた。",
    ],
    credit: commons(
      "Berkshire Community College",
      "CC0",
      "Woody Dicot Stem- Lenticel Development in Sambucus - 36421590740 04.jpg",
    ),
  },
  {
    id: "mullein",
    name: ["Sığırkuyruğu", "Mullein", "モウズイカ"],
    sci: "Verbascum phlomoides",
    kind: "hair",
    slide: slide(22),
    traits: ["starhairs", "veins"],
    also: ["hairs", "longhairs", "green"],
    fact: [
      "Türkiye, 200’den fazla türüyle sığırkuyruğunun dünyadaki en zengin merkezlerinden biridir.",
      "With more than 200 species, Türkiye is one of the world’s richest centres of mullein diversity.",
      "トルコには200種以上が自生し、モウズイカ属の多様性が世界でも特に高い。",
    ],
    credit: commons("Dominique Remaud", "CC BY-SA 2.0 FR", "Verbascum phlomoides leaf (07).jpg"),
  },
  {
    id: "mallow",
    name: ["Ebegümeci", "Mallow", "アオイ"],
    sci: "Malva sp.",
    kind: "pollen",
    slide: slide(23),
    evidence: slide(24),
    traits: ["grains", "spines"],
    also: ["hairs"],
    fact: [
      "Dikenli polenler böceklerin tüylerine kolayca tutunur ve çiçekten çiçeğe taşınır.",
      "The spiny grains cling to insect hairs and hitch a ride from flower to flower.",
      "とげのある花粉は虫の毛にからみつき、花から花へ運ばれる。",
    ],
    credit: commons("Алексей Кабанов", "CC BY-SA 4.0", "Malva pollen.jpg"),
    evidenceCredit: commons("Alexander Klepnev", "CC BY-SA 4.0", "Пыльца мальвы.jpg"),
  },
  {
    id: "oleander",
    name: ["Zakkum", "Oleander", "セイヨウキョウチクトウ"],
    sci: "Nerium oleander",
    kind: "leaf",
    slide: slide(25),
    atlas: "akd-21",
    traits: ["midrib", "crescent"],
    also: ["green", "blade", "strand", "skin", "pith", "shrinking", "airspaces", "darkcells"],
    fact: [
      "Gözenekleri tüylü çukurlara gizlidir; böylece su kaybı azalır. Bitkinin her yeri zehirlidir.",
      "Its pores hide in hairy pits, which saves water. Every part of the plant is poisonous.",
      "気孔は毛の生えたくぼみに隠れ、水分の損失を防ぐ。植物全体に毒がある。",
    ],
    photo: plantPhoto(
      "fd3f7b8cdd1c53c9",
      "Wikimedia Commons",
      "CC BY 2.5",
      "Nerium oleander Ouarzazate wild1.jpg",
    ),
    credit: commons(
      "Berkshire Community College",
      "CC0",
      "Angiosperm Leaf The Xerophytic Dicotyledonous Leaf of Nerium (37862985631).jpg",
    ),
  },
];
