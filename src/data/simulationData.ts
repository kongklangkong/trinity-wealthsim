import { AssetConfig, AssetId, SimulationRound } from '../types/wealth';

export const ASSETS_MASTER: Record<AssetId, AssetConfig> = {
  cash: {
    id: 'cash',
    nameTh: 'เงินฝาก & ตลาดเงิน (Money Market)',
    nameEn: 'Cash & Money Market',
    ticker: 'CASH / MMF',
    category: 'สภาพคล่อง',
    riskLevel: 1,
    expectedReturnAvg: 1.8,
    volatility: 'ต่ำมาก',
    color: '#0284c7', // Sky
    iconName: 'Banknote',
    descriptionTh: 'เงินฝากออมทรัพย์ดอกเบี้ยพิเศษและกองทุนรวมตลาดเงิน มีสภาพคล่องสูงสุด โอกาสขาดทุนเงินต้นต่ำมาก',
    suitabilityTh: 'เหมาะสำหรับเป็นเงินสำรองฉุกเฉินและพักเงินรอโอกาส'
  },
  bonds: {
    id: 'bonds',
    nameTh: 'พันธบัตรรัฐบาล & ตราสารหนี้ไทย',
    nameEn: 'Thai Gov & Investment-Grade Bonds',
    ticker: 'GOV & IG BOND',
    category: 'ตราสารหนี้',
    riskLevel: 3,
    expectedReturnAvg: 3.2,
    volatility: 'ต่ำ',
    color: '#10b981', // Emerald
    iconName: 'ShieldCheck',
    descriptionTh: 'พันธบัตรรัฐบาลไทยและตราสารหนี้คุณภาพดี ให้ผลตอบแทนสม่ำเสมอในรูปดอกเบี้ย',
    suitabilityTh: 'เหมาะสำหรับผู้ต้องการลดความผันผวนของพอร์ตและสร้างกระแสเงินสด'
  },
  thai_dividend: {
    id: 'thai_dividend',
    nameTh: 'หุ้นไทยปันผลสูง & หุ้นใหญ่ (SET50)',
    nameEn: 'Thai Bluechip & High Dividend',
    ticker: 'THAI EQUITY',
    category: 'หุ้นไทย',
    riskLevel: 5,
    expectedReturnAvg: 6.5,
    volatility: 'ปานกลาง',
    color: '#3b82f6', // Blue
    iconName: 'Building2',
    descriptionTh: 'หุ้นบริษัทขนาดใหญ่ในตลาดหลักทรัพย์ไทย เน้นธุรกิจที่มีกระแสเงินสดมั่นคงและจ่ายเงินปันผลต่อเนื่อง',
    suitabilityTh: 'เหมาะสำหรับผู้รับความเสี่ยงปานกลาง ต้องการเงินปันผลสม่ำเสมอ'
  },
  global_tech: {
    id: 'global_tech',
    nameTh: 'หุ้นต่างประเทศ & เทคโนโลยีโลก',
    nameEn: 'Global Equities & Tech Index',
    ticker: 'GLOBAL TECH',
    category: 'หุ้นต่างประเทศ',
    riskLevel: 6,
    expectedReturnAvg: 10.5,
    volatility: 'สูง',
    color: '#8b5cf6', // Violet
    iconName: 'Globe',
    descriptionTh: 'กองทุนดัชนีหุ้นสหรัฐฯ/โลก และกลุ่มเทคโนโลยี เช่น AI, Cloud, Semiconductor มีศักยภาพเติบโตระยะยาวสูง',
    suitabilityTh: 'เหมาะสำหรับผู้ต้องการสร้างความมั่งคั่งระยะยาวและทนการขึ้นลงระหว่างทางได้'
  },
  reits: {
    id: 'reits',
    nameTh: 'กองทุนอสังหาริมทรัพย์ & โครงสร้างพื้นฐาน',
    nameEn: 'REITs & Infrastructure Funds',
    ticker: 'REITs / INFRA',
    category: 'อสังหาริมทรัพย์',
    riskLevel: 5,
    expectedReturnAvg: 5.8,
    volatility: 'ปานกลาง',
    color: '#f59e0b', // Amber
    iconName: 'Landmark',
    descriptionTh: 'กองทุนรวมที่ถือครองอาคารสำนักงาน ศูนย์การค้า โลจิสติกส์ และโครงข่ายพื้นฐาน มีรายได้ค่าเช่าสม่ำเสมอ',
    suitabilityTh: 'เหมาะสำหรับกระจายความเสี่ยงและรับเงินปันผลชนะเงินเฟ้อ'
  },
  gold: {
    id: 'gold',
    nameTh: 'ทองคำ & สินค้าโภคภัณฑ์',
    nameEn: 'Gold & Safe-Haven Commodities',
    ticker: 'GOLD',
    category: 'สินทรัพย์ปลอดภัย',
    riskLevel: 5,
    expectedReturnAvg: 5.2,
    volatility: 'ปานกลาง',
    color: '#eab308', // Gold
    iconName: 'Coins',
    descriptionTh: 'สินทรัพย์ปลอดภัย (Safe Haven) ที่มักปรับตัวขึ้นเวลาเกิดวิกฤติเศรษฐกิจหรือเงินเฟ้อ เพื่อช่วยประคองมูลค่าพอร์ต',
    suitabilityTh: 'เหมาะสำหรับเป็นเกราะป้องกันความเสี่ยงเวลาตลาดหุ้นเกิดวิกฤติ'
  },
  crypto: {
    id: 'crypto',
    nameTh: 'สินทรัพย์ดิจิทัลทางเลือก (เสี่ยงสูงมาก)',
    nameEn: 'Alternative Digital Assets',
    ticker: 'DIGITAL ASSET',
    category: 'สินทรัพย์ทางเลือกสูง',
    riskLevel: 8,
    expectedReturnAvg: 14.0,
    volatility: 'สูงมาก',
    color: '#ec4899', // Pink
    iconName: 'Zap',
    descriptionTh: 'สินทรัพย์ดิจิทัลที่มีโอกาสเติบโตสูง แต่ราคาสามารถแกว่งตัวขึ้นลง 40–70% ภายในระยะเวลาสั้น',
    suitabilityTh: 'เหมาะเฉพาะสัดส่วนน้อย (เช่น 0–10%) สำหรับผู้เข้าใจความเสี่ยงสูงมากได้'
  }
};

