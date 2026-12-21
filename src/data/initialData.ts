import {
  AchievementDefinition,
  AppState,
  CostumeDefinition,
  CostumeId,
  MonkeyDefinition,
  OutfitThreshold,
  PropDefinition,
  PropId,
  SceneDefinition,
  SceneId,
  Transaction,
} from '../types/app';

export const INCOME_CATEGORIES = [
  { label: '薪資', icon: 'payments' },
  { label: '獎金', icon: 'redeem' },
  { label: '投資', icon: 'trending_up' },
  { label: '其他收入', icon: 'savings' },
];

export const EXPENSE_CATEGORIES = [
  { label: '餐飲', icon: 'local_cafe' },
  { label: '購物', icon: 'shopping_bag' },
  { label: '娛樂', icon: 'sports_esports' },
  { label: '交通', icon: 'directions_bus' },
  { label: '其他支出', icon: 'receipt_long' },
];

function buildOutfitStages(thresholds: [number, number, number, number, number, number]): OutfitThreshold[] {
  return [
    { stage: 0, label: '原始猴子', threshold: thresholds[0] },
    { stage: 1, pieceId: 'pants', label: '褲子', threshold: thresholds[1] },
    { stage: 2, pieceId: 'shirt', label: '白色襯衫', threshold: thresholds[2] },
    { stage: 3, pieceId: 'blazer', label: '西裝外套', threshold: thresholds[3] },
    { stage: 4, pieceId: 'tie', label: '領帶', threshold: thresholds[4] },
    { stage: 5, pieceId: 'briefcase', label: '公事包', threshold: thresholds[5] },
  ];
}

export const MONKEYS: MonkeyDefinition[] = [
  {
    id: 1,
    code: '01',
    colorName: '紫猴',
    role: '實習生',
    name: '葡萄丸',
    fullName: '1號紫猴・葡萄丸',
    unlockThreshold: 10000,
    fullOutfitThreshold: 60000,
    outfitStages: buildOutfitStages([10000, 15000, 25000, 35000, 48000, 60000]),
    quote: '「存超過 1 萬我就來報到！最愛在書桌前整理發票！」',
    officeSpeech: '今天也守住錢包了嗎？',
    shortDesc: '紫色實習生，省下一杯手搖飲就開心。',
    furColor: '#B39DDB',
    strokeColor: '#56437A',
    accentColor: '#7E57C2',
  },
  {
    id: 2,
    code: '02',
    colorName: '靛猴',
    role: '記帳專員',
    name: '藍莓豆',
    fullName: '2號靛猴・藍莓豆',
    unlockThreshold: 65000,
    fullOutfitThreshold: 200000,
    outfitStages: buildOutfitStages([65000, 85000, 110000, 140000, 170000, 200000]),
    quote: '「每筆消費都逃不過我的藍莓計算機！」',
    officeSpeech: '存款穩穩往上爬，繼續保持！',
    shortDesc: '靛色記帳專員，對數字與預算極度敏銳。',
    furColor: '#8C9EFF',
    strokeColor: '#3949AB',
    accentColor: '#5C6BC0',
  },
  {
    id: 3,
    code: '03',
    colorName: '藍猴',
    role: '儲蓄分析師',
    name: '海鹽捲',
    fullName: '3號藍猴・海鹽捲',
    unlockThreshold: 210000,
    fullOutfitThreshold: 700000,
    outfitStages: buildOutfitStages([210000, 280000, 360000, 460000, 580000, 700000]),
    quote: '「冷靜分析消費結構，讓辦公室越來越豪華！」',
    officeSpeech: '21 萬達成！我們升級成專業團隊了！',
    shortDesc: '藍色分析師，擅長找出隱形漏財漏洞。',
    furColor: '#81D4FA',
    strokeColor: '#2E6A8E',
    accentColor: '#4FC3F7',
  },
  {
    id: 4,
    code: '04',
    colorName: '綠猴',
    role: '財務長',
    name: '抹茶酥',
    fullName: '4號綠猴・抹茶酥',
    unlockThreshold: 720000,
    fullOutfitThreshold: 1550000,
    outfitStages: buildOutfitStages([720000, 850000, 1000000, 1180000, 1360000, 1550000]),
    quote: '「守住資產就是守住我們的森林辦公室！」',
    officeSpeech: '72 萬里程碑！資產複利啟動中！',
    shortDesc: '鼠尾草綠財務長，穩健守財的核心主力。',
    furColor: '#95C6A4',
    strokeColor: '#366849',
    accentColor: '#75A985',
  },
  {
    id: 5,
    code: '05',
    colorName: '黃猴',
    role: '投資經理',
    name: '蜂蜜糖',
    fullName: '5號黃猴・蜂蜜糖',
    unlockThreshold: 1600000,
    fullOutfitThreshold: 2850000,
    outfitStages: buildOutfitStages([1600000, 1820000, 2050000, 2300000, 2580000, 2850000]),
    quote: '「金黃色的被動收入，正在替辦公室發光發熱！」',
    officeSpeech: '160 萬達成！大家一起閃閃發亮！',
    shortDesc: '蜂蜜金投資經理，讓錢自己幫你工作。',
    furColor: '#F6C978',
    strokeColor: '#7A5911',
    accentColor: '#E5A93B',
  },
  {
    id: 6,
    code: '06',
    colorName: '橙猴',
    role: '資產總監',
    name: '柑橘派',
    fullName: '6號橙猴・柑橘派',
    unlockThreshold: 2900000,
    fullOutfitThreshold: 4450000,
    outfitStages: buildOutfitStages([2900000, 3200000, 3500000, 3820000, 4150000, 4450000]),
    quote: '「邁向財務自由的最後幾哩路，充滿活力衝刺！」',
    officeSpeech: '290 萬啦！距離全猴滿編只剩最後一位！',
    shortDesc: '暖橙資產總監，把控長期配置與夢想基金。',
    furColor: '#FFB78B',
    strokeColor: '#8C4319',
    accentColor: '#F28B50',
  },
  {
    id: 7,
    code: '07',
    colorName: '紅猴',
    color: '#E87968',
    role: '傳奇執行長',
    name: '莓果醬',
    fullName: '7號紅猴・莓果醬',
    unlockThreshold: 4500000,
    fullOutfitThreshold: 8700000,
    outfitStages: buildOutfitStages([4500000, 5200000, 6000000, 6900000, 7800000, 8700000]),
    quote: '「傳說級財富守護神！七猴齊聚、全套裝備制霸！」',
    officeSpeech: '七隻理財猴全員到齊！你是儲蓄大師！',
    shortDesc: '珊瑚紅傳奇執行長，象徵極致理財成就。',
    furColor: '#F09486',
    strokeColor: '#7D281D',
    accentColor: '#E87968',
  } as MonkeyDefinition,
];

