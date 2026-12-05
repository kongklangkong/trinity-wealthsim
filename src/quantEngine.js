/**
 * ============================================================================
 * TRINITY WEALTHSIM — QUANTITATIVE FINANCE ENGINE (quantEngine.js)
 * ============================================================================
 * Production-grade client-side Quantitative Finance Module designed for:
 *   1. Multi-Asset Parameter Modeling (Mean, Volatility, 7x7 Correlation Matrix)
 *   2. Cholesky Decomposition (L * L^T = R) for correlated stochastic shocks
 *   3. Monte Carlo Simulation (500 - 1,000 correlated 5-year price paths)
 *   4. Real-time Portfolio Volatility (sigma_p) & Maximum Drawdown (MDD)
 *
 * Designed for SEC-compliant WealthTech & transparent architectural auditing.
 * ============================================================================
 */

/**
 * Canonical order of the 7 asset classes matching matrix row/column indices.
 */
export const ASSET_ORDER = [
  'cash',
  'bonds',
  'thai_dividend',
  'global_tech',
  'reits',
  'gold',
  'crypto',
];

/**
 * ============================================================================
 * 1. HISTORICAL PARAMETER MATRIX (Annualized Mean Return, Volatility & Corr)
 * ============================================================================
 * Calibrated from historical multi-asset proxies (2014–2024):
 *   - cash          : Thai T-Bill / Money Market
 *   - bonds         : Thai Gov & IG Corporate Bond Index
 *   - thai_dividend : SETHD / SET50 Total Return
 *   - global_tech   : Nasdaq-100 / MSCI World IT & S&P 500 Blend
 *   - reits         : Thai/SG REITs & Infrastructure Index
 *   - gold          : LBMA Gold Spot (THB hedged proxy)
 *   - crypto        : BTC/ETH Institutional ETP Blend
 *
 * Notation:
 *   mu_i    = Expected annual arithmetic return (decimal, e.g. 0.105 = 10.5%)
 *   sigma_i = Annualized standard deviation / volatility (decimal)
 *   R       = 7x7 symmetric positive-definite correlation matrix (rho_ij)
 */
export const HISTORICAL_PARAMETER_MATRIX = {
  assets: {
    cash: { meanReturn: 0.018, volatility: 0.005, riskFreeProxy: true },
    bonds: { meanReturn: 0.032, volatility: 0.045, riskFreeProxy: false },
    thai_dividend: { meanReturn: 0.065, volatility: 0.155, riskFreeProxy: false },
    global_tech: { meanReturn: 0.105, volatility: 0.235, riskFreeProxy: false },
    reits: { meanReturn: 0.058, volatility: 0.130, riskFreeProxy: false },
    gold: { meanReturn: 0.052, volatility: 0.145, riskFreeProxy: false },
    crypto: { meanReturn: 0.140, volatility: 0.580, riskFreeProxy: false },
  },
  // Row/Col order: [cash, bonds, thai_dividend, global_tech, reits, gold, crypto]
  correlationMatrix: [
    // cash   bonds  th_div  g_tech  reits   gold    crypto
    [  1.00,  0.08, -0.04,  -0.05,   0.00,   0.02,  -0.02 ], // cash
    [  0.08,  1.00, -0.12,  -0.18,   0.15,   0.20,  -0.10 ], // bonds
    [ -0.04, -0.12,  1.00,   0.48,   0.55,  -0.05,   0.25 ], // thai_dividend
    [ -0.05, -0.18,  0.48,   1.00,   0.42,  -0.08,   0.52 ], // global_tech
    [  0.00,  0.15,  0.55,   0.42,   1.00,   0.05,   0.18 ], // reits
    [  0.02,  0.20, -0.05,  -0.08,   0.05,   1.00,   0.12 ], // gold
    [ -0.02, -0.10,  0.25,   0.52,   0.18,   0.12,   1.00 ], // crypto
  ],
};

/**
 * ============================================================================
 * 2. CHOLESKY DECOMPOSITION (L * L^T = R)
 * ============================================================================
 * Decomposes a symmetric positive-definite correlation (or covariance) matrix R
 * into a lower-triangular matrix L such that L * L^T = R.
 *
 * Mathematical Formula:
 *   Diagonal elements:
 *     L_{i,i} = sqrt( R_{i,i} - sum_{k=0}^{i-1} (L_{i,k})^2 )
 *   Off-diagonal elements (for i > j):
 *     L_{i,j} = (1 / L_{j,j}) * ( R_{i,j} - sum_{k=0}^{j-1} L_{i,k} * L_{j,k} )
 *
 * Used to transform independent standard normal random variables Z ~ N(0, I)
 * into correlated shocks: epsilon = L * Z, preserving E[epsilon * epsilon^T] = R.
 *
 * @param {number[][]} matrix - NxN symmetric positive-definite matrix
 * @returns {number[][]} Lower-triangular Cholesky factor L
 */