export const SIMULATION_ROUNDS: SimulationRound[] = [
  {
    year: 1,
    titleTh: 'ปีที่ 1: ตลาดกระทิงสดใส & ยุคกระแสเทคโนโลยีพุ่งแรง',
    titleEn: 'Year 1: The Bull Market & Tech Momentum Boom',
    narrativeTh: 'เศรษฐกิจทั่วโลกเติบโตดี นวัตกรรมเทคโนโลยีและการท่องเที่ยวไทยฟื้นตัว ดัชนีหุ้นต่างประเทศและคริปโตปรับตัวขึ้นอย่างร้อนแรง กระตุ้นความอยากรวยเร็วของนักลงทุนรายย่อย',
    headlineTh: 'พาดหัวข่าวเศรษฐกิจ: "หุ้นเทคโนโลยีโลกทำ All-Time High — นักวิเคราะห์ชี้เข้าสู่ยุคซูเปอร์ไซเคิล"',
    marketCondition: 'bull',
    marketToneTh: 'ความเชื่อมั่นในตลาดสูงมาก (Extreme Greed)',
    assetReturns: {
      cash: 1.8,
      bonds: 2.5,
      thai_dividend: 9.8,
      global_tech: 34.2,
      reits: 6.5,
      gold: 4.0,
      crypto: 52.0
    },
    keyInsightsTh: [
      'หุ้นโกลบอลเทค (+34.2%) และคริปโต (+52%) พุ่งทะยาน',
      'ตราสารหนี้และเงินสดให้ผลตอบแทนคงที่แต่โตช้ากว่าหุ้นมาก',
      'นักลงทุนหลายคนเริ่มเกิดอาการ FOMO อยากเทขายเงินสดมาทุ่มซื้อสินทรัพย์เสี่ยง'
    ]
  },
  {
    year: 2,
    titleTh: 'ปีที่ 2: วิกฤติ Black Swan ตลาดดิ่งเหว & วิกฤติความตื่นตระหนก',
    titleEn: 'Year 2: The Global Black Swan Crash',
    narrativeTh: 'เกิดเหตุการณ์ไม่คาดฝันระดับโลก (สงครามขยายวงกว้างและล็อกดาวน์ระบบห่วงโซ่อุปทาน) ตลาดหุ้นทั่วโลกเผชิญแรงเทขายรุนแรงที่สุดในรอบ 10 ปี สินทรัพย์เสี่ยงดิ่งฮวบในเวลาเพียงไม่กี่สัปดาห์',
    headlineTh: 'ข่าวด่วน: "ตลาดหุ้นทั่วโลกเข้าสู่ภาวะหมี — เกิด Panic Selling ดัชนีดิ่งเหวกว่า 30% ใน 3 สัปดาห์"',
    marketCondition: 'crash',
    marketToneTh: 'ความกลัวครอบงำตลาดสูงสุด (Extreme Fear)',
    assetReturns: {
      cash: 1.6,
      bonds: 4.8, // Flight to safety in bonds
      thai_dividend: -21.4,
      global_tech: -36.5,
      reits: -18.2,
      gold: 24.5, // Gold surges as safe haven
      crypto: -48.0
    },
    keyInsightsTh: [
      'หุ้นเทค (-36.5%) และคริปโต (-48.0%) ติดลบอย่างหนัก พอร์ตที่ไม่มีสินทรัพย์ปลอดภัยจะขาดทุนสูง',
      'ทองคำ (+24.5%) และพันธบัตรรัฐบาล (+4.8%) ทำหน้าที่เป็นเกราะป้องกันวิกฤติได้ยอดเยี่ยม',
      'จุดทดสอบจิตวิทยาสำคัญ: คุณจะตื่นตระหนกขายทิ้งที่ก้นเหว หรือกล้าถือ/ซื้อเพิ่มตามแผน?'
    ]
  },
  {
    year: 3,
    titleTh: 'ปีที่ 3: การดีดตัวรูปตัว V & มาตรการฟื้นฟูเศรษฐกิจโลก',
    titleEn: 'Year 3: The Spectacular V-Shape Rebound',
    narrativeTh: 'ธนาคารกลางและรัฐบาลทั่วโลกอัดฉีดสภาพคล่องครั้งประวัติศาสตร์เพื่อพยุงเศรษฐกิจ ตลาดหุ้นฟื้นตัวอย่างรวดเร็วเหนือความคาดหมายของนักวิเคราะห์ ส่วนผู้ที่ขายล้างพอร์ตไปในปีก่อนตกรถอย่างน่าเสียดาย',
    headlineTh: 'พาดหัวข่าว: "ตลาดหุ้นรีบาวด์แรงทะลุจุดเดิม! สภาพคล่องมหาศาลหนุนสินทรัพย์เสี่ยงฟื้นตัวทั่วโลก"',
    marketCondition: 'rebound',
    marketToneTh: 'การฟื้นตัวและพลิกฟื้นความเชื่อมั่น (Hope & Recovery)',
    assetReturns: {
      cash: 1.2,
      bonds: -1.5,
      thai_dividend: 18.4,
      global_tech: 42.8,
      reits: 14.2,
      gold: -3.8,
      crypto: 65.0
    },
    keyInsightsTh: [
      'หุ้นเทค (+42.8%) และคริปโต (+65.0%) ดีดตัวกลับมาทำจุดสูงสุดใหม่',
      'นักลงทุนที่ยึดมั่นในวินัย (DCA) ได้ต้นทุนถูกและสร้างผลกำไรก้าวกระโดด',
      'ผู้ที่ตื่นตระหนกขายไปตอนติดลบในปี 2 เผชิญกับความเจ็บปวดจากการ "ขายหมูติดเงินสด"'
    ]
  },
  {
    year: 4,
    titleTh: 'ปีที่ 4: วิกฤติเงินเฟ้อพุ่งสูง & วัฏจักรดอกเบี้ยขาขึ้น (Stagflation Shock)',
    titleEn: 'Year 4: Sticky Inflation & Interest Rate Shock',
    narrativeTh: 'ราคาพลังงานและสินค้าอุปโภคบริโภคทะยานสูง ส่งผลให้ธนาคารกลางต้องปรับขึ้นอัตราดอกเบี้ยอย่างต่อเนื่อง พันธบัตรเดิมมูลค่าลดลง หุ้นเก็งกำไรโดนปรับลด Valuation แต่หุ้นปันผลและเงินฝากกลับมาโดดเด่น',
    headlineTh: 'รายงานพิเศษ: "เงินเฟ้อพุ่งสูงสุดรอบ 40 ปี — เฟดและแบงก์ชาติขึ้นดอกเบี้ยแรง สินทรัพย์ปรับสมดุลใหม่"',
    marketCondition: 'inflation_shock',
    marketToneTh: 'ความไม่แน่นอนทางนโยบายการเงิน (Uncertainty & Rotation)',
    assetReturns: {
      cash: 3.4, // Cash yield rises!
      bonds: -7.2, // Rate hike drops existing bond prices
      thai_dividend: 12.6, // High dividend outperformance
      global_tech: -14.8,
      reits: -4.5,
      gold: 9.2,
      crypto: -22.0
    },
    keyInsightsTh: [
      'หุ้นไทยปันผลสูง (+12.6%) และทองคำ (+9.2%) สามารถต้านทานเงินเฟ้อได้ดีเยี่ยม',
      'พันธบัตร (-7.2%) โดนผลกระทบจากดอกเบี้ยขาขึ้นอย่างหนัก',
      'พิสูจน์ให้เห็นว่า "การกระจายความเสี่ยงแบบ Asset Allocation" มีความสำคัญเพียงใดในแต่ละวัฏจักร'
    ]
  },
  {
    year: 5,
    titleTh: 'ปีที่ 5: สู่ยุคใหม่ AI Transformation & การเติบโตอย่างยั่งยืน',
    titleEn: 'Year 5: The AI Super-Cycle & Sustainable Wealth Horizon',
    narrativeTh: 'อัตราเงินเฟ้อเข้าสู่เป้าหมาย อัตราดอกเบี้ยเริ่มทรงตัว การนำ AI มาใช้จริงในภาคธุรกิจสร้างผลิตภาพมหาศาล ตลาดหุ้นทั่วโลกเข้าสู่ยุคการเติบโตที่มีคุณภาพและผลประกอบการที่แท้จริงรองรับ',
    headlineTh: 'พาดหัวข่าวใหญ่: "เทคโนโลยี AI ขับเคลื่อนผลประกอบการบริษัทจดทะเบียนทั่วโลกเติบโตมั่นคง"',
    marketCondition: 'mature',
    marketToneTh: 'การเติบโตสมดุลและมั่นคง (Sustainable Growth)',
    assetReturns: {
      cash: 2.2,
      bonds: 4.5,
      thai_dividend: 8.5,
      global_tech: 21.6,
      reits: 9.8,
      gold: 3.2,
      crypto: 18.0
    },
    keyInsightsTh: [
      'ทุกกลุ่มสินทรัพย์ให้ผลตอบแทนเป็นบวก นำโดย Global Tech (+21.6%) และ REITs (+9.8%)',
      'พอร์ตการลงทุนที่มีการจัดสรรที่ดีผ่านพ้น 5 ปีแห่งวัฏจักรอย่างแข็งแกร่ง',
      'ผลลัพธ์ของพฤติกรรมและการตัดสินใจตลอด 5 ปี จะสะท้อนออกมาในผลกำไรสุทธิและความมั่งคั่งของคุณ'
    ]
  }
];