export const DEV_PRESETS = [
  { label: '0', amount: 0 },
  { label: '1.5萬', amount: 15000 },
  { label: '6.5萬', amount: 65000 },
  { label: '21萬', amount: 210000 },
  { label: '72萬', amount: 720000 },
  { label: '160萬', amount: 1600000 },
  { label: '290萬', amount: 2900000 },
  { label: '450萬', amount: 4500000 },
  { label: '640萬', amount: 6400000 },
  { label: '870萬', amount: 8700000 },
];

export function getMonkeyOutfitStage(monkey: MonkeyDefinition, balance: number): number {
  let stage = -1;
  for (const s of monkey.outfitStages) {
    if (balance >= s.threshold) {
      stage = s.stage;
    }
  }
  return stage; // -1 = locked, 0..5 = unlocked outfit stage
}

export function getNextUnlockMilestone(balance: number): {
  label: string;
  threshold: number;
  prevThreshold: number;
} | null {
  const allSteps: { label: string; threshold: number }[] = [];
  for (const m of MONKEYS) {
    for (const s of m.outfitStages) {
      allSteps.push({
        label: s.stage === 0 ? `${m.fullName}` : `${m.code}號${m.colorName}的「${s.label}」`,
        threshold: s.threshold,
      });
    }
  }
  allSteps.sort((a, b) => a.threshold - b.threshold);
  const nextIdx = allSteps.findIndex((s) => balance < s.threshold);
  if (nextIdx === -1) return null;
  const prevThreshold = nextIdx > 0 ? allSteps[nextIdx - 1].threshold : 0;
  return {
    label: allSteps[nextIdx].label,
    threshold: allSteps[nextIdx].threshold,
    prevThreshold,
  };
}

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    title: '12月薪資入帳',
    amount: 48000,
    type: 'income',
    category: '薪資',
    date: '2026-12-16',
    timeLabel: '今天 09:30・薪資',
    icon: 'payments',
  },
  {
    id: 'tx-2',
    title: '手搖飲與下午茶',
    amount: 320,
    type: 'expense',
    category: '餐飲',
    date: '2026-12-15',
    timeLabel: '昨天 15:20・餐飲',
    icon: 'local_cafe',
  },
  {
    id: 'tx-3',
    title: '設計接案獎金',
    amount: 4000,
    type: 'income',
    category: '獎金',
    date: '2026-12-14',
    timeLabel: '12/14・獎金',
    icon: 'redeem',
  },
  {
    id: 'tx-4',
    title: '年終購物採買',
    amount: 7020,
    type: 'expense',
    category: '購物',
    date: '2026-12-12',
    timeLabel: '12/12・購物',
    icon: 'shopping_bag',
  },
  {
    id: 'tx-5',
    title: '捷運月票與通勤',
    amount: 1620,
    type: 'expense',
    category: '交通',
    date: '2026-12-10',
    timeLabel: '12/10・交通',
    icon: 'directions_bus',
  },
  {
    id: 'tx-6',
    title: '週末聚餐',
    amount: 3190,
    type: 'expense',
    category: '餐飲',
    date: '2026-12-08',
    timeLabel: '12/08・餐飲',
    icon: 'local_cafe',
  },
  {
    id: 'tx-7',
    title: '電影與展覽門票',
    amount: 1350,
    type: 'expense',
    category: '娛樂',
    date: '2026-12-05',
    timeLabel: '12/05・娛樂',
    icon: 'sports_esports',
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'daily-log',
    kind: 'daily',
    title: '今日記帳達人',
    description: '新增至少 1 筆新收入或支出紀錄（累計 8 筆以上）。',
    rewardBananas: 15,
    icon: 'task_alt',
    unlockSceneId: 'times-square',
  },
  {
    id: 'daily-feed',
    kind: 'daily',
    title: '香蕉下午茶餵食',
    description: '拖移 1 根金黃香蕉進場景，成功餵食任何一隻理財猴。',
    rewardBananas: 20,
    icon: 'favorite',
    unlockSceneId: 'paris-cafe',
  },
  {
    id: 'daily-interact',
    kind: 'daily',
    title: '辦公室互動安撫',
    description: '在場景中點擊或拖移猴子互動 2 次，培養團隊默契。',
    rewardBananas: 15,
    icon: 'pan_tool_alt',
    unlockSceneId: 'hawaii',
  },
  {
    id: 'daily-income',
    kind: 'daily',
    title: '開源入帳小幫手',
    description: '累計總收入突破 NT$ 55,000，替團隊補充滿滿能量。',
    rewardBananas: 30,
    icon: 'payments',
    unlockSceneId: 'kyoto-sakura',
  },
  {
    id: 'daily-drink',
    kind: 'daily',
    title: '手搖飲戒斷挑戰',
    description: '本月餐飲與下午茶支出控制在 NT$ 5,000 以下，守住荷包。',
    rewardBananas: 25,
    icon: 'local_cafe',
    unlockSceneId: 'swiss-alps',
  },
  {
    id: 'daily-no-impulse',
    kind: 'daily',
    title: '零衝動網購日',
    description: '購物與娛樂類別總支出控制在 NT$ 9,000 以下。',
    rewardBananas: 20,
    icon: 'shield',
    unlockSceneId: 'aurora-camp',
  },
  {
    id: 'daily-wardrobe',
    kind: 'daily',
    title: '檢閱七猴圖鑑',
    description: '前往「猴子圖鑑」查看角色收藏與六階服裝進度。',
    rewardBananas: 15,
    icon: 'menu_book',
    unlockSceneId: 'coral-aquarium',
  },
  {
    id: 'daily-reports',
    kind: 'daily',
    title: '掌握收支報表',
    description: '前往「收支報表」檢視消費分類比例與儲蓄率分析。',
    rewardBananas: 15,
    icon: 'bar_chart',
    unlockSceneId: 'amusement-park',
  },
  {
    id: 'daily-streak',
    kind: 'daily',
    title: '守住錢包達標',
    description: '維持目前總存款 NT$ 40,000 以上，不放生任何猴子。',
    rewardBananas: 50,
    icon: 'trending_up',
    unlockSceneId: 'zen-onsen',
  },
  {
    id: 'daily-savings-rate',
    kind: 'daily',
    title: '高儲蓄率挑戰',
    description: '單月儲蓄率突破 75%，邁向星際財務自由！',
    rewardBananas: 60,
    icon: 'rocket_launch',
    unlockSceneId: 'space-station',
  },
  {
    id: 'career-first-bucket',
    kind: 'career',
    title: '第一桶香蕉',
    description: '總存款首次突破 NT$ 10,000，迎來 1 號紫猴。',
    rewardBananas: 50,
    icon: 'savings',
  },
  {
    id: 'career-office-expand',
    kind: 'career',
    title: '辦公室擴編',
    description: '辦公室同時擁有 2 隻以上猴子夥伴一起上班。',
    rewardBananas: 80,
    icon: 'groups',
  },
  {
    id: 'career-wardrobe-pro',
    kind: 'career',
    title: '職場穿搭達人',
    description: '1 號紫猴解鎖全套六階西裝與公事包裝備。',
    rewardBananas: 60,
    icon: 'checkroom',
  },
  {
    id: 'career-anti-inflation',
    kind: 'career',
    title: '抗通膨小尖兵',
    description: '單月儲蓄率突破 75%，展現超強理財意志力。',
    rewardBananas: 100,
    icon: 'shield',
  },
  {
    id: 'career-million',
    kind: 'career',
    title: '百萬小富翁',
    description: '總存款突破 NT$ 1,600,000，迎來 5 號黃猴。',
    rewardBananas: 150,
    icon: 'trending_up',
  },
  {
    id: 'career-legend',
    kind: 'career',
    title: '七猴齊聚大滿貫',
    description: '總存款達 NT$ 4,500,000 以上，解鎖全部七隻理財猴。',
    rewardBananas: 300,
    icon: 'workspace_premium',
  },
  // 10 套全新全套服裝解鎖任務
  {
    id: 'outfit-hawaii',
    kind: 'outfit',
    title: '夏威夷渡假置裝',
    description: '新增至少 1 筆新收支紀錄（累計滿 8 筆），替猴子換上扶桑花沙灘套裝！',
    rewardBananas: 15,
    icon: 'beach_access',
    unlockCostumeId: 'hawaii',
  },
  {
    id: 'outfit-chef',
    kind: 'outfit',
    title: '主廚香蕉甜點課',
    description: '拖移餵食猴子累計滿 2 根香蕉，獲得法式高帽主廚烘焙全套！',
    rewardBananas: 20,
    icon: 'restaurant',
    unlockCostumeId: 'chef',
  },
  {
    id: 'outfit-detective',
    kind: 'outfit',
    title: '理財線索大搜查',
    description: '在場景中點擊或拖移安撫猴子滿 3 次，解鎖格紋獵鹿帽偵探全套！',
    rewardBananas: 20,
    icon: 'search',
    unlockCostumeId: 'detective',
  },
  {
    id: 'outfit-pirate',
    kind: 'outfit',
    title: '圖鑑尋寶航海士',
    description: '前往「猴子圖鑑」檢視裝備收藏，獲得香蕉海盜船長全套服裝！',
    rewardBananas: 20,
    icon: 'sailing',
    unlockCostumeId: 'pirate',
  },
  {
    id: 'outfit-explorer',
    kind: 'outfit',
    title: '報表極地探險隊',
    description: '前往「收支報表」掌握資產比例，解鎖極地毛絨羽絨探險全套！',
    rewardBananas: 20,
    icon: 'hiking',
    unlockCostumeId: 'explorer',
  },
  {
    id: 'outfit-kimono',
    kind: 'outfit',
    title: '世界旅人紀念服',
    description: '累計解鎖任意 1 個擴充世界場景，獲得京都櫻花茶屋和服全套！',
    rewardBananas: 25,
    icon: 'local_florist',
    unlockCostumeId: 'kimono',
  },
  {
    id: 'outfit-wizard',
    kind: 'outfit',
    title: '複利魔法學徒',
    description: '累計總收入突破 NT$ 60,000，喚醒星光尖頂魔法師長袍全套！',
    rewardBananas: 30,
    icon: 'auto_fix_high',
    unlockCostumeId: 'wizard',
  },
  {
    id: 'outfit-ninja',
    kind: 'outfit',
    title: '雙猴忍法協力術',
    description: '總存款達 NT$ 65,000 迎來 2 號靛猴，解鎖月影忍者夜行衣全套！',
    rewardBananas: 35,
    icon: 'bolt',
    unlockCostumeId: 'ninja',
  },
  {
    id: 'outfit-astronaut',
    kind: 'outfit',
    title: '星際十萬儲蓄艦長',
    description: '總存款突破 NT$ 100,000，取得透明頭盔星際香蕉太空裝全套！',
    rewardBananas: 50,
    icon: 'rocket_launch',
    unlockCostumeId: 'astronaut',
  },
  {
    id: 'outfit-royal',
    kind: 'outfit',
    title: '皇室金庫大管家',
    description: '總存款突破 NT$ 250,000，尊享鑲寶石皇冠與絲絨披風皇室禮服！',
    rewardBananas: 80,
    icon: 'crown',
    unlockCostumeId: 'royal',
  },
  // 誠實記帳與理性消費活動任務（支出也有健康獎勵）
  {
    id: 'act-honest-expense',
    kind: 'activity',
    title: '誠實記帳小尖兵',
    description: '如實記錄 3 筆以上日常支出，不逃避帳目才能真正守住錢包！',
    rewardBananas: 15,
    rewardCoins: 40,
    rewardPropId: 'mystery-box',
    icon: 'fact_check',
  },
  {
    id: 'act-mindful-food',
    kind: 'activity',
    title: '聰明吃喝不浪費',
    description: '記錄餐飲支出並將餐飲總額控制在 NT$ 5,000 內，領取紓壓抹茶澡盆！',
    rewardBananas: 18,
    rewardCoins: 50,
    rewardPropId: 'matcha-tub',
    icon: 'restaurant',
  },
  {
    id: 'act-category-balance',
    kind: 'activity',
    title: '全方位分類整理',
    description: '記帳涵蓋 3 種以上不同支出分類，讓預算輪廓更清晰，領取氦氣漂浮氣球！',
    rewardBananas: 20,
    rewardCoins: 60,
    rewardPropId: 'helium-balloon',
    icon: 'category',
  },
  {
    id: 'act-budget-guard',
    kind: 'activity',
    title: '理性消費守護者',
    description: '總支出低於總收入的 45% 且至少有 2 筆支出紀錄，解鎖雙倍金幣磁鐵！',
    rewardBananas: 25,
    rewardCoins: 80,
    rewardPropId: 'coin-magnet',
    icon: 'verified_user',
  },
  {
    id: 'act-steady-saver',
    kind: 'activity',
    title: '持續記帳好習慣',
    description: '累積 5 筆以上收入或支出紀錄，養成每天關心錢包的節奏，領取夢幻泡泡機！',
    rewardBananas: 20,
    rewardCoins: 35,
    rewardPropId: 'bubble-machine',
    icon: 'event_available',
  },
  {
    id: 'act-small-treats',
    kind: 'activity',
    title: '克制小確幸達人',
    description: '記錄 2 筆以上單筆 NT$ 500 以下的小額支出，小額也有意識紀錄，領取香蕉皮納塔！',
    rewardBananas: 15,
    rewardCoins: 45,
    rewardPropId: 'banana-pinata',
    icon: 'celebration',
  },
];