export function choleskyDecomposition(matrix) {
  const n = matrix.length;
  const L = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = 0;
      for (let k = 0; k < j; k++) {
        sum += L[i][k] * L[j][k];
      }

      if (i === j) {
        // Numerical stability floor (1e-9) prevents NaN under tiny float drift
        const diagVal = Math.max(1e-9, matrix[i][i] - sum);
        L[i][j] = Math.sqrt(diagVal);
      } else {
        L[i][j] = (matrix[i][j] - sum) / L[j][j];
      }
    }
  }
  return L;
}

/**
 * Deterministic-capable PRNG (Mulberry32) so simulations can be either
 * reproducible for audit/demo OR freshly seeded on user request.
 *
 * @param {number} seed
 * @returns {() => number} Uniform random generator in (0, 1)
 */
export function createSeededRng(seed = Date.now()) {
  let state = seed >>> 0;
  return function nextRandom() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Box-Muller Transform: Converts two uniform random variates U1, U2 in (0, 1)
 * into an independent standard normal random variable Z ~ N(0, 1).
 *
 * Formula: Z = sqrt(-2 * ln(U1)) * cos(2 * pi * U2)
 *
 * @param {() => number} rng
 * @returns {number} Standard normal draw Z ~ N(0, 1)
 */
function sampleStandardNormal(rng = Math.random) {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

/**
 * Computes correlated random shocks epsilon = L * Z across all 7 assets.
 *
 * @param {number[][]} choleskyL
 * @param {() => number} rng
 * @returns {number[]} Array of 7 correlated standard normal shocks
 */
function sampleCorrelatedShocks(choleskyL, rng) {
  const n = choleskyL.length;
  const z = Array.from({ length: n }, () => sampleStandardNormal(rng));
  const epsilon = Array(n).fill(0);

  for (let i = 0; i < n; i++) {
    let acc = 0;
    for (let j = 0; j <= i; j++) {
      acc += choleskyL[i][j] * z[j];
    }
    epsilon[i] = acc;
  }
  return epsilon;
}

/**
 * Normalizes a weights dictionary (0-100% or THB) into weight vector w summing to 1.0.
 *
 * @param {Record<string, number>} weightsOrHoldings
 * @returns {number[]} Normalized weights aligned with ASSET_ORDER
 */
export function normalizeWeightVector(weightsOrHoldings) {
  const raw = ASSET_ORDER.map((id) => {
    const num = Number(weightsOrHoldings?.[id]);
    return Number.isFinite(num) && num > 0 ? num : 0;
  });
  const total = raw.reduce((sum, v) => sum + v, 0);
  if (total <= 0) {
    // Fallback equal weight on cash if portfolio empty
    return ASSET_ORDER.map((id) => (id === 'cash' ? 1 : 0));
  }
  return raw.map((v) => v / total);
}

/**
 * ============================================================================
 * 3. PORTFOLIO VOLATILITY & EXPECTED RETURN (Markowitz Covariance Formula)
 * ============================================================================
 * Computes exact annualized portfolio volatility (standard deviation) using
 * the full 7x7 asset covariance matrix Sigma:
 *
 *   Sigma_{i,j} = sigma_i * sigma_j * rho_{i,j}
 *   sigma_p     = sqrt( w^T * Sigma * w )
 *               = sqrt( sum_i sum_j w_i * w_j * sigma_i * sigma_j * rho_{i,j} )
 *
 * Also calculates parametric Expected Annual Return:
 *   E[R_p]      = sum_i w_i * mu_i
 *
 * @param {Record<string, number>} weightsOrHoldings - % allocation or THB holdings
 * @returns {{
 *   expectedReturnPct: number,
 *   portfolioVolatilityPct: number,
 *   sharpeProxy: number,
 *   weightsVector: number[]
 * }}
 */
export function calculatePortfolioMetrics(weightsOrHoldings) {
  const w = normalizeWeightVector(weightsOrHoldings);
  const { assets, correlationMatrix } = HISTORICAL_PARAMETER_MATRIX;

  let expectedReturn = 0;
  let variance = 0;

  for (let i = 0; i < ASSET_ORDER.length; i++) {
    const assetI = assets[ASSET_ORDER[i]];
    expectedReturn += w[i] * assetI.meanReturn;

    for (let j = 0; j < ASSET_ORDER.length; j++) {
      const assetJ = assets[ASSET_ORDER[j]];
      const covIJ = assetI.volatility * assetJ.volatility * correlationMatrix[i][j];
      variance += w[i] * w[j] * covIJ;
    }
  }

  const volatility = Math.sqrt(Math.max(0, variance));
  const riskFreeRate = assets.cash.meanReturn;
  const sharpeProxy = volatility > 1e-6 ? (expectedReturn - riskFreeRate) / volatility : 0;

  return {
    expectedReturnPct: Number((expectedReturn * 100).toFixed(2)),
    portfolioVolatilityPct: Number((volatility * 100).toFixed(2)),
    sharpeProxy: Number(sharpeProxy.toFixed(2)),
    weightsVector: w,
  };
}

/**
 * ============================================================================
 * 4. MAXIMUM DRAWDOWN (MDD) CALCULATOR (Real-Time Trajectory)
 * ============================================================================
 * Computes peak-to-trough decline across a sequence of portfolio valuations:
 *
 *   RunningPeak_t = max_{0 <= s <= t} (Value_s)
 *   Drawdown_t    = (Value_t - RunningPeak_t) / RunningPeak_t   (<= 0)
 *   MDD           = min_t (Drawdown_t)                          (in %, e.g. -24.5)
 *
 * @param {number[]} valueSeries - Portfolio values from t=0..T (e.g. [100000, 118000, 89000])
 * @returns {{
 *   maxDrawdownPct: number,
 *   currentDrawdownPct: number,
 *   peakValue: number,
 *   troughValue: number
 * }}
 */
function toNonNegativeFinite(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export function calculateMaximumDrawdown(valueSeries) {
  if (!Array.isArray(valueSeries) || valueSeries.length === 0) {
    return {
      maxDrawdownPct: 0,
      currentDrawdownPct: 0,
      peakValue: 0,
      troughValue: 0,
    };
  }

  let runningPeak = toNonNegativeFinite(valueSeries[0]);
  let maxDrawdown = 0; // negative decimal, e.g. -0.225
  let peakAtMaxDd = runningPeak;
  let troughAtMaxDd = runningPeak;

  for (let t = 0; t < valueSeries.length; t++) {
    const val = toNonNegativeFinite(valueSeries[t]);
    if (val > runningPeak) {
      runningPeak = val;
    }
    const dd = runningPeak > 0 ? (val - runningPeak) / runningPeak : 0;
    if (dd < maxDrawdown) {
      maxDrawdown = dd;
      peakAtMaxDd = runningPeak;
      troughAtMaxDd = val;
    }
  }

  const latestVal = toNonNegativeFinite(valueSeries[valueSeries.length - 1]);
  const currentDd = runningPeak > 0 ? (latestVal - runningPeak) / runningPeak : 0;

  return {
    maxDrawdownPct: Number((maxDrawdown * 100).toFixed(2)),
    currentDrawdownPct: Number((currentDd * 100).toFixed(2)),
    peakValue: Math.round(peakAtMaxDd),
    troughValue: Math.round(troughAtMaxDd),
  };
}

/**
 * ============================================================================
 * 5. MONTE CARLO SIMULATION (500 - 1,000 Correlated Paths via Cholesky)
 * ============================================================================
 * Simulates N = 500..1,000 multi-asset portfolio trajectories over T = 5 years
 * using Geometric Brownian Motion (log-normal annual steps) with Cholesky
 * correlated innovations:
 *
 *   r_{i,t} = (mu_i - 0.5 * sigma_i^2) * dt + sigma_i * sqrt(dt) * epsilon_{i,t}
 *   R_{i,t} = exp(r_{i,t}) - 1
 *
 * Assumes annual rebalancing back to target weights w (standard WealthTech
 * strategic asset allocation assumption), and computes percentile bands
 * (P10, P25, P50 Median, P75, P90), Value-at-Risk (95% VaR), and expected MDD.
 *
 * @param {Record<string, number>} weightsOrHoldings
 * @param {number} initialCapital
 * @param {{ numPaths?: number, years?: number, seed?: number }} [options]
 */
export function runMonteCarloSimulation(
  weightsOrHoldings,
  initialCapital = 100000,
  options = {}
) {
  const safeCapital = toNonNegativeFinite(initialCapital);
  const rawPaths = options.numPaths ?? 1000;
  const numPaths = Math.min(
    2000,
    Math.max(500, Number.isFinite(Number(rawPaths)) ? Math.round(Number(rawPaths)) : 1000)
  );
  const rawYears = options.years ?? 5;
  const years = Math.max(
    1,
    Number.isFinite(Number(rawYears)) ? Math.round(Number(rawYears)) : 5
  );
  const seed = options.seed ?? 20261204;
  const rng = createSeededRng(seed);

  const w = normalizeWeightVector(weightsOrHoldings);
  const { assets, correlationMatrix } = HISTORICAL_PARAMETER_MATRIX;
  const L = choleskyDecomposition(correlationMatrix);

  // Store values at each year t = 0..years across all paths
  const valuesByYear = Array.from({ length: years + 1 }, () => []);
  const pathMddList = [];
  const samplePaths = [];

  for (let p = 0; p < numPaths; p++) {
    let portValue = safeCapital;
    const pathSeries = [portValue];
    valuesByYear[0].push(portValue);

    for (let t = 1; t <= years; t++) {
      const shocks = sampleCorrelatedShocks(L, rng);
      let portfolioReturn = 0;

      for (let i = 0; i < ASSET_ORDER.length; i++) {
        const { meanReturn, volatility } = assets[ASSET_ORDER[i]];
        // Log-normal GBM annual step (dt = 1)
        const logRet =
          meanReturn - 0.5 * volatility * volatility + volatility * shocks[i];
        const simpleRet = Math.max(-0.85, Math.exp(logRet) - 1);
        portfolioReturn += w[i] * simpleRet;
      }

      portValue = Math.max(0, portValue * (1 + portfolioReturn));
      pathSeries.push(portValue);
      valuesByYear[t].push(portValue);
    }

    const mddRes = calculateMaximumDrawdown(pathSeries);
    pathMddList.push(mddRes.maxDrawdownPct);

    // Keep first 12 sample paths for optional fan chart visualization
    if (p < 12) {
      samplePaths.push(pathSeries.map((v) => Math.round(v)));
    }
  }

  const getPercentile = (sortedArr, q) => {
    if (sortedArr.length === 0) return 0;
    const idx = Math.min(
      sortedArr.length - 1,
      Math.max(0, Math.floor(q * (sortedArr.length - 1)))
    );
    return Math.round(sortedArr[idx]);
  };

  const percentileTrajectory = valuesByYear.map((arr, year) => {
    const sorted = [...arr].sort((a, b) => a - b);
    return {
      year,
      p10: getPercentile(sorted, 0.1),
      p25: getPercentile(sorted, 0.25),
      p50: getPercentile(sorted, 0.5),
      p75: getPercentile(sorted, 0.75),
      p90: getPercentile(sorted, 0.9),
    };
  });

  const terminalSorted = [...valuesByYear[years]].sort((a, b) => a - b);
  const mddSorted = [...pathMddList].sort((a, b) => a - b); // more negative first

  const meanTerminal =
    terminalSorted.reduce((sum, v) => sum + v, 0) / terminalSorted.length;
  const probBeatCapital =
    terminalSorted.filter((v) => v >= safeCapital).length /
    terminalSorted.length;

  const metrics = calculatePortfolioMetrics(weightsOrHoldings);

  return {
    numPaths,
    years,
    initialCapital: safeCapital,
    portfolioVolatilityPct: metrics.portfolioVolatilityPct,
    expectedReturnPct: metrics.expectedReturnPct,
    sharpeProxy: metrics.sharpeProxy,
    medianTerminalValue: getPercentile(terminalSorted, 0.5),
    meanTerminalValue: Math.round(meanTerminal),
    p10TerminalValue: getPercentile(terminalSorted, 0.1),
    p90TerminalValue: getPercentile(terminalSorted, 0.9),
    var95TerminalValue: getPercentile(terminalSorted, 0.05),
    medianMaxDrawdownPct: Number(
      mddSorted[Math.floor(0.5 * (mddSorted.length - 1))].toFixed(2)
    ),
    worst95MaxDrawdownPct: Number(
      mddSorted[Math.floor(0.05 * (mddSorted.length - 1))].toFixed(2)
    ),
    probPositiveReturnPct: Number((probBeatCapital * 100).toFixed(1)),
    percentileTrajectory,
    samplePaths,
  };
}

/**
 * ============================================================================
 * 6. CORRELATED 5-YEAR MACRO SCENARIO GENERATOR (Stochastic + Regime Stress)
 * ============================================================================
 * Generates realistic 5-year annual returns across all 7 assets using Cholesky
 * correlated innovations combined with macro-economic regime shocks (Bull,
 * Black Swan Crash, V-Rebound, Inflation/Rate Hike Shock, AI Sustainable Growth).
 *
 * Ensures that even when randomized for fresh playthroughs, asset classes
 * preserve realistic cross-asset correlations (e.g., Gold & Bonds hedge crashes).
 *
 * @param {number} [seed]
 * @returns {Record<string, number>[]} Array of 5 annual return maps (in %)
 */
export function generateCorrelatedMacroScenario(seed = 20261204) {
  const rng = createSeededRng(seed);
  const { assets, correlationMatrix } = HISTORICAL_PARAMETER_MATRIX;
  const L = choleskyDecomposition(correlationMatrix);

  // Macro factor shock Z_macro per year (in standard deviations) blended with
  // Cholesky-correlated idiosyncratic shocks for authentic market cycles.
  const regimeShocks = [
    { name: 'bull', equityTilt: 1.05, bondTilt: -0.15, goldTilt: 0.10, cashTilt: 0.0 },
    { name: 'crash', equityTilt: -1.65, bondTilt: 0.75, goldTilt: 1.35, cashTilt: -0.1 },
    { name: 'rebound', equityTilt: 1.35, bondTilt: -0.55, goldTilt: -0.35, cashTilt: -0.2 },
    { name: 'inflation_shock', equityTilt: -0.45, bondTilt: -1.85, goldTilt: 0.55, cashTilt: 2.2 },
    { name: 'mature', equityTilt: 0.55, bondTilt: 0.35, goldTilt: -0.10, cashTilt: 0.3 },
  ];

  return regimeShocks.map((regime) => {
    const corrNoise = sampleCorrelatedShocks(L, rng);
    const yearReturns = {};

    ASSET_ORDER.forEach((id, idx) => {
      const { meanReturn, volatility } = assets[id];
      let macroTilt = 0;

      if (id === 'cash') macroTilt = regime.cashTilt;
      else if (id === 'bonds') macroTilt = regime.bondTilt;
      else if (id === 'gold') macroTilt = regime.goldTilt;
      else if (id === 'thai_dividend' && regime.name === 'inflation_shock') {
        // High-dividend value equities tend to cushion inflation shocks
        macroTilt = 0.45;
      } else {
        macroTilt = regime.equityTilt;
      }

      // Blend 70% macro regime structure + 30% Cholesky correlated noise
      const combinedZ = 0.7 * macroTilt + 0.3 * corrNoise[idx];
      let annualReturn = meanReturn + volatility * combinedZ;

      // Enforce macro regime directional realism so stories match numbers
      if (regime.name === 'bull') {
        if (id === 'global_tech' || id === 'thai_dividend') {
          annualReturn = Math.max(0.06, annualReturn);
        } else if (id === 'crypto') {
          annualReturn = Math.max(0.12, annualReturn);
        }
      } else if (regime.name === 'crash') {
        if (id === 'thai_dividend' || id === 'global_tech' || id === 'reits') {
          annualReturn = Math.min(-0.10, annualReturn);
        } else if (id === 'crypto') {
          annualReturn = Math.min(-0.25, annualReturn);
        } else if (id === 'gold' || id === 'bonds') {
          annualReturn = Math.max(0.02, annualReturn);
        }
      } else if (regime.name === 'rebound') {
        if (id === 'thai_dividend' || id === 'global_tech' || id === 'crypto') {
          annualReturn = Math.max(0.08, annualReturn);
        }
      } else if (regime.name === 'inflation_shock') {
        if (id === 'bonds') {
          annualReturn = Math.min(-0.025, annualReturn);
        } else if (id === 'cash') {
          annualReturn = Math.max(0.025, annualReturn);
        } else if (id === 'gold') {
          annualReturn = Math.max(0.03, annualReturn);
        }
      } else if (regime.name === 'mature') {
        if (id === 'global_tech' || id === 'thai_dividend' || id === 'reits') {
          annualReturn = Math.max(0.04, annualReturn);
        }
      }

      const clampedPct = Math.max(-65, Math.min(95, annualReturn * 100));
      yearReturns[id] = Number(clampedPct.toFixed(1));
    });

    return yearReturns;
  });
}
