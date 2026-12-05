import React from 'react';
import { AssetId } from '../types/wealth';
import { ASSETS_MASTER } from '../data/simulationData';

/**
 * Largest-Remainder (Hamilton) rounding so integer % weights always sum to exact 100.
 * Falls back to 100% cash when all input weights are <= 0.
 */
export function normalizeWeightsLargestRemainder(
  rawWeights: Partial<Record<AssetId, number>>,
  assetKeys: AssetId[] = Object.keys(ASSETS_MASTER) as AssetId[]
): Record<AssetId, number> {
  const result = {} as Record<AssetId, number>;
  const safeVals = assetKeys.map(k => Math.max(0, Number(rawWeights?.[k]) || 0));
  const total = safeVals.reduce((s, v) => s + v, 0);

  if (total <= 0) {
    assetKeys.forEach(k => {
      result[k] = k === 'cash' ? 100 : 0;
    });
    return result;
  }

  const exacts = safeVals.map(v => (v / total) * 100);
  const floored = exacts.map(v => Math.floor(v));
  let remainder = 100 - floored.reduce((s, v) => s + v, 0);

  const rankedIndices = assetKeys
    .map((_, idx) => ({
      idx,
      frac: exacts[idx] - floored[idx],
      raw: safeVals[idx]
    }))
    .sort((a, b) => b.frac - a.frac || b.raw - a.raw || a.idx - b.idx);

  for (let i = 0; i < rankedIndices.length && remainder > 0; i++) {
    floored[rankedIndices[i].idx] += 1;
    remainder -= 1;
  }

  assetKeys.forEach((k, idx) => {
    result[k] = floored[idx];
  });
  return result;
}

/**
 * Largest-Remainder rounding for THB holdings so rounded asset THB values sum to totalThb.
 */