export const DEFAULT_COSTUME: CostumeDefinition = {
  id: 'business',
  name: '經典職場西裝',
  subtitle: '隨存款進階',
  description: '依存款餘額解鎖白襯衫、西裝外套、領帶與公事包的預設上班套裝。',
  icon: 'work',
  accentBg: 'bg-surface-container',
  accentText: 'text-on-surface',
};

export const UNLOCKABLE_COSTUMES: CostumeDefinition[] = [
  {
    id: 'hawaii',
    name: '夏威夷渡假套裝',
    subtitle: '花襯衫・墨鏡・鳳梨飲',
    description: '額頭墨鏡、扶桑花、熱帶花襯衫與冰涼鳳梨特調。',
    icon: 'beach_access',
    linkedTaskId: 'outfit-hawaii',
    accentBg: 'bg-honey-gold/40',
    accentText: 'text-on-honey-gold',
  },
  {
    id: 'chef',
    name: '法式主廚烘焙裝',
    subtitle: '澎澎廚師帽・圍裙・鍋鏟',
    description: '高挺白廚師帽、紅領巾圍裙與金黃料理鍋鏟。',
    icon: 'restaurant',
    linkedTaskId: 'outfit-chef',
    accentBg: 'bg-error-container',
    accentText: 'text-on-error-container',
  },
  {
    id: 'detective',
    name: '福爾摩斯偵探裝',
    subtitle: '獵鹿帽・風衣・放大鏡',
    description: '經典格紋雙簷獵鹿帽、卡其斗篷風衣與水晶放大鏡。',
    icon: 'search',
    linkedTaskId: 'outfit-detective',
    accentBg: 'bg-secondary-container',
    accentText: 'text-on-secondary-container',
  },
  {
    id: 'pirate',
    name: '航海香蕉船長裝',
    subtitle: '海盜帽・紅大衣・望遠鏡',
    description: '香蕉徽章三角船長帽、金邊紅外套與黃銅望遠鏡。',
    icon: 'sailing',
    linkedTaskId: 'outfit-pirate',
    accentBg: 'bg-error-container',
    accentText: 'text-on-error-container',
  },
  {
    id: 'explorer',
    name: '極地毛絨探險裝',
    subtitle: '毛球護耳帽・羽絨衣・杖',
    description: '暖呼呼毛球針織帽、草綠防風羽絨服與雪地登山杖。',
    icon: 'hiking',
    linkedTaskId: 'outfit-explorer',
    accentBg: 'bg-primary-container',
    accentText: 'text-on-primary-container',
  },
  {
    id: 'kimono',
    name: '京都櫻花和服裝',
    subtitle: '櫻花髮飾・和服・抹茶',
    description: '粉嫩櫻花頭飾、淡雅藍粉和服腰帶與暖心手搖抹茶。',
    icon: 'local_florist',
    linkedTaskId: 'outfit-kimono',
    accentBg: 'bg-error-container',
    accentText: 'text-on-error-container',
  },
  {
    id: 'wizard',
    name: '星光魔法師袍',
    subtitle: '尖頂巫師帽・披肩・魔杖',
    description: '點綴金星的星空藍巫師帽、月光披肩與發光魔法杖。',
    icon: 'auto_fix_high',
    linkedTaskId: 'outfit-wizard',
    accentBg: 'bg-secondary-container',
    accentText: 'text-on-secondary-container',
  },
  {
    id: 'ninja',
    name: '月影忍法帖裝',
    subtitle: '護額頭帶・夜行衣・苦無',
    description: '金屬護額頭帶、飄逸紅圍巾、深藍勁裝與忍具苦無。',
    icon: 'bolt',
    linkedTaskId: 'outfit-ninja',
    accentBg: 'bg-primary-container',
    accentText: 'text-on-primary-container',
  },
  {
    id: 'astronaut',
    name: '星際香蕉太空裝',
    subtitle: '太空頭盔・宇航服・旗幟',
    description: '晶透圓頂太空頭盔、純白橘邊宇航服與香蕉登月旗。',
    icon: 'rocket_launch',
    linkedTaskId: 'outfit-astronaut',
    accentBg: 'bg-secondary-container',
    accentText: 'text-on-secondary-container',
  },
  {
    id: 'royal',
    name: '皇室金冠禮服裝',
    subtitle: '寶石皇冠・披風・金權杖',
    description: '閃耀寶石黃金皇冠、白毛領紅絲絨披風與香蕉金權杖。',
    icon: 'crown',
    linkedTaskId: 'outfit-royal',
    accentBg: 'bg-honey-gold/40',
    accentText: 'text-on-honey-gold',
  },
];