export const BEHAVIORAL_REASONS = {
  SELL: [
    {
      id: 'fear_capital_loss',
      labelTh: 'กลัวเงินต้นหดหายไปมากกว่านี้ ทนเห็นพอร์ตแดงไม่ไหว',
      category: 'fear' as const,
      biasTag: 'Loss Aversion (ความกลัวการสูญเสีย)'
    },
    {
      id: 'lock_profit_early',
      labelTh: 'พอใจกำไรแล้ว กลัวราคาจะร่วงลงมาเสียก่อน',
      category: 'greed' as const,
      biasTag: 'Disposition Effect (ขายหมู)'
    },
    {
      id: 'market_timing_wait',
      labelTh: 'อยากถือเงินสดเพื่อรอจังหวะตลาดนิ่งแล้วค่อยเข้าซื้อใหม่',
      category: 'timing' as const,
      biasTag: 'Market Timing Bias (พยายามจับจังหวะตลาด)'
    },
    {
      id: 'discipline_rebalance',
      labelTh: 'ปรับลดสัดส่วนตามวินัย เพราะสินทรัพย์โตเกินเป้าหมายพอร์ต',
      category: 'discipline' as const,
      biasTag: 'Disciplined Rebalancing (วินัยการลงทุน)'
    },
    {
      id: 'lost_conviction',
      labelTh: 'รู้สึกว่าสินทรัพย์นี้หมดอนาคต ไม่น่าจะฟื้นกลับมาได้',
      category: 'apathy' as const,
      biasTag: 'Recency Bias (มองตามข่าวระยะสั้น)'
    }
  ],
  BUY: [
    {
      id: 'buy_dip_cheap',
      labelTh: 'มองเป็นโอกาสทอง ซื้อสินทรัพย์พื้นฐานดีราคาถูก (Buy the Dip)',
      category: 'discipline' as const,
      biasTag: 'Value / Contrarian Investor (มองสวนกระแส)'
    },
    {
      id: 'fomo_momentum',
      labelTh: 'เห็นราคาวิ่งแรง กลัวตกรถ อยากได้กำไรก้อนใหญ่เพิ่มขึ้น',
      category: 'greed' as const,
      biasTag: 'FOMO / Chasing Returns (ความโลภไล่ราคา)'
    },
    {
      id: 'regular_dca',
      labelTh: 'ซื้อเพิ่มถัวเฉลี่ยตามวินัย DCA ไม่สนใจว่าตลาดจะขึ้นหรือลง',
      category: 'discipline' as const,
      biasTag: 'Dollar Cost Averaging (วินัยการออมทบต้น)'
    },
    {
      id: 'gut_feeling',
      labelTh: 'เชื่อมั่นจากสัญชาตญาณส่วนตัวว่าตลาดกำลังจะระเบิดขึ้น',
      category: 'timing' as const,
      biasTag: 'Overconfidence Bias (มั่นใจในตัวเองเกินไป)'
    }
  ],
  HOLD: [
    {
      id: 'hold_longterm_plan',
      labelTh: 'ยึดมั่นในแผนการลงทุนระยะยาว ไม่หวั่นไหวกับความผันผวนระยะสั้น',
      category: 'discipline' as const,
      biasTag: 'Long-term Horizon (วิสัยทัศน์ระยะยาว)'
    },
    {
      id: 'frozen_by_fear',
      labelTh: 'ไม่กล้าทำอะไร ทำตัวไม่ถูก กลัวตัดสินใจแล้วผิดพลาด',
      category: 'fear' as const,
      biasTag: 'Decision Paralysis (สับสนจนไม่กล้าขยับ)'
    },
    {
      id: 'satisfied_allocation',
      labelTh: 'สัดส่วนพอร์ตยังอยู่ในเกณฑ์สมดุลที่ยอมรับได้',
      category: 'discipline' as const,
      biasTag: 'Asset Allocation Discipline (การคงสมดุลพอร์ต)'
    }
  ],
  HOLD_CASH_SIDELINED: [
    {
      id: 'wait_market_clarity',
      labelTh: 'ยังกังวลความผันผวนของตลาด ขอถือเงินสดรอดูความชัดเจนก่อนกลับเข้าซื้อ',
      category: 'fear' as const,
      biasTag: 'Post-Crash Hesitation (กลัวหลังวิกฤติ)'
    },
    {
      id: 'wait_lower_dip',
      labelTh: 'ถือเงินสดรอจังหวะตลาดย่อตัวลงอีกเพื่อเข้าช้อนซื้อราคาถูกกว่านี้',
      category: 'timing' as const,
      biasTag: 'Market Timing Bias (รอจับจังหวะตลาด)'
    },
    {
      id: 'unsure_reentry',
      labelTh: 'ยังไม่แน่ใจว่าจะจัดพอร์ตกลับเข้าสินทรัพย์ไหนดี เลยคงเงินสดไว้ก่อน',
      category: 'apathy' as const,
      biasTag: 'Decision Paralysis (ลังเลไม่กล้ากลับเข้าตลาด)'
    }
  ]
};

