export type AssetId = 
  | 'cash'
  | 'bonds'
  | 'thai_dividend'
  | 'global_tech'
  | 'reits'
  | 'gold'
  | 'crypto';

export interface AssetConfig {
  id: AssetId;
  nameTh: string;
  nameEn: string;
  ticker: string;
  category: string;
  riskLevel: number; // 1-8
  expectedReturnAvg: number; // % p.a.
  volatility: 'ต่ำมาก' | 'ต่ำ' | 'ปานกลาง' | 'สูง' | 'สูงมาก';
  color: string;
  iconName: string;
  descriptionTh: string;
  suitabilityTh: string;
}

export interface SimulationRound {
  year: number;
  titleTh: string;
  titleEn: string;
  narrativeTh: string;
  headlineTh: string;
  marketCondition: 'bull' | 'crash' | 'rebound' | 'inflation_shock' | 'mature';
  marketToneTh: string;
  assetReturns: Record<AssetId, number>; // percentage, e.g. -28.5 or +35.0
  keyInsightsTh: string[];
}

export type ActionType = 'HOLD' | 'REBALANCE' | 'BUY_DIP' | 'TRIM_PROFIT' | 'PANIC_SELL';

export interface RoundDecision {
  roundYear: number;
  actionTaken: ActionType;
  priorAllocation: Record<AssetId, number>; // in THB
  newAllocation: Record<AssetId, number>; // in THB
  portfolioValueBeforeRound: number;
  portfolioValueAfterMarket: number;
  portfolioValueAfterAction: number;
  reasonSelected?: string;
  reasonCategory?: 'fear' | 'greed' | 'discipline' | 'timing' | 'cash_need' | 'apathy';
  decisionLatencyMs?: number;
  portfolioVolatilityPct?: number;
  runningMaxDrawdownPct?: number;
  notes?: string;
}

export interface BehavioralProfile {
  archetypeId: string;
  archetypeTitleTh: string;
  archetypeTitleEn: string;
  summaryTh: string;
  riskToleranceScore: number; // 1 to 5 (1 = Conservative, 5 = Aggressive Opportunist)
  lossAversionIndex: number; // 0 - 100
  dispositionBiasIndex: number; // 0 - 100
  panicReactionScore: number; // 0 - 100 (high = panicked during crash)
  disciplineScore: number; // 0 - 100
  avgDecisionLatencySec?: number;
  marketTimingEffort: 'สูง' | 'ปานกลาง' | 'ต่ำ (เน้นตามแผน)';
  detectedBiasesTh: {
    name: string;
    description: string;
    impact: 'negative' | 'neutral' | 'positive';
  }[];
  trinityCoachAdviceTh: string[];
}

export interface RiskMismatchResult {
  statedRiskLevel: number;
  statedVolatilityPct: number;
  statedRiskyWeightPct: number;
  revealedRiskLevel: number;
  gap: number;
  hasMismatch: boolean;
  severity: 'NONE' | 'MODERATE' | 'CRITICAL';
  direction: 'OVERCONFIDENT' | 'UNDERESTIMATED' | 'ALIGNED';
  alertTitleTh: string;
  alertMessageTh: string;
}

export interface MonteCarloSummary {
  numPaths: number;
  years: number;
  initialCapital: number;
  portfolioVolatilityPct: number;
  expectedReturnPct: number;
  sharpeProxy: number;
  medianTerminalValue: number;
  meanTerminalValue: number;
  p10TerminalValue: number;
  p90TerminalValue: number;
  var95TerminalValue: number;
  medianMaxDrawdownPct: number;
  worst95MaxDrawdownPct: number;
  probPositiveReturnPct: number;
  percentileTrajectory: {
    year: number;
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
  }[];
  samplePaths: number[][];
}

export interface TrinityModelPortfolio {
  id: string;
  nameTh: string;
  nameEn: string;
  taglineTh: string;
  targetRiskLevel: number; // 1-5
  expectedAnnualReturn: number; // %
  maxDrawdownEst: number; // %
  allocation: Record<AssetId, number>; // percentage summing to 100
  recommendedProductsTh: {
    symbol: string;
    name: string;
    category: string;
    fundHouse: string;
    allocationPercent: number;
  }[];
  whyFitTh: string;
  dcaSuggestedMonthlyThb: number;
}

export interface UserBasicInfo {
  age: number;
  occupation: string;
  investmentGoal: string;
}
