import { TrinityModelPortfolio } from '../types/wealth';

/**
 * ============================================================================
 * ILLUSTRATIVE MODEL PORTFOLIOS (พอร์ตต้นแบบตัวอย่างตามกลุ่มสินทรัพย์มาตรฐาน)
 * ============================================================================
 * หมายเหตุสำคัญ:
 *   ชื่อหมวดสินทรัพย์และตัวเลขด้านล่างเป็น "พอร์ตต้นแบบตัวอย่างเพื่อการศึกษา"
 *   (Representative Asset Classes) ไม่ใช่การชี้ชวนให้ซื้อกองทุนรวมรายตัว
 *   เมื่อลงทุนจริงผ่าน บล. ทรีนีตี้ ผู้แนะนำการลงทุน/ระบบ Streaming Fund+
 *   จะจับคู่กับกองทุนรวมหรือหลักทรัพย์จริงที่ได้รับอนุญาตจาก ก.ล.ต. ตามผล Suitability
 * ============================================================================
 */
export const TRINITY_MODEL_PORTFOLIOS: TrinityModelPortfolio[] = [
  {
    id: 'trinity_shield',
    nameTh: 'พอร์ตต้นแบบ 1: เน้นคุ้มครองเงินต้น (Capital Shield)',
    nameEn: 'Model Portfolio 1: Capital Shield',
    taglineTh: 'ต้นแบบพอร์ตปลอดภัยสูง เน้นตราสารหนี้และสภาพคล่อง เพื่อความสบายใจ',
    targetRiskLevel: 1,
    expectedAnnualReturn: 3.8,
    maxDrawdownEst: -3.5,
    allocation: {
      cash: 25,
      bonds: 50,
      thai_dividend: 15,
      global_tech: 0,
      reits: 5,
      gold: 5,
      crypto: 0
    },
    recommendedProductsTh: [
      { symbol: 'MODEL-CASH', name: 'กลุ่มกองทุนตลาดเงิน & เงินฝากสภาพคล่องสูง (Money Market)', category: 'สภาพคล่อง (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 25 },
      { symbol: 'MODEL-GOVBOND', name: 'กลุ่มพันธบัตรรัฐบาลไทยและตราสารหนี้ระยะสั้น (Gov Bonds)', category: 'ตราสารหนี้ภาครัฐ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 30 },
      { symbol: 'MODEL-IGBOND', name: 'กลุ่มกองทุนตราสารหนี้เอกชนคุณภาพดี (Investment Grade)', category: 'ตราสารหนี้เอกชน (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 20 },
      { symbol: 'MODEL-TH-DIV', name: 'กลุ่มหุ้นไทยปันผลสม่ำเสมอ (SET50 / High Dividend)', category: 'หุ้นไทย (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'โมเดลหุ้นไทย หรือ กองทุนรวมหุ้นไทย', allocationPercent: 15 },
      { symbol: 'MODEL-REIT', name: 'กลุ่มกองทุนอสังหาริมทรัพย์และโครงสร้างพื้นฐาน (REITs)', category: 'อสังหาริมทรัพย์ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'กระดาน SET หรือ กองทุนรวมอสังหาฯ', allocationPercent: 5 },
      { symbol: 'MODEL-GOLD', name: 'กลุ่มกองทุนทองคำเพื่อกระจายความเสี่ยง (Gold Hedge)', category: 'ทองคำ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 5 }
    ],
    whyFitTh: 'เหมาะสำหรับผู้ที่ไม่อยากเห็นพอร์ตติดลบหนัก ต้องการความมั่นคงของเงินต้นเป็นหลัก',
    dcaSuggestedMonthlyThb: 2000
  },
  {
    id: 'trinity_income',
    nameTh: 'พอร์ตต้นแบบ 2: เน้นเงินปันผลสม่ำเสมอ (Cash-Flow)',
    nameEn: 'Model Portfolio 2: Dividend & Income',
    taglineTh: 'ต้นแบบพอร์ตสร้างกระแสเงินสดจากเงินปันผลและค่าเช่า ควบคู่ตราสารหนี้',
    targetRiskLevel: 2,
    expectedAnnualReturn: 6.2,
    maxDrawdownEst: -8.0,
    allocation: {
      cash: 10,
      bonds: 30,
      thai_dividend: 35,
      global_tech: 10,
      reits: 10,
      gold: 5,
      crypto: 0
    },
    recommendedProductsTh: [
      { symbol: 'MODEL-TH-DIV', name: 'กลุ่มหุ้นไทยปันผลสูง (SETHD / Dividend Portfolio)', category: 'หุ้นไทย (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'แนวทาง Trinity Smart Wealth / กองทุนหุ้นไทย', allocationPercent: 35 },
      { symbol: 'MODEL-BOND', name: 'กลุ่มกองทุนรวมตราสารหนี้ระยะกลาง–ยาว (Fixed Income)', category: 'ตราสารหนี้ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 30 },
      { symbol: 'MODEL-GL-EQ', name: 'กลุ่มกองทุนดัชนีหุ้นต่างประเทศ (Global Equity / S&P500)', category: 'หุ้นต่างประเทศ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 10 },
      { symbol: 'MODEL-REIT', name: 'กลุ่มกองทุนอสังหาริมทรัพย์ & โครงสร้างพื้นฐาน (REITs / Infra)', category: 'อสังหาริมทรัพย์ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'กระดาน SET หรือ กองทุนรวมอสังหาฯ', allocationPercent: 10 },
      { symbol: 'MODEL-CASH', name: 'กลุ่มกองทุนตลาดเงินสำรองสภาพคล่อง (Money Market)', category: 'สภาพคล่อง (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 10 },
      { symbol: 'MODEL-GOLD', name: 'กลุ่มกองทุนทองคำเสริมเกราะป้องกันเงินเฟ้อ (Gold)', category: 'ทองคำ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 5 }
    ],
    whyFitTh: 'เหมาะกับผู้ที่ชอบเห็นเงินปันผลเข้าบัญชีสม่ำเสมอ ผันผวนน้อยกว่าพอร์ตหุ้นล้วน',
    dcaSuggestedMonthlyThb: 3000
  },
  {
    id: 'trinity_dca_balanced',
    nameTh: 'พอร์ตต้นแบบ 3: สมดุลทุกสภาวะตลาด (All-Weather Balanced)',
    nameEn: 'Model Portfolio 3: All-Weather Balanced',
    taglineTh: 'ต้นแบบพอร์ตกระจายความเสี่ยงรอบด้าน เติบโตไปกับตลาดโลกและมีสินทรัพย์กันชน',
    targetRiskLevel: 3,
    expectedAnnualReturn: 8.4,
    maxDrawdownEst: -13.5,
    allocation: {
      cash: 10,
      bonds: 20,
      thai_dividend: 25,
      global_tech: 30,
      reits: 5,
      gold: 10,
      crypto: 0
    },
    recommendedProductsTh: [
      { symbol: 'MODEL-GL-TECH', name: 'กลุ่มกองทุนดัชนีหุ้นสหรัฐฯ และเทคโนโลยีโลก (S&P500 / Global Tech)', category: 'หุ้นต่างประเทศ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรหรือ DR บนกระดาน SET', allocationPercent: 30 },
      { symbol: 'MODEL-TH-EQ', name: 'กลุ่มหุ้นไทยพื้นฐานดีและปันผล (SET50 / Thai Equity)', category: 'หุ้นไทย (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'แนวทาง Trinity Smart Wealth / กองทุนหุ้นไทย', allocationPercent: 25 },
      { symbol: 'MODEL-BOND', name: 'กลุ่มกองทุนตราสารหนี้ไทยคุณภาพดี (Fixed Income)', category: 'ตราสารหนี้ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 20 },
      { symbol: 'MODEL-GOLD', name: 'กลุ่มกองทุนทองคำแท่ง (Gold Safe Haven)', category: 'ทองคำ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 10 },
      { symbol: 'MODEL-CASH', name: 'กลุ่มกองทุนตลาดเงินเพื่อรอจังหวะปรับสมดุล (Cash / MMF)', category: 'สภาพคล่อง (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 10 },
      { symbol: 'MODEL-REIT', name: 'กลุ่มกองทุนโครงสร้างพื้นฐานและอสังหาริมทรัพย์ (REITs)', category: 'อสังหาริมทรัพย์ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'กระดาน SET หรือ กองทุนรวมอสังหาฯ', allocationPercent: 5 }
    ],
    whyFitTh: 'สูตรสมดุลที่เหมาะกับมือใหม่ส่วนใหญ่ ช่วยให้พอร์ตโตทันเงินเฟ้อโดยไม่เครียดจนเกินไป',
    dcaSuggestedMonthlyThb: 4000
  },
  {
    id: 'trinity_growth_alpha',
    nameTh: 'พอร์ตต้นแบบ 4: เน้นเติบโตระยะยาว (Global Growth)',
    nameEn: 'Model Portfolio 4: Global Growth',
    taglineTh: 'ต้นแบบพอร์ตเน้นการเติบโตสูงจากตลาดต่างประเทศและเทคโนโลยี รับการขึ้นลงแรงได้',
    targetRiskLevel: 4,
    expectedAnnualReturn: 11.8,
    maxDrawdownEst: -22.0,
    allocation: {
      cash: 5,
      bonds: 10,
      thai_dividend: 15,
      global_tech: 55,
      reits: 5,
      gold: 5,
      crypto: 5
    },
    recommendedProductsTh: [
      { symbol: 'MODEL-GL-GROWTH', name: 'กลุ่มกองทุนหุ้นเทคโนโลยีโลก & นวัตกรรม AI (Global Innovation)', category: 'หุ้นต่างประเทศ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 40 },
      { symbol: 'MODEL-GL-INDEX', name: 'กลุ่มกองทุนดัชนีหุ้นสหรัฐฯ (US Equity / Nasdaq / S&P500)', category: 'หุ้นต่างประเทศ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรหรือ DR บนกระดาน SET', allocationPercent: 15 },
      { symbol: 'MODEL-TH-EQ', name: 'กลุ่มหุ้นไทยเติบโตและปันผล (Thai Equity)', category: 'หุ้นไทย (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'แนวทาง Trinity Smart Wealth / กองทุนหุ้นไทย', allocationPercent: 15 },
      { symbol: 'MODEL-BOND', name: 'กลุ่มตราสารหนี้ระยะสั้นเพื่อลดแรงกระแทก (Short-Term Bond)', category: 'ตราสารหนี้ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 10 },
      { symbol: 'MODEL-CASH', name: 'กลุ่มเงินสด/ตลาดเงินสำรอง (Cash Reserve)', category: 'สภาพคล่อง (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 5 },
      { symbol: 'MODEL-REIT', name: 'กลุ่มกองทุนอสังหาริมทรัพย์และดาต้าเซ็นเตอร์ (Global/Thai REITs)', category: 'อสังหาริมทรัพย์ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'กระดาน SET หรือ กองทุนรวมอสังหาฯ', allocationPercent: 5 },
      { symbol: 'MODEL-GOLD', name: 'กลุ่มกองทุนทองคำสำรองยามวิกฤติ (Gold)', category: 'ทองคำ (ตัวอย่างหมวดสินทรัพย์)', fundHouse: 'เลือกจาก บลจ. พันธมิตรที่ ก.ล.ต. อนุมัติ', allocationPercent: 5 },
      { symbol: 'MODEL-ALT-DIGI', name: 'สินทรัพย์ทางเลือกความเสี่ยงสูงมาก (ศึกษากฎเกณฑ์ ก.ล.ต. ก่อนลงทุน)', category: 'สินทรัพย์ทางเลือก (ตัวอย่างประกอบแบบจำลอง)', fundHouse: 'แยกบัญชีเฉพาะผู้มีใบอนุญาตสินทรัพย์ดิจิทัล', allocationPercent: 5 }
    ],
    whyFitTh: 'สำหรับผู้ที่มีวินัยสูง มองข้ามการติดลบหนักระยะสั้นได้ และลงทุนต่อเนื่องระยะยาว 5–10 ปีขึ้นไป',
    dcaSuggestedMonthlyThb: 5000
  }
];

export const TRINITY_BROKER_BENEFITS = [
  {
    titleTh: 'แนวคิดการเปิดบัญชีออนไลน์ผ่าน NDID',
    descTh: 'ลดขั้นตอนเอกสารกระดาษ สามารถยืนยันตัวตนผ่านแอปธนาคารชั้นนำได้ (ตัวอย่าง Flow ในต้นแบบ)',
    iconName: 'Fingerprint'
  },
  {
    titleTh: 'วางแผนทยอยลงทุนสม่ำเสมอ (Smart DCA)',
    descTh: 'ตั้งเป้าหมายออมลงทุนรายเดือนตามสัดส่วนพอร์ตต้นแบบ ช่วยลดการใช้อารมณ์ตัดสินใจรายวัน',
    iconName: 'RefreshCw'
  },
  {
    titleTh: 'เชื่อมต่อบทวิเคราะห์และการปรับสมดุลพอร์ต',
    descTh: 'ติดตามข้อมูลตลาดและแจ้งเตือนเมื่อสัดส่วนพอร์ตเบี่ยงเบนจากแผนที่วางไว้',
    iconName: 'FileText'
  },
  {
    titleTh: 'รองรับการลงทุนหลายสินทรัพย์ตามเกณฑ์ ก.ล.ต.',
    descTh: 'หุ้นไทย, กองทุนรวมผ่าน Streaming Fund+, และตราสารหนี้ ภายใต้กรอบการประเมิน Suitability',
    iconName: 'Layers'
  }
];
