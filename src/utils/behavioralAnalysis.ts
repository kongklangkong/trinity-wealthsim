import type { AssetId, BehavioralProfile, RoundDecision } from '../types/wealth';
import { analyzeBehavioralDecisionsDeterministic } from '../behaviorEngine.js';

export function analyzeBehavioralDecisions(
  decisions: RoundDecision[],
  initialCapital: number,
  initialAllocationPct?: Record<AssetId, number>
): BehavioralProfile {
  return analyzeBehavioralDecisionsDeterministic(
    decisions,
    initialCapital,
    initialAllocationPct
  ) as BehavioralProfile;
}

export function calculatePortfolioTrajectory(
  decisions: RoundDecision[],
  initialCapital: number,
  scenarioReturns?: Record<AssetId, number>[]
) {
  const safeInitialCapital =
    Number.isFinite(Number(initialCapital)) && Number(initialCapital) > 0
      ? Number(initialCapital)
      : 0;

  const points = [
    {
      year: 0,
      label: 'เริ่มต้น',
      value: Math.round(safeInitialCapital),
      benchmarkValue: Math.round(safeInitialCapital),
    },
  ];

  let currentVal = safeInitialCapital;
  let benchmarkVal = safeInitialCapital;

  // Disciplined 60:40 Benchmark (40% Bonds, 30% Thai Dividend, 30% Global Tech)
  // Computed dynamically against the exact same market scenario the player played
  const compute6040Return = (idx: number): number => {
    const r = scenarioReturns?.[idx];
    if (r) {
      return 0.4 * (r.bonds ?? 0) + 0.3 * (r.thai_dividend ?? 0) + 0.3 * (r.global_tech ?? 0);
    }
    const fallbackReturns = [15.2, -14.6, 21.0, 3.2, 11.5];
    return fallbackReturns[idx] ?? 8.0;
  };

  if (decisions.length === 0) {
    for (let idx = 0; idx < 5; idx++) {
      const benchRet = compute6040Return(idx);
      benchmarkVal = benchmarkVal * (1 + benchRet / 100);
      points.push({
        year: idx + 1,
        label: `สิ้นปีที่ ${idx + 1}`,
        value: Math.round(safeInitialCapital),
        benchmarkValue: Math.round(benchmarkVal),
      });
    }
    return points;
  }

  decisions.forEach((d, idx) => {
    const scenarioIdx =
      Number.isInteger(d.roundYear) && d.roundYear >= 1 ? d.roundYear - 1 : idx;
    const benchRet = compute6040Return(scenarioIdx);
    const rawAfter = Number(d.portfolioValueAfterAction);
    currentVal = Number.isFinite(rawAfter) && rawAfter >= 0 ? rawAfter : currentVal;
    benchmarkVal = benchmarkVal * (1 + benchRet / 100);
    points.push({
      year: d.roundYear,
      label: `สิ้นปีที่ ${d.roundYear}`,
      value: Math.round(currentVal),
      benchmarkValue: Math.round(benchmarkVal),
    });
  });

  return points;
}