export function normalizeThbLargestRemainder(
  weightsPct: Partial<Record<AssetId, number>>,
  totalThb: number,
  assetKeys: AssetId[] = Object.keys(ASSETS_MASTER) as AssetId[]
): Record<AssetId, number> {
  const result = {} as Record<AssetId, number>;
  const safeTotalThb = Math.max(0, Math.round(totalThb || 0));
  if (safeTotalThb === 0) {
    assetKeys.forEach(k => {
      result[k] = 0;
    });
    return result;
  }

  const pctSum = assetKeys.reduce((s, k) => s + Math.max(0, Number(weightsPct?.[k]) || 0), 0);
  if (pctSum <= 0) {
    assetKeys.forEach(k => {
      result[k] = k === 'cash' ? safeTotalThb : 0;
    });
    return result;
  }

  const exacts = assetKeys.map(k => (Math.max(0, Number(weightsPct?.[k]) || 0) / pctSum) * safeTotalThb);
  const floored = exacts.map(v => Math.floor(v));
  let remainder = safeTotalThb - floored.reduce((s, v) => s + v, 0);

  const rankedIndices = assetKeys
    .map((_, idx) => ({ idx, frac: exacts[idx] - floored[idx] }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx);

  for (let i = 0; i < rankedIndices.length && remainder > 0; i++) {
    floored[rankedIndices[i].idx] += 1;
    remainder -= 1;
  }

  assetKeys.forEach((k, idx) => {
    result[k] = floored[idx];
  });
  return result;
}

interface PortfolioDonutChartProps {
  weights: Record<AssetId, number>; // percentages
  totalValueThb: number;
  title?: string;
  subtitle?: string;
  size?: number;
  compareWeights?: Record<AssetId, number>; // optional prior weights to show changes
}

export const PortfolioDonutChart: React.FC<PortfolioDonutChartProps> = ({
  weights,
  totalValueThb,
  title = 'สัดส่วนพอร์ตการลงทุน',
  subtitle,
  size = 190,
  compareWeights
}) => {
  const assetKeys = Object.keys(ASSETS_MASTER) as AssetId[];
  const totalPct = Object.values(weights).reduce((a, b) => a + b, 0);

  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Build segments
  let accumulatedPct = 0;
  const segments = assetKeys
    .map(key => {
      const rawPct = weights[key] || 0;
      // Normalize for drawing if totalPct != 100
      const normalizedPct = totalPct > 0 ? (rawPct / totalPct) * 100 : 0;
      const strokeDasharray = `${(normalizedPct / 100) * circumference} ${circumference}`;
      const strokeDashoffset = -((accumulatedPct / 100) * circumference);
      accumulatedPct += normalizedPct;

      return {
        key,
        asset: ASSETS_MASTER[key],
        rawPct,
        normalizedPct,
        strokeDasharray,
        strokeDashoffset,
        priorPct: compareWeights ? compareWeights[key] : undefined
      };
    })
    .filter(seg => seg.rawPct > 0 || (seg.priorPct !== undefined && seg.priorPct > 0));

  return (
    <div className="theme-card-soft rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-5">
      {/* SVG Circular Donut Chart */}
      <div className="relative shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90 transform">
          {/* Background track ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="var(--track-ring)"
            strokeWidth={strokeWidth}
          />

          {/* Asset Slices */}
          {segments.map(seg => {
            if (seg.rawPct <= 0) return null;
            return (
              <circle
                key={seg.key}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={seg.asset.color}
                strokeWidth={strokeWidth}
                strokeDasharray={seg.strokeDasharray}
                strokeDashoffset={seg.strokeDashoffset}
                className="transition-all duration-300 ease-out"
              >
                <title>{`${seg.asset.nameTh}: ${seg.rawPct}%`}</title>
              </circle>
            );
          })}
        </svg>

        {/* Center Label Inside Donut */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
          <span className="text-[10px] theme-text-muted font-medium">
            {totalPct === 100 ? 'มูลค่าพอร์ตรวม' : `สัดส่วนรวม ${totalPct}%`}
          </span>
          <span className={`text-sm sm:text-base font-mono font-extrabold tabular-nums ${
            totalPct === 100 ? 'theme-text-primary' : 'text-amber-700'
          }`}>
            ฿{totalValueThb.toLocaleString()}
          </span>
          <span className={`text-[10px] font-mono font-bold mt-0.5 px-1.5 py-0.5 rounded ${
            totalPct === 100
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
              : totalPct > 100
                ? 'bg-red-100 text-red-800 border border-red-300'
                : 'bg-amber-100 text-amber-800 border border-amber-300'
          }`}>
            {totalPct}% / 100%
          </span>
        </div>
      </div>

      {/* Legend & Asset Breakdown List */}
      <div className="flex-1 w-full space-y-2.5">
        <div>
          <h4 className="text-xs sm:text-sm font-bold theme-text-primary">{title}</h4>
          {subtitle && <p className="text-[11px] theme-text-muted">{subtitle}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          {assetKeys.map(key => {
            const asset = ASSETS_MASTER[key];
            const pct = weights[key] || 0;
            const oldPct = compareWeights ? compareWeights[key] : undefined;
            const diff = oldPct !== undefined ? pct - oldPct : 0;

            return (
              <div
                key={key}
                className={`flex items-center justify-between text-xs py-1 px-2 rounded-lg border ${
                  pct > 0
                    ? 'bg-white border-slate-200 text-slate-800 shadow-xs'
                    : 'bg-white/40 border-slate-200/60 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: asset.color }}
                  />
                  <span className="truncate text-[11px] font-medium">{asset.category}</span>
                </div>

                <div className="flex items-center gap-1.5 font-mono shrink-0">
                  {oldPct !== undefined && diff !== 0 && (
                    <span className={`text-[10px] font-bold ${diff > 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                      ({diff > 0 ? `+${diff}%` : `${diff}%`})
                    </span>
                  )}
                  <span className="font-bold text-xs tabular-nums">{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