export const ALL_COSTUMES: CostumeDefinition[] = [DEFAULT_COSTUME, ...UNLOCKABLE_COSTUMES];

export function getCostumeById(id?: CostumeId): CostumeDefinition {
  return ALL_COSTUMES.find((c) => c.id === id) || DEFAULT_COSTUME;
}

export const COSTUME_STAGE_LABELS: Record<CostumeId, [string, string, string, string, string, string]> = {
  business: ['原始猴子', '西裝褲', '白色襯衫', '西裝外套', '領帶', '公事包'],
  hawaii: ['原始猴子', '沙灘短褲與涼鞋', '扶桑花襯衫', '熱帶花環', '墨鏡與扶桑花', '鳳梨特調飲'],
  chef: ['原始猴子', '廚師長褲與鞋', '白色廚師上衣', '烘焙圍裙與紅領巾', '蓬蓬廚師帽', '料理鍋鏟'],
  detective: ['原始猴子', '棕褐西褲與皮鞋', '卡其偵探內衣', '肩披風衣與腰帶', '格紋獵鹿帽', '水晶放大鏡'],
  pirate: ['原始猴子', '航海褲與靴', '條紋水手上衣', '船長大衣與金腰帶', '三角船長帽', '黃銅望遠鏡'],
  explorer: ['原始猴子', '探險褲與雪地靴', '草綠防風內搭', '毛絨羽絨衣與圍巾', '毛球護耳針織帽', '雪地登山杖'],
  kimono: ['原始猴子', '藍裙襬與木屐', '淡藍和服上衣', '粉紅寬袖與腰帶', '櫻花髮飾', '手刷抹茶碗'],
  wizard: ['原始猴子', '深藍長褲與金靴', '星空藍法袍', '長披風與金肩領', '尖頂星光巫師帽', '星星魔法杖'],
  ninja: ['原始猴子', '深藍忍褲與忍鞋', '忍術勁裝上衣', '交叉胸帶與紅圍巾', '金屬護額頭帶', '苦無忍具'],
  astronaut: ['原始猴子', '白色太空褲與靴', '白色宇航上衣', '氧氣背包與儀表板', '圓頂太空頭盔', '香蕉登月旗'],
  royal: ['原始猴子', '禮服長褲與金鞋', '紅絲絨宮廷上衣', '紅披風與白毛領', '寶石黃金皇冠', '香蕉金權杖'],
};