export const PRESET_ALLOCATIONS: {
  id: string;
  nameTh: string;
  descTh: string;
  riskNameTh: string;
  allocation: Record<AssetId, number>;
}[] = [
  {
    id: 'conservative',
    nameTh: '🛡️ สายเน้นปลอดภัย ปกป้องเงินต้น (Conservative)',
    descTh: 'เน้นสภาพคล่อง ตราสารหนี้ และทองคำ สบายใจ ไม่ปวดหัว ผันผวนน้อย',
    riskNameTh: 'ความเสี่ยงต่ำ (ระดับ 2-3)',
    allocation: {
      cash: 30,
      bonds: 40,
      thai_dividend: 15,
      global_tech: 5,
      reits: 5,
      gold: 5,
      crypto: 0
    }
  },
  {
    id: 'balanced',
    nameTh: '⚖️ พอร์ตสมดุลมั่งคั่งมั่นคง (Balanced All-Weather)',
    descTh: 'สูตรกระจายสินทรัพย์รอบทิศทาง เติบโตไปกับโลกแต่มีกันชนยามวิกฤติ',
    riskNameTh: 'ความเสี่ยงปานกลาง (ระดับ 4-5)',
    allocation: {
      cash: 10,
      bonds: 25,
      thai_dividend: 20,
      global_tech: 25,
      reits: 10,
      gold: 10,
      crypto: 0
    }
  },
  {
    id: 'growth',
    nameTh: '🚀 มุ่งเน้นการเติบโตเชิงรุก (Aggressive Growth)',
    descTh: 'เน้นหุ้นเทคโนโลยีและหุ้นปันผล หวังผลตอบแทนชนะตลาดระยะยาว',
    riskNameTh: 'ความเสี่ยงสูง (ระดับ 6-7)',
    allocation: {
      cash: 5,
      bonds: 10,
      thai_dividend: 20,
      global_tech: 45,
      reits: 5,
      gold: 5,
      crypto: 10
    }
  }
];
