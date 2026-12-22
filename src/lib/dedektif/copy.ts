import type { Badge, Item, Witness } from "./engine";
import type { L3 } from "./species";

export const LANGS = ["tr", "en", "ja"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_KEY = "etnoherba-lang";
export const SAVE_KEY = "etnoherba-dedektif";

export const T = {
  brand: ["Bitki Dedektifi", "Botanical Detective", "植物探偵"],
  bureau: ["Etnoherba Soruşturma Bürosu", "Etnoherba Investigation Bureau", "エトノヘルバ捜査局"],
  back: ["Etnoherba’ya dön", "Back to Etnoherba", "Etnoherbaに戻る"],
  headline: [
    "Her suçun arkasında bir yaprak kalır.",
    "Every crime leaves a leaf behind.",
    "すべての犯罪は一枚の葉を残す。",
  ],
  lead: [
    "Olay yerini fenerinle tara, bulduğun bitkiyi gerçek mikroskop fotoğraflarıyla karşılaştır ve suçluyu yakala.",
    "Search the scene by lantern, compare the plant you find with real microscope photos, and catch the culprit.",
    "ランタンで現場を調べ、見つけた植物を本物の顕微鏡写真と見比べて、犯人をつかまえよう。",
  ],
  name: ["Dedektif adın", "Your detective name", "探偵の名前"],
  namePh: ["Adını yaz", "Type your name", "名前を入力"],
  detective: ["Dedektif", "Detective", "探偵"],
  play: ["Yeni dava aç", "Open a new case", "新しい事件へ"],
  daily: ["Günün davası", "Daily case", "今日の事件"],
  dailyNote: [
    "Bugün herkes aynı davayı çözüyor.",
    "Everyone gets the same case today.",
    "今日は全員が同じ事件に挑戦。",
  ],
  dailyDone: ["Bugünkü sonucun", "Today’s result", "今日の結果"],
  tomorrow: ["Yeni dava yarın açılır.", "A new case opens tomorrow.", "新しい事件は明日公開。"],
  classroom: ["Sınıf modu", "Classroom mode", "クラスモード"],
  classNote: [
    "Tek ekranda 2–6 takım sırayla yarışır.",
    "2–6 teams take turns on one screen.",
    "1つの画面で2〜6チームが交代で対戦。",
  ],
  herbarium: ["Herbaryum", "Herbarium", "標本集"],
  plants: ["bitki", "plants", "種"],
  shop: ["Malzeme dolabı", "Supply cabinet", "道具棚"],
  file: ["Dosyam", "My file", "私の記録"],
  how: ["Nasıl oynanır?", "How to play", "遊び方"],
  how1: ["Ara", "Search", "探す"],
  how1d: [
    "Feneri gezdir; saklı bitkiyi, tanık notunu ve durmuş saati bul.",
    "Move the lantern to find the hidden plant, the witness note and the stopped watch.",
    "ランタンを動かし、植物・証言メモ・止まった時計を見つけよう。",
  ],
  how2: ["İncele", "Examine", "調べる"],
  how2d: [
    "Mikroskobu netle ve kanıtı şüphelilerin örnekleriyle yan yana karşılaştır.",
    "Focus the microscope and compare the evidence with each suspect’s sample.",
    "ピントを合わせ、証拠と容疑者の標本を並べて比べよう。",
  ],
  how3: ["Yakala", "Arrest", "逮捕する"],
  how3d: [
    "İpuçlarını birleştir, doğru kişiyi tutukla ve bitki raporunu al.",
    "Combine the clues, arrest the right person and receive your plant report.",
    "手がかりを組み合わせて犯人を逮捕し、植物レポートを受け取ろう。",
  ],
  gold: ["Altın", "Gold", "ゴールド"],
  streak: ["Seri", "Streak", "連勝"],
  best: ["En iyi seri", "Best streak", "最高連勝"],
  solved: ["Çözülen dava", "Cases solved", "解決した事件"],
  rate: ["Başarı oranı", "Success rate", "成功率"],
  nextRank: ["Sonraki rütbe", "Next rank", "次の階級"],
  badges: ["Rozetler", "Badges", "バッジ"],
  sound: ["Ses", "Sound", "音"],
  on: ["açık", "on", "オン"],
  off: ["kapalı", "off", "オフ"],
  language: ["Dil", "Language", "言語"],
  case: ["Dava", "Case", "事件"],
  begin: ["Feneri yak", "Light the lantern", "ランタンを灯す"],
  s1: ["Olay yeri", "Crime scene", "現場"],
  s2: ["Mikroskop", "Microscope", "顕微鏡"],
  s3: ["Şüpheliler", "Suspects", "容疑者"],
  s4: ["Rapor", "Report", "レポート"],
  sceneTip: [
    "Karanlıkta üç ipucu saklı. Bitki şart; diğerleri şüphelileri azaltır.",
    "Three clues are hidden in the dark. You need the plant; the others narrow down the suspects.",
    "暗闇に3つの手がかりがある。植物は必須、ほかの2つは容疑者を絞る助けになる。",
  ],
  clues: ["Kanıtlar", "Evidence", "証拠"],
  notFound: ["Henüz bulunmadı", "Not found yet", "未発見"],
  hint: ["İpucu parlat", "Reveal a glint", "ヒントを光らせる"],
  object: ["Şüpheli nesne", "Suspicious object", "怪しい物"],
  cPlant: ["Bitki parçası", "Plant fragment", "植物の断片"],
  cPlantD: [
    "Suçludan düşmüş. Mikroskopta incele.",
    "Dropped by the culprit. Examine it under the microscope.",
    "犯人が落としたもの。顕微鏡で調べよう。",
  ],
  cWitness: ["Tanık notu", "Witness note", "証言メモ"],
  cWatch: ["Durmuş saat", "Stopped watch", "止まった時計"],
  cWatchD: [
    "Suç {t} sularında işlendi. O saatten önce çıkanlar suçlu olamaz.",
    "The crime happened around {t}. Anyone who left earlier is innocent.",
    "犯行は{t}ごろ。それより前に出た人は無実。",
  ],
  toLab: ["Mikroskoba geç", "Go to the microscope", "顕微鏡へ"],
  toLine: ["Şüphelilere geç", "Go to the suspects", "容疑者へ"],
  toScene: ["Olay yerine dön", "Back to the scene", "現場に戻る"],
  scopeTip: [
    "Kanıt tek renk çekildi: renge değil, yapıya bak.",
    "The evidence is in a single colour, so trust structure instead.",
    "証拠は単色写真。色ではなく構造を見よう。",
  ],
  evidence: ["Kanıt", "Evidence", "証拠"],
  sample: ["Örnek", "Sample", "標本"],
  focus: ["Netlik", "Focus", "ピント"],
  zoom: ["Yakınlık", "Zoom", "倍率"],
  sharp: ["Görüntü net", "In focus", "ピントが合った"],
  blurry: ["Netlik ayarını çevir", "Turn the focus", "ピントを調整しよう"],
  drag: [
    "Sürükle ya da ok tuşlarıyla gezin",
    "Drag or use the arrow keys to move",
    "ドラッグまたは矢印キーで移動",
  ],
  mono: ["Örnek renklerini kaldır", "Remove sample colours", "標本の色を消す"],
  notes: ["Gözlem notu", "Observation notes", "観察ノート"],
  notesD: [
    "Kanıtta gördüğün iki yapıyı seç.",
    "Pick the two structures you see in the evidence.",
    "証拠に見える構造を2つ選ぼう。",
  ],
  notesLock: ["Önce kanıtı netle.", "Focus the evidence first.", "まず証拠にピントを合わせよう。"],
  save: ["Notu kaydet", "Save notes", "記録する"],
  notesDone: ["{n}/2 doğru gözlem", "{n}/2 correct", "2つ中{n}つ正解"],
  lineTip: [
    "Notlarını kontrol et. Yanlış tutuklama, gerçek suçlunun kaçması demek.",
    "Check your notes. A wrong arrest lets the real culprit escape.",
    "記録を確かめよう。誤認逮捕なら真犯人に逃げられる。",
  ],
  left: ["Kapı kaydı: {t} çıkış", "Gate log: left at {t}", "退出記録：{t}"],
  arrest: ["Tutukla", "Arrest", "逮捕する"],
  sure: ["Emin misin?", "Are you sure?", "本当に？"],
  cancel: ["Vazgeç", "Cancel", "やめる"],
  rule: ["Ele", "Rule out", "除外"],
  unrule: ["Geri al", "Undo", "戻す"],
  cleared: ["Suçsuz", "Innocent", "無実"],
  compare: ["Örneğe bak", "View sample", "標本を見る"],
  lensUsed: [
    "Yanlış kişi! Yedek büyüteç sana bir hak daha verdi.",
    "Wrong person! Your spare lens gives you one more try.",
    "人違い！予備のルーペでもう一度挑戦できる。",
  ],
  useAlibi: ["Mazeret kullan", "Use an alibi", "アリバイを使う"],
  useHat: ["Davayı pas geç", "Skip the case", "事件をパス"],
  quit: ["Davadan çık", "Leave the case", "事件をやめる"],
  report: ["Bitki inceleme raporu", "Plant analysis report", "植物分析レポート"],
  won: ["Dava çözüldü", "Case solved", "事件解決"],
  lost: ["Suçlu kaçtı", "The culprit escaped", "犯人は逃走"],
  wonD: [
    "{n} doğru kişiyi tutukladı.",
    "{n} arrested the right person.",
    "{n}は真犯人を逮捕した。",
  ],
  lostD: ["Gerçek suçlu: {n}.", "The real culprit was {n}.", "真犯人は{n}だった。"],
  seen: ["Mikroskopta görülenler", "Seen under the microscope", "顕微鏡で見えたもの"],
  fact: ["Biliyor muydun?", "Did you know?", "豆知識"],
  pArrest: ["Tutuklama", "Arrest", "逮捕"],
  pClues: ["Bulunan kanıt", "Evidence found", "見つけた証拠"],
  pObs: ["Gözlem", "Observation", "観察"],
  pSpeed: ["Hız", "Speed", "速さ"],
  total: ["Toplam", "Total", "合計"],
  bonus: ["seri bonusu dahil", "including streak bonus", "連勝ボーナス込み"],
  newBadge: ["Yeni rozet", "New badge", "新しいバッジ"],
  download: ["Raporu indir", "Download report", "レポートを保存"],
  next: ["Sonraki dava", "Next case", "次の事件"],
  home: ["Büroya dön", "Back to the bureau", "捜査局に戻る"],
  atlas: ["Atlasta gör", "View in the atlas", "図鑑で見る"],
  photoBy: ["Fotoğraf", "Photo", "写真"],
  club: ["Etnoherba Kulübü", "Etnoherba Club", "Etnoherbaクラブ"],
  cropped: ["kırpıldı", "cropped", "切り抜き"],
  slide: ["Mikroskop", "Microscope", "顕微鏡"],
  plant: ["Bitki", "Plant", "植物"],
  shopD: [
    "Davaları çözerek altın kazan, zor davalar için hazırlan.",
    "Earn gold by solving cases and prepare for the hard ones.",
    "事件を解決してゴールドを稼ぎ、難事件に備えよう。",
  ],
  buy: ["Al", "Buy", "買う"],
  owned: ["Sende", "Owned", "所持"],
  poor: ["Altın yetersiz", "Not enough gold", "ゴールド不足"],
  herbD: [
    "İncelediğin bitkiler en iyi notunla burada saklanır.",
    "Plants you have analysed are kept here with your best grade.",
    "分析した植物が最高評価とともに保存される。",
  ],
  unknown: ["Keşfedilmedi", "Undiscovered", "未発見"],
  close: ["Kapat", "Close", "閉じる"],
  credits: ["Fotoğraf kaynakları", "Photo credits", "写真の出典"],
  creditsD: [
    "Aşağıda adı geçmeyen mikroskop fotoğraflarını Etnoherba Kulübü çekti. Diğerleri Wikimedia Commons’tan alınıp kırpıldı ve kendi lisanslarıyla kullanılıyor.",
    "Microscope photos not listed below were taken by the Etnoherba Club. The others come from Wikimedia Commons, were cropped, and are used under their own licences.",
    "以下にない顕微鏡写真はEtnoherbaクラブが撮影。その他はWikimedia Commonsの写真を切り抜き、各ライセンスに従って使用。",
  ],
  teams: ["Takımlar", "Teams", "チーム"],
  team: ["Takım", "Team", "チーム"],
  addTeam: ["Takım ekle", "Add team", "チームを追加"],
  remove: ["Çıkar", "Remove", "削除"],
  rounds: ["Takım başına dava", "Cases per team", "1チームの事件数"],
  startClass: ["Yarışmayı başlat", "Start the contest", "対戦開始"],
  turn: ["Sıra sizde", "Your turn", "あなたの番"],
  ready: ["Hazırız", "We’re ready", "準備OK"],
  board: ["Puan tablosu", "Scoreboard", "スコアボード"],
  points: ["puan", "points", "点"],
  winner: ["Kazanan", "Winner", "優勝"],
  tie: ["Berabere", "Tie", "引き分け"],
  again: ["Yeni yarışma", "New contest", "もう一度"],
  reset: ["İlerlemeyi sıfırla", "Reset progress", "進捗をリセット"],
  resetD: ["Tüm ilerlemen silinsin mi?", "Erase all your progress?", "すべての進捗を消しますか？"],
  yes: ["Evet, sil", "Yes, erase", "はい、消去"],
  legal: [
    "Kurgusal, eğitim amaçlı bir oyundur. Bitki bilgileri tıbbi tavsiye değildir.",
    "A fictional, educational game. Plant facts are not medical advice.",
    "教育目的のフィクションです。植物の情報は医学的助言ではありません。",
  ],
} satisfies Record<string, L3>;
export type Key = keyof typeof T;

export const RANKS: L3[] = [
  ["Stajyer", "Intern", "見習い"],
  ["Dedektif", "Detective", "探偵"],
  ["Müfettiş", "Inspector", "警部"],
  ["Başmüfettiş", "Chief inspector", "警視"],
  ["Herbaryum Efsanesi", "Herbarium legend", "標本集の伝説"],
];
export const SCENE_TEXT: { name: L3; mood: L3 }[] = [
  {
    name: ["Gece Serası", "The Night Greenhouse", "夜の温室"],
    mood: [
      "Camlar buğulu, sulama kabı hâlâ damlıyor.",
      "The glass is fogged and the watering can is still dripping.",
      "ガラスは曇り、じょうろからまだ水が滴っている。",
    ],
  },
  {
    name: ["Araştırma Laboratuvarı", "The Research Lab", "研究室"],
    mood: [
      "Tüp rafı devrilmiş, tezgâhta yeşil bir sıvı parlıyor.",
      "A tube rack has toppled and something green glows on the bench.",
      "試験管立てが倒れ、台の上で緑の液体が光っている。",
    ],
  },
  {
    name: ["Herbaryum Arşivi", "The Herbarium Archive", "標本庫"],
    mood: [
      "Masa lambası açık kalmış, bir bitki kâğıdı yarım bırakılmış.",
      "The desk lamp was left on beside an unfinished specimen sheet.",
      "机のランプはつけっぱなしで、標本の台紙は作りかけだ。",
    ],
  },
  {
    name: ["Baharat Çarşısı", "The Spice Bazaar", "スパイス市場"],
    mood: [
      "Kepenkler inik, ama fenerler hâlâ yanıyor.",
      "The stalls are closed, yet the lanterns are still burning.",
      "店は閉まったのに、ランタンはまだ灯っている。",
    ],
  },
  {
    name: ["Botanik Bahçesi", "The Botanic Garden", "植物園"],
    mood: [
      "Ay ışığı gölete vuruyor, patikada taze ayak izleri var.",
      "Moonlight falls on the pond and there are fresh footprints on the path.",
      "月明かりが池を照らし、小道には新しい足跡がある。",
    ],
  },
];
export const CRIMES: { name: L3; text: L3 }[] = [
  {
    name: ["Kayıp Tohumlar", "The Missing Seeds", "消えた種"],
    text: [
      "Nadir tohum koleksiyonu ortadan kayboldu.",
      "A collection of rare seeds has vanished.",
      "希少な種のコレクションが消えた。",
    ],
  },
  {
    name: ["Sahte Etiketler", "The False Labels", "偽のラベル"],
    text: [
      "Biri bitki etiketlerini değiştirip kayıtları karıştırdı.",
      "Someone swapped the plant labels and muddled the records.",
      "何者かが植物のラベルを入れ替え、記録を混乱させた。",
    ],
  },
  {
    name: ["Çalınan Defter", "The Stolen Notebook", "盗まれたノート"],
    text: [
      "Yılların emeği olan araştırma defteri çalındı.",
      "A research notebook holding years of work was stolen.",
      "何年もの成果が詰まった研究ノートが盗まれた。",
    ],
  },
  {
    name: ["Kırık Kilit", "The Broken Lock", "壊された錠"],
    text: [
      "Özel örnek dolabının kilidi zorlanmış.",
      "The lock on the special specimen cabinet was forced.",
      "特別な標本棚の錠がこじ開けられた。",
    ],
  },
  {
    name: ["Gizemli Mektup", "The Mysterious Letter", "謎の手紙"],
    text: [
      "Müdüre imzasız bir tehdit mektubu bırakıldı.",
      "An unsigned threat was left for the director.",
      "館長あてに差出人不明の脅迫状が残された。",
    ],
  },
  {
    name: ["Kesilen Çiçek", "The Cut Flower", "切られた花"],
    text: [
      "Yüz yılda bir açtığı söylenen çiçek kesilip götürüldü.",
      "A flower said to bloom once a century was cut and taken.",
      "百年に一度咲くといわれる花が切り取られ、持ち去られた。",
    ],
  },
];
export const PEOPLE = [
  "Aylin Kaya",
  "Mert Demir",
  "Elena Voss",
  "Kenji Mori",
  "Selin Aras",
  "Tomas Reyes",
  "Nora Hale",
  "Deniz Acar",
  "Yuki Sato",
  "Victor Lang",
  "Zeynep Tuna",
  "Emre Yıldız",
  "Mina Okan",
  "Can Ersoy",
];
export const ROLES: L3[] = [
  ["Bahçıvan", "Gardener", "庭師"],
  ["Stajyer", "Intern", "インターン"],
  ["Müdür yardımcısı", "Deputy director", "副館長"],
  ["Tedarikçi", "Supplier", "納入業者"],
  ["Aktar", "Herbalist", "薬草商"],
  ["Gece bekçisi", "Night guard", "夜警"],
  ["Ressam", "Illustrator", "画家"],
  ["Araştırmacı", "Researcher", "研究員"],
  ["Gazeteci", "Journalist", "記者"],
  ["Koleksiyoncu", "Collector", "収集家"],
];

const HAIR: L3[] = [
  ["siyah saçlı", "had black hair", "黒い髪だった"],
  ["kahverengi saçlı", "had brown hair", "茶色の髪だった"],
  ["gri saçlı", "had grey hair", "灰色の髪だった"],
  ["kızıl saçlı", "had red hair", "赤い髪だった"],
  ["sarı saçlı", "had blond hair", "金髪だった"],
];
const COAT: L3[] = [
  ["yeşil ceketli", "wore a green jacket", "緑の上着を着ていた"],
  ["kırmızı ceketli", "wore a red jacket", "赤い上着を着ていた"],
  ["mavi ceketli", "wore a blue jacket", "青い上着を着ていた"],
  ["sarı ceketli", "wore a yellow jacket", "黄色い上着を着ていた"],
  ["mor ceketli", "wore a purple jacket", "紫の上着を着ていた"],
];
const WORN: Record<"glasses" | "hat" | "scarf", [yes: L3, no: L3]> = {
  glasses: [
    ["gözlüklü", "wore glasses", "眼鏡をかけていた"],
    ["gözlüksüz", "wore no glasses", "眼鏡をかけていなかった"],
  ],
  hat: [
    ["şapkalı", "wore a hat", "帽子をかぶっていた"],
    ["şapkasız", "wore no hat", "帽子をかぶっていなかった"],
  ],
  scarf: [
    ["atkılı", "wore a scarf", "マフラーをしていた"],
    ["atkısız", "wore no scarf", "マフラーをしていなかった"],
  ],
};
export function witnessText(w: Witness, i: number): string {
  const what =
    w.key === "hair"
      ? HAIR[w.value]
      : w.key === "coat"
        ? COAT[w.value]
        : WORN[w.key][w.value ? 0 : 1];
  const s = what?.[i] ?? "";
  return [`“Kaçan kişi ${s} biriydi.”`, `“The person who ran off ${s}.”`, `「逃げた人は${s}」`][
    i
  ] as string;
}

export const ITEMS: Record<Item, { name: L3; text: L3 }> = {
  lens: {
    name: ["Yedek Büyüteç", "Spare Lens", "予備のルーペ"],
    text: [
      "İlk yanlış tutuklamada otomatik olarak bir hak daha verir.",
      "Gives you one more try after a wrong arrest, automatically.",
      "誤認逮捕のとき、自動でもう一度挑戦できる。",
    ],
  },
  alibi: {
    name: ["Mazeret Mumu", "Alibi Candle", "アリバイのろうそく"],
    text: [
      "Masum bir şüpheliyi listeden çıkarır.",
      "Clears one innocent suspect.",
      "無実の容疑者を1人除外する。",
    ],
  },
  hat: {
    name: ["Kılık Şapkası", "Disguise Hat", "変装の帽子"],
    text: [
      "Bir davayı serini bozmadan pas geçirir.",
      "Skips one case without breaking your streak.",
      "連勝を保ったまま事件を1つパスできる。",
    ],
  },
};
export const BADGE_TEXT: Record<Badge, { name: L3; text: L3 }> = {
  first: {
    name: ["İlk Yaprak", "First Leaf", "最初の一葉"],
    text: ["İlk davanı çöz", "Solve your first case", "最初の事件を解決"],
  },
  perfect: {
    name: ["Kusursuz Göz", "Perfect Eye", "完璧な目"],
    text: ["A+ rapor al", "Earn an A+ report", "A+のレポートを獲得"],
  },
  streak3: {
    name: ["Kök Saldı", "Taking Root", "根を張る"],
    text: ["Üst üste 3 dava çöz", "Solve 3 in a row", "3連続で解決"],
  },
  streak5: {
    name: ["Sarmaşık", "Ivy Grip", "つたの力"],
    text: ["Üst üste 5 dava çöz", "Solve 5 in a row", "5連続で解決"],
  },
  swift: {
    name: ["Rüzgâr Tohumu", "Wind Seed", "風の種"],
    text: ["Bir davayı 60 saniyede çöz", "Solve a case in 60 seconds", "60秒以内に解決"],
  },
  pollen: {
    name: ["Polen Ustası", "Pollen Master", "花粉マスター"],
    text: ["Tüm polenleri incele", "Analyse every pollen", "すべての花粉を分析"],
  },
  traveller: {
    name: ["Gezgin", "Traveller", "旅する探偵"],
    text: ["Beş mekânı da gör", "Visit all five scenes", "5つの現場を訪問"],
  },
  half: {
    name: ["Koleksiyoncu", "Collector", "コレクター"],
    text: ["Bitkilerin yarısını topla", "Collect half the plants", "植物の半分を収集"],
  },
  full: {
    name: ["Yaşayan Herbaryum", "Living Herbarium", "生きた標本集"],
    text: ["Bütün bitkileri topla", "Collect every plant", "すべての植物を収集"],
  },
  daily: {
    name: ["Günün Dedektifi", "Detective of the Day", "今日の名探偵"],
    text: ["Günün davasını çöz", "Solve a daily case", "今日の事件を解決"],
  },
};
export const clock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