export function getCostumeStageLabel(costumeId: CostumeId, stage: number): string {
  const labels = COSTUME_STAGE_LABELS[costumeId] || COSTUME_STAGE_LABELS.business;
  return labels[Math.max(0, Math.min(5, stage))] || labels[0];
}

export const DAILY_EXPENSE_REWARD_LIMIT = 5;
export const RAINBOW_DURATION_MS = 60 * 60 * 1000;

export const EMPTY_PROP_INVENTORY: Record<PropId, number> = {
  'mystery-box': 0,
  'helium-balloon': 0,
  trampoline: 0,
  'disco-ball': 0,
  'matcha-tub': 0,
  'coin-magnet': 0,
  'banana-pinata': 0,
  'bubble-machine': 0,
  campfire: 0,
  'hamster-wheel': 0,
};

export const SHOP_PROPS: PropDefinition[] = [
  {
    id: 'mystery-box',
    name: '驚喜彩虹箱',
    subtitle: '打開變身彩虹猴 1 小時',
    description: '放在場景地板上會吸引猴子好奇跑來拆箱！噴出七彩氣體後，該隻猴子變身「彩虹猴」持續 1 小時！',
    effectText: '彩虹毛色＋頭頂光環 60 分鐘',
    priceCoins: 60,
    icon: 'redeem',
    placement: 'floor',
    consumable: true,
    accentBg: 'bg-error-container',
    accentText: 'text-on-error-container',
  },
  {
    id: 'helium-balloon',
    name: '氦氣漂浮氣球',
    subtitle: '讓猴子原地輕飄飄飛起來',
    description: '猴子跑來抓到彩色氣球後，會像太空漫步一樣輕輕漂浮在半空中晃動，超療癒！',
    effectText: '漂浮耍萌動作約 12 秒',
    priceCoins: 45,
    icon: 'toys',
    placement: 'floor',
    consumable: true,
    accentBg: 'bg-secondary-container',
    accentText: 'text-on-secondary-container',
  },
  {
    id: 'trampoline',
    name: '彈力小跳床',
    subtitle: '跑上去原地高空後空翻',
    description: '放在地板上，猴子會開心地衝去跳上去彈飛旋轉，落地後還有可愛的得意表情！',
    effectText: '彈飛高空＋旋轉特技',
    priceCoins: 55,
    icon: 'sports_gymnastics',
    placement: 'floor',
    consumable: true,
    accentBg: 'bg-primary-container',
    accentText: 'text-on-primary-container',
  },
  {
    id: 'disco-ball',
    name: '復古迪斯可球',
    subtitle: '全場變身彩光派對熱舞',
    description: '吊掛在天花板灑下夢幻彩光，所有猴子同時停下手邊工作，跟著節奏熱舞 15 秒！',
    effectText: '全場彩燈濾鏡＋集體熱舞',
    priceCoins: 70,
    icon: 'nightlife',
    placement: 'ceiling',
    consumable: true,
    accentBg: 'bg-honey-gold/40',
    accentText: 'text-on-honey-gold',
  },
  {
    id: 'matcha-tub',
    name: '暖心抹茶澡盆',
    subtitle: '泡澡放鬆、瞬間安撫崩潰',
    description: '熱呼呼的柚子抹茶泡腳澡盆，猴子跑來舒服泡澡，還能立刻安撫崩潰逃跑警報！',
    effectText: '解除崩潰警報＋幸福泡澡',
    priceCoins: 50,
    icon: 'hot_tub',
    placement: 'floor',
    consumable: true,
    accentBg: 'bg-primary-container',
    accentText: 'text-on-primary-container',
  },
  {
    id: 'coin-magnet',
    name: '招財金幣磁鐵',
    subtitle: '接下來 3 筆記帳雙倍金幣',
    description: '理財達人的秘密武器！啟動後接下來 3 筆收入或誠實支出獎勵金幣全部翻倍！',
    effectText: '雙倍記帳金幣 +3 次',
    priceCoins: 80,
    icon: 'attractions',
    placement: 'floor',
    consumable: true,
    accentBg: 'bg-honey-gold/40',
    accentText: 'text-on-honey-gold',
  },
  {
    id: 'banana-pinata',
    name: '黃金香蕉皮納塔',
    subtitle: '敲破掉下香蕉雨補 +3 根',
    description: '吊掛在半空中的派對皮納塔，敲開後噴出滿滿金黃香蕉雨，立刻補充 3 根香蕉並全場歡呼！',
    effectText: '補充 +3 根香蕉＋集體歡呼',
    priceCoins: 65,
    icon: 'celebration',
    placement: 'ceiling',
    consumable: true,
    accentBg: 'bg-honey-gold/40',
    accentText: 'text-on-honey-gold',
  },
  {
    id: 'bubble-machine',
    name: '夢幻泡泡機',
    subtitle: '滿天彩色泡泡、全員追逐',
    description: '猴子跑來按下開關後，辦公室飄滿夢幻彩色泡泡 12 秒，所有猴子會興奮蹦跳追泡泡！',
    effectText: '泡泡濾鏡＋全員愛心蹦跳',
    priceCoins: 50,
    icon: 'bubble_chart',
    placement: 'floor',
    consumable: true,
    accentBg: 'bg-secondary-container',
    accentText: 'text-on-secondary-container',
  },
  {
    id: 'campfire',
    name: '暖暖露營營火',
    subtitle: '召喚全體猴子圍爐取暖',
    description: '點燃溫暖不燙人的迷你露營營火，所有猴子會主動圍成半圓取暖烤香蕉，超有凝聚力！',
    effectText: '暖光濾鏡＋全員圍爐療癒',
    priceCoins: 75,
    icon: 'local_fire_department',
    placement: 'floor',
    consumable: true,
    accentBg: 'bg-error-container',
    accentText: 'text-on-error-container',
  },
  {
    id: 'hamster-wheel',
    name: '元氣滾輪跑道',
    subtitle: '奔跑發電＋掉落 +25 金幣',
    description: '好奇的猴子會衝進滾輪高速狂奔翻滾，停下來雖然有點眼冒金星，但會甩出 +25 金幣獎勵！',
    effectText: '衝刺旋轉＋額外 +25 金幣',
    priceCoins: 60,
    icon: 'motion_photos_on',
    placement: 'floor',
    consumable: true,
    accentBg: 'bg-primary-container',
    accentText: 'text-on-primary-container',
  },
];

export function getPropById(id: PropId): PropDefinition {
  return SHOP_PROPS.find((p) => p.id === id) || SHOP_PROPS[0];
}

export const DEFAULT_OFFICE_SCENE: SceneDefinition = {
  id: 'office',
  name: '溫暖猴子辦公室',
  subtitle: '初始基地',
  goalTitle: '初始工作空間',
  goalDescription: '溫暖木質地板與大窗戶，理財猴們的起點基地。',
  imageSrc: '/src/assets/images/office_scene_bg_1797478848441.jpg',
  icon: 'home_work',
  accentBg: 'bg-primary-container',
  accentText: 'text-on-primary-container',
};

export const UNLOCKABLE_SCENES: SceneDefinition[] = [
  {
    id: 'times-square',
    name: '紐約時代廣場',
    subtitle: '霓虹都會',
    goalTitle: '每日任務：今日記帳達人',
    goalDescription: '新增 1 筆新收支紀錄（累計 8 筆），帶猴子逛閃耀看板與黃色計程車大道！',
    imageSrc: '/src/assets/images/scene_times_square_1797481369884.jpg',
    linkedDailyId: 'daily-log',
    icon: 'location_city',
    accentBg: 'bg-secondary-container',
    accentText: 'text-on-secondary-container',
  },
  {
    id: 'paris-cafe',
    name: '巴黎露天咖啡館',
    subtitle: '浪漫左岸',
    goalTitle: '每日任務：香蕉下午茶餵食',
    goalDescription: '拖移 1 根香蕉餵食猴子，解鎖艾菲爾鐵塔下的法式可頌露天座！',
    imageSrc: '/src/assets/images/scene_paris_cafe_1797481370889.jpg',
    linkedDailyId: 'daily-feed',
    icon: 'local_cafe',
    accentBg: 'bg-error-container',
    accentText: 'text-on-error-container',
  },
  {
    id: 'hawaii',
    name: '夏威夷渡假海灘',
    subtitle: '陽光海島',
    goalTitle: '每日任務：辦公室互動安撫',
    goalDescription: '在場景中點擊或拖移猴子互動 2 次，帶牠們去碧藍海灣沙灘渡假！',
    imageSrc: '/src/assets/images/scene_hawaii_beach_1797481371448.jpg',
    linkedDailyId: 'daily-interact',
    icon: 'beach_access',
    accentBg: 'bg-honey-gold/40',
    accentText: 'text-on-honey-gold',
  },
  {
    id: 'kyoto-sakura',
    name: '京都櫻花茶屋',
    subtitle: '春日和風',
    goalTitle: '每日任務：開源入帳小幫手',
    goalDescription: '累計總收入達 NT$ 55,000，在滿開粉紅櫻花與鳥居旁享用抹茶！',
    imageSrc: '/src/assets/images/scene_kyoto_sakura_1797481372918.jpg',
    linkedDailyId: 'daily-income',
    icon: 'park',
    accentBg: 'bg-error-container',
    accentText: 'text-on-error-container',
  },
  {
    id: 'swiss-alps',
    name: '阿爾卑斯雲端木屋',
    subtitle: '高山牧場',
    goalTitle: '每日任務：手搖飲戒斷挑戰',
    goalDescription: '本月餐飲支出維持 NT$ 5,000 以下，入住雪山花田歐風小木屋！',
    imageSrc: '/src/assets/images/scene_swiss_alps_1797481371678.jpg',
    linkedDailyId: 'daily-drink',
    icon: 'landscape',
    accentBg: 'bg-primary-container',
    accentText: 'text-on-primary-container',
  },
  {
    id: 'aurora-camp',
    name: '北歐極光雪屋營地',
    subtitle: '極地星空',
    goalTitle: '每日任務：零衝動網購日',
    goalDescription: '購物與娛樂支出維持 NT$ 9,000 以下，在極光與營火旁仰望星空！',
    imageSrc: '/src/assets/images/scene_aurora_camp_1797481392207.jpg',
    linkedDailyId: 'daily-no-impulse',
    icon: 'nights_stay',
    accentBg: 'bg-primary-container',
    accentText: 'text-on-primary-container',
  },
  {
    id: 'coral-aquarium',
    name: '珊瑚海底玻璃隧道',
    subtitle: '夢幻深海',
    goalTitle: '每日任務：檢閱七猴圖鑑',
    goalDescription: '前往「猴子圖鑑」檢視收藏，漫步在熱帶魚群與粉嫩珊瑚拱門之間！',
    imageSrc: '/src/assets/images/scene_coral_aquarium_1797481393421.jpg',
    linkedDailyId: 'daily-wardrobe',
    icon: 'water',
    accentBg: 'bg-primary-container',
    accentText: 'text-on-primary-container',
  },
  {
    id: 'amusement-park',
    name: '夢幻摩天輪樂園',
    subtitle: '歡樂嘉年華',
    goalTitle: '每日任務：掌握收支報表',
    goalDescription: '前往「收支報表」掌握財務比例，包場粉彩摩天輪遊樂園！',
    imageSrc: '/src/assets/images/scene_ferris_park_1797481394441.jpg',
    linkedDailyId: 'daily-reports',
    icon: 'attractions',
    accentBg: 'bg-honey-gold/40',
    accentText: 'text-on-honey-gold',
  },
  {
    id: 'zen-onsen',
    name: '森林秘境溫泉庭院',
    subtitle: '竹林湯屋',
    goalTitle: '每日任務：守住錢包達標',
    goalDescription: '維持總存款 NT$ 40,000 以上，在竹林與柚子蒸氣溫泉徹底放鬆！',
    imageSrc: '/src/assets/images/scene_zen_onsen_1797481392425.jpg',
    linkedDailyId: 'daily-streak',
    icon: 'spa',
    accentBg: 'bg-primary-container',
    accentText: 'text-on-primary-container',
  },
  {
    id: 'space-station',
    name: '宇宙香蕉太空站',
    subtitle: '星際總部',
    goalTitle: '每日任務：高儲蓄率挑戰',
    goalDescription: '儲蓄率達 75% 以上，把辦公室升空到土星環與香蕉新月旁！',
    imageSrc: '/src/assets/images/scene_space_station_1797481399543.jpg',
    linkedDailyId: 'daily-savings-rate',
    icon: 'rocket_launch',
    accentBg: 'bg-secondary-container',
    accentText: 'text-on-secondary-container',
  },
];

export const ALL_SCENES: SceneDefinition[] = [DEFAULT_OFFICE_SCENE, ...UNLOCKABLE_SCENES];

export interface TaskProgressMetrics {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  transactions: Transaction[];
  bananasFedCount: number;
  monkeyInteractedCount: number;
  visitedWardrobe: boolean;
  visitedReports: boolean;
  unlockedSceneCount?: number;
}

export function evaluateTaskStatus(
  taskId: string,
  metrics: TaskProgressMetrics,
): { ready: boolean; progressPct: number; statusLabel: string } {
  const {
    balance,
    totalIncome,
    totalExpense,
    transactions,
    bananasFedCount,
    monkeyInteractedCount,
    visitedWardrobe,
    visitedReports,
    unlockedSceneCount = 1,
  } = metrics;

  const unlockedMonkeysCount = MONKEYS.filter((m) => balance >= m.unlockThreshold).length;
  const savingsRate =
    totalIncome > 0 ? Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100)) : 0;

  switch (taskId) {
    case 'daily-log': {
      const ok = transactions.length >= 8;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((transactions.length / 8) * 100)),
        statusLabel: ok ? '已新增紀錄（可領取）' : `目前 ${transactions.length} / 8 筆紀錄`,
      };
    }
    case 'daily-feed': {
      const ok = bananasFedCount >= 1;
      return {
        ready: ok,
        progressPct: ok ? 100 : 0,
        statusLabel: ok ? '已完成餵食（可領取）' : `進度 ${bananasFedCount} / 1 次餵食`,
      };
    }
    case 'daily-interact': {
      const ok = monkeyInteractedCount >= 2;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((monkeyInteractedCount / 2) * 100)),
        statusLabel: ok ? '互動達標（可領取）' : `互動 ${monkeyInteractedCount} / 2 次`,
      };
    }
    case 'daily-income': {
      const ok = totalIncome >= 55000;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((totalIncome / 55000) * 100)),
        statusLabel: ok
          ? '總收入達標（可領取）'
          : `${formatCurrency(totalIncome)} / ${formatCurrency(55000)}`,
      };
    }
    case 'daily-drink': {
      const drinkSpend = transactions
        .filter((t) => t.type === 'expense' && t.category === '餐飲')
        .reduce((acc, t) => acc + t.amount, 0);
      const ok = drinkSpend <= 5000;
      return {
        ready: ok,
        progressPct: ok ? 100 : 60,
        statusLabel: ok ? '餐飲預算達標（可領取）' : `目前餐飲支出 ${formatCurrency(drinkSpend)}`,
      };
    }
    case 'daily-no-impulse': {
      const impulseSpend = transactions
        .filter((t) => t.type === 'expense' && (t.category === '購物' || t.category === '娛樂'))
        .reduce((acc, t) => acc + t.amount, 0);
      const ok = impulseSpend <= 9000;
      return {
        ready: ok,
        progressPct: ok ? 100 : 50,
        statusLabel: ok ? '消費紀律極佳（可領取）' : `目前購物娛樂 ${formatCurrency(impulseSpend)}`,
      };
    }
    case 'daily-wardrobe':
      return {
        ready: visitedWardrobe,
        progressPct: visitedWardrobe ? 100 : 0,
        statusLabel: visitedWardrobe ? '已拜訪圖鑑（可領取）' : '尚未前往猴子圖鑑',
      };
    case 'daily-reports':
      return {
        ready: visitedReports,
        progressPct: visitedReports ? 100 : 0,
        statusLabel: visitedReports ? '已檢視報表（可領取）' : '尚未前往收支報表',
      };
    case 'daily-streak': {
      const ok = balance >= 40000;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((balance / 40000) * 100)),
        statusLabel: ok ? '守住錢包達標（可領取）' : `${formatCurrency(balance)} / ${formatCurrency(40000)}`,
      };
    }
    case 'daily-savings-rate': {
      const ok = savingsRate >= 75;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((savingsRate / 75) * 100)),
        statusLabel: ok ? `儲蓄率 ${savingsRate}%（可領取）` : `目前儲蓄率 ${savingsRate}% / 75%`,
      };
    }
    // 10 套全套服裝解鎖任務
    case 'outfit-hawaii': {
      const ok = transactions.length >= 8;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((transactions.length / 8) * 100)),
        statusLabel: ok ? '置裝完成（可領取）' : `目前 ${transactions.length} / 8 筆紀錄`,
      };
    }
    case 'outfit-chef': {
      const ok = bananasFedCount >= 2;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((bananasFedCount / 2) * 100)),
        statusLabel: ok ? '主廚出師（可領取）' : `已餵食 ${bananasFedCount} / 2 根香蕉`,
      };
    }
    case 'outfit-detective': {
      const ok = monkeyInteractedCount >= 3;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((monkeyInteractedCount / 3) * 100)),
        statusLabel: ok ? '搜查完成（可領取）' : `互動 ${monkeyInteractedCount} / 3 次`,
      };
    }
    case 'outfit-pirate':
      return {
        ready: visitedWardrobe,
        progressPct: visitedWardrobe ? 100 : 0,
        statusLabel: visitedWardrobe ? '海盜船出航（可領取）' : '尚未前往猴子圖鑑',
      };
    case 'outfit-explorer':
      return {
        ready: visitedReports,
        progressPct: visitedReports ? 100 : 0,
        statusLabel: visitedReports ? '裝備整裝（可領取）' : '尚未前往收支報表',
      };
    case 'outfit-kimono': {
      const worldCount = Math.max(0, unlockedSceneCount - 1);
      const ok = worldCount >= 1;
      return {
        ready: ok,
        progressPct: ok ? 100 : 0,
        statusLabel: ok ? '旅人達標（可領取）' : `已解鎖 ${worldCount} / 1 個世界場景`,
      };
    }
    case 'outfit-wizard': {
      const ok = totalIncome >= 60000;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((totalIncome / 60000) * 100)),
        statusLabel: ok
          ? '魔力充沛（可領取）'
          : `${formatCurrency(totalIncome)} / ${formatCurrency(60000)}`,
      };
    }
    case 'outfit-ninja': {
      const ok = balance >= 65000;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((balance / 65000) * 100)),
        statusLabel: ok ? '忍者登場（可領取）' : `${formatCurrency(balance)} / ${formatCurrency(65000)}`,
      };
    }
    case 'outfit-astronaut': {
      const ok = balance >= 100000;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((balance / 100000) * 100)),
        statusLabel: ok ? '星際就緒（可領取）' : `${formatCurrency(balance)} / ${formatCurrency(100000)}`,
      };
    }
    case 'outfit-royal': {
      const ok = balance >= 250000;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((balance / 250000) * 100)),
        statusLabel: ok ? '皇室加冕（可領取）' : `${formatCurrency(balance)} / ${formatCurrency(250000)}`,
      };
    }
    case 'career-first-bucket':
      return { ready: balance >= 10000, progressPct: balance >= 10000 ? 100 : 0, statusLabel: '' };
    case 'career-office-expand':
      return { ready: unlockedMonkeysCount >= 2, progressPct: unlockedMonkeysCount >= 2 ? 100 : 0, statusLabel: '' };
    case 'career-wardrobe-pro':
      return { ready: balance >= 60000, progressPct: balance >= 60000 ? 100 : 0, statusLabel: '' };
    case 'career-anti-inflation':
      return { ready: savingsRate >= 75, progressPct: Math.min(100, savingsRate), statusLabel: '' };
    case 'career-million':
      return { ready: balance >= 1600000, progressPct: balance >= 1600000 ? 100 : 0, statusLabel: '' };
    case 'career-legend':
      return { ready: balance >= 4500000, progressPct: balance >= 4500000 ? 100 : 0, statusLabel: '' };
    // 誠實支出與理性消費活動任務
    case 'act-honest-expense': {
      const expenseCount = transactions.filter((t) => t.type === 'expense').length;
      const ok = expenseCount >= 3;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((expenseCount / 3) * 100)),
        statusLabel: ok ? '已誠實記帳（可領取）' : `已記錄 ${expenseCount} / 3 筆支出`,
      };
    }
    case 'act-mindful-food': {
      const foodTxs = transactions.filter((t) => t.type === 'expense' && t.category === '餐飲');
      const foodTotal = foodTxs.reduce((acc, t) => acc + t.amount, 0);
      const ok = foodTxs.length >= 1 && foodTotal <= 5000;
      return {
        ready: ok,
        progressPct: foodTxs.length === 0 ? 20 : ok ? 100 : 65,
        statusLabel:
          foodTxs.length === 0
            ? '請先記錄 1 筆餐飲支出'
            : ok
              ? `餐飲支出 ${formatCurrency(foodTotal)}（達標可領取）`
              : `目前餐飲 ${formatCurrency(foodTotal)} / 上限 5,000`,
      };
    }
    case 'act-category-balance': {
      const cats = new Set(transactions.filter((t) => t.type === 'expense').map((t) => t.category));
      const ok = cats.size >= 3;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((cats.size / 3) * 100)),
        statusLabel: ok ? `已涵蓋 ${cats.size} 種分類（可領取）` : `已涵蓋 ${cats.size} / 3 種支出分類`,
      };
    }
    case 'act-budget-guard': {
      const expCount = transactions.filter((t) => t.type === 'expense').length;
      const ratio = totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 100;
      const ok = expCount >= 2 && totalIncome > 0 && ratio <= 45;
      return {
        ready: ok,
        progressPct: ok ? 100 : Math.max(0, Math.min(90, 100 - Math.max(0, ratio - 45))),
        statusLabel:
          expCount < 2
            ? `至少需 2 筆支出（目前 ${expCount} 筆）`
            : ok
              ? `支出佔比 ${ratio}%（達標可領取）`
              : `支出佔比 ${ratio}% / 目標 ≤ 45%`,
      };
    }
    case 'act-steady-saver': {
      const total = transactions.length;
      const ok = total >= 5;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((total / 5) * 100)),
        statusLabel: ok ? `已累積 ${total} 筆紀錄（可領取）` : `已累積 ${total} / 5 筆紀錄`,
      };
    }
    case 'act-small-treats': {
      const smallCount = transactions.filter((t) => t.type === 'expense' && t.amount <= 500).length;
      const ok = smallCount >= 2;
      return {
        ready: ok,
        progressPct: Math.min(100, Math.round((smallCount / 2) * 100)),
        statusLabel: ok
          ? `已記錄 ${smallCount} 筆小額支出（可領取）`
          : `已記錄 ${smallCount} / 2 筆 NT$ 500 以下支出`,
      };
    }
    default:
      return { ready: false, progressPct: 0, statusLabel: '' };
  }
}

export function getSceneGoalProgress(
  sceneId: SceneId,
  metrics: TaskProgressMetrics,
): { met: boolean; pct: number; progressText: string } {
  const scene = ALL_SCENES.find((s) => s.id === sceneId);
  if (!scene || !scene.linkedDailyId) {
    return { met: true, pct: 100, progressText: '初始基地（已解鎖）' };
  }
  const evalResult = evaluateTaskStatus(scene.linkedDailyId, metrics);
  return {
    met: evalResult.ready,
    pct: evalResult.progressPct,
    progressText: evalResult.statusLabel,
  };
}

export const INITIAL_APP_STATE: AppState = {
  transactions: INITIAL_TRANSACTIONS,
  soundOn: true,
  panicMode: false,
  bananas: 125,
  coins: 80,
  propInventory: {
    ...EMPTY_PROP_INVENTORY,
    'mystery-box': 1,
  },
  rainbowMonkeyUntil: {},
  dailyExpenseRewardDate: '',
  dailyExpenseRewardCount: 0,
  doubleCoinBonusCharges: 0,
  bananasFedCount: 0,
  monkeyInteractedCount: 0,
  visitedWardrobe: false,
  visitedReports: false,
  claimedIds: ['career-first-bucket'],
  selectedMonkeyId: 1,
  peakBalance: 38500,
  activeSceneId: 'office',
  unlockedSceneIds: ['office'],
  unlockedCostumeIds: ['business'],
  monkeyCostumes: {},
  overrideBalance: null,
  overrideIncome: null,
  overrideExpense: null,
};

export function formatCurrency(amount: number): string {
  return 'NT$ ' + Math.max(0, Math.round(amount)).toLocaleString('zh-TW');
}
