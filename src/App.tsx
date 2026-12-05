import React, { useState, useMemo, useEffect } from 'react';
import { AssetId, RoundDecision, BehavioralProfile, UserBasicInfo } from './types/wealth';
import { PRESET_ALLOCATIONS, ASSETS_MASTER } from './data/simulationData';
import { TRINITY_MODEL_PORTFOLIOS } from './data/trinityPortfolios';
import { analyzeBehavioralDecisions } from './utils/behavioralAnalysis';
import { generateCorrelatedMacroScenario } from './quantEngine.js';
import {
  detectRiskMismatch,
  matchApprovedTrinityPortfolio,
  buildBehavioralTelemetry,
  submitPilotTelemetry
} from './behaviorEngine.js';
import { playSound } from './utils/audio';

import { Header } from './components/Header';
import { AllocationPhase } from './components/AllocationPhase';
import { SimulationPhase } from './components/SimulationPhase';
import { DiagnosticPhase } from './components/DiagnosticPhase';
import { TrinityBridgePhase } from './components/TrinityBridgePhase';
import { BrokerConnectModal } from './components/BrokerConnectModal';
import { PdpaConsentModal } from './components/PdpaConsentModal';
import { PilotTestingModal } from './components/PilotTestingModal';
import { ShieldAlert } from 'lucide-react';

const createSessionId = () => {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()
      : Math.random().toString(36).slice(2, 10).toUpperCase();
  return `WS-${Date.now().toString(36).toUpperCase()}-${rand}`;
};

export default function App() {
  const [phase, setPhase] = useState<'allocation' | 'simulation' | 'diagnostic' | 'trinity_bridge'>('allocation');

  // Adaptive Trust Interface: Cozy Light Retro (Phase 1-2) -> Trinity Institutional (Phase 3-4)
  const activeTheme: 'cozy-retro' | 'institutional' =
    phase === 'diagnostic' || phase === 'trinity_bridge' ? 'institutional' : 'cozy-retro';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, [activeTheme]);

  // PDPA Telemetry Consent & Private Admin Pilot Modal (hidden unless ?admin=1 or #pilot-admin)
  const [pdpaStatus, setPdpaStatus] = useState<'pending' | 'accepted' | 'declined'>('pending');
  const [sessionId, setSessionId] = useState<string>(() => createSessionId());
  const [telemetryWriteToken, setTelemetryWriteToken] = useState<string | undefined>(undefined);
  const [isJudgeDemoSession, setIsJudgeDemoSession] = useState<boolean>(false);
  const [telemetrySyncStatus, setTelemetrySyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error' | 'opt_out'>('idle');
  const [isPilotModalOpen, setIsPilotModalOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('admin') === '1' || window.location.hash === '#pilot-admin';
  });

  // User Basic Profile & Custom Initial Capital
  const [initialCapital, setInitialCapital] = useState<number>(100000);
  const [userInfo, setUserInfo] = useState<UserBasicInfo>({
    age: 28,
    occupation: 'พนักงานบริษัทเอกชน',
    investmentGoal: 'ปั้นพอร์ตโตชนะเงินเฟ้อระยะยาว'
  });

  // Initial allocation state + snapshot at simulation start
  const [allocation, setAllocation] = useState<Record<AssetId, number>>(PRESET_ALLOCATIONS[1].allocation);
  const [initialAllocationSnapshot, setInitialAllocationSnapshot] = useState<Record<AssetId, number>>(
    PRESET_ALLOCATIONS[1].allocation
  );

  // Correlated 5-year market scenario automatically seeded via Cholesky Decomposition
  const [scenarioSeed, setScenarioSeed] = useState<number>(() => Math.floor(Math.random() * 1000000000));
  const correlatedScenarioReturns = useMemo(
    () => generateCorrelatedMacroScenario(scenarioSeed) as Record<AssetId, number>[],
    [scenarioSeed]
  );

  // Simulation execution state
  const [currentRoundYear, setCurrentRoundYear] = useState<number>(1);
  const [currentHoldings, setCurrentHoldings] = useState<Record<AssetId, number>>(() => {
    const initHoldings: Record<AssetId, number> = {} as Record<AssetId, number>;
    (Object.keys(ASSETS_MASTER) as AssetId[]).forEach(k => {
      initHoldings[k] = Math.round((PRESET_ALLOCATIONS[1].allocation[k] / 100) * 100000);
    });
    return initHoldings;
  });
  const [decisionsHistory, setDecisionsHistory] = useState<RoundDecision[]>([]);

  const isSimulationComplete = decisionsHistory.length >= 5;

  // Computed behavioral profile & Risk Mismatch Detector
  const [behavioralProfile, setBehavioralProfile] = useState<BehavioralProfile>(() => {
    return analyzeBehavioralDecisions([], 100000);
  });

  const riskMismatch = useMemo(
    () => detectRiskMismatch(initialAllocationSnapshot, behavioralProfile),
    [initialAllocationSnapshot, behavioralProfile]
  );

  // Broker connection & Official SEC Suitability Test state
  const [isBrokerModalOpen, setIsBrokerModalOpen] = useState<boolean>(false);
  const [isBrokerConnected, setIsBrokerConnected] = useState<boolean>(false);
  const [secSuitabilityTier, setSecSuitabilityTier] = useState<number | null>(null);
  const [customSelectedPortId, setCustomSelectedPortId] = useState<string | null>(null);

  const syncRealSessionTelemetry = async (
    decisions: RoundDecision[],
    prof: BehavioralProfile,
    suitTier: number | null
  ) => {
    if (pdpaStatus !== 'accepted') {
      setTelemetrySyncStatus('opt_out');
      return;
    }
    setTelemetrySyncStatus('saving');
    const mm = detectRiskMismatch(initialAllocationSnapshot, prof);
    const match = matchApprovedTrinityPortfolio(TRINITY_MODEL_PORTFOLIOS, prof, suitTier);
    const telemetry = buildBehavioralTelemetry({
      sessionId,
      sessionType: 'REAL_USER',
      pdpaConsented: true,
      userInfo,
      initialCapital,
      initialAllocation: initialAllocationSnapshot,
      decisions,
      behavioralProfile: prof,
      riskMismatch: mm,
      matchedPortfolioId: match.portfolio.id,
      secSuitabilityTier: suitTier
    });
    const res = await submitPilotTelemetry(telemetry, undefined, telemetryWriteToken);
    if (res?.writeToken) {
      setTelemetryWriteToken(res.writeToken);
    }
    setTelemetrySyncStatus(res?.apiSaved || res?.sheetsSent ? 'saved' : 'error');
  };

  const totalAllocationPct = useMemo(
    () => Object.values(allocation).reduce((sum, v) => sum + (v || 0), 0),
    [allocation]
  );

  const handleProceedToSimulation = () => {
    const initHoldings: Record<AssetId, number> = {} as Record<AssetId, number>;
    (Object.keys(ASSETS_MASTER) as AssetId[]).forEach(k => {
      initHoldings[k] = Math.round(((allocation[k] || 0) / 100) * initialCapital);
    });
    setSessionId(createSessionId());
    setTelemetryWriteToken(undefined);
    setIsJudgeDemoSession(false);
    setTelemetrySyncStatus('idle');
    setScenarioSeed(Math.floor(Math.random() * 1000000000));
    setInitialAllocationSnapshot({ ...allocation });
    setCurrentHoldings(initHoldings);
    setCurrentRoundYear(1);
    setDecisionsHistory([]);
    setPhase('simulation');
  };

  const handleCommitRoundDecision = (decision: RoundDecision) => {
    if (decisionsHistory.length >= 5) return;
    const updatedHistory = [...decisionsHistory, decision];
    setDecisionsHistory(updatedHistory);
    setCurrentHoldings(decision.newAllocation);

    if (currentRoundYear < 5) {
      setCurrentRoundYear(prev => prev + 1);
    } else {
      const prof = analyzeBehavioralDecisions(updatedHistory, initialCapital, initialAllocationSnapshot);
      setBehavioralProfile(prof);
      setCustomSelectedPortId(null);
      setPhase('diagnostic');
      if (!isJudgeDemoSession) {
        syncRealSessionTelemetry(updatedHistory, prof, secSuitabilityTier);
      }
    }
  };

  // Judge 1-Click Realistic 5-Year Demo Playthrough (tagged JUDGE_DEMO so real stats stay clean)
  const handleLoadJudgeDemo = () => {
    const demoAlloc = { ...PRESET_ALLOCATIONS[2].allocation };
    setAllocation(demoAlloc);
    setInitialAllocationSnapshot(demoAlloc);
    setIsJudgeDemoSession(true);
    setTelemetrySyncStatus('idle');

    const assetKeys = Object.keys(ASSETS_MASTER) as AssetId[];
    let holdings: Record<AssetId, number> = {} as Record<AssetId, number>;
    assetKeys.forEach(k => {
      holdings[k] = Math.round(((demoAlloc[k] || 0) / 100) * initialCapital);
    });

    const demoDecisions: RoundDecision[] = [];
    for (let idx = 0; idx < 5; idx++) {
      const yr = idx + 1;
      const rets = correlatedScenarioReturns[idx];
      const beforeVal = assetKeys.reduce((s, k) => s + (holdings[k] || 0), 0);
      const afterMarketHoldings: Record<AssetId, number> = {} as Record<AssetId, number>;
      let afterVal = 0;
      assetKeys.forEach(k => {
        const v = Math.max(0, Math.round((holdings[k] || 0) * (1 + (rets[k] || 0) / 100)));
        afterMarketHoldings[k] = v;
        afterVal += v;
      });

      let newAlloc = { ...afterMarketHoldings };
      let action: RoundDecision['actionTaken'] = 'HOLD';
      let reasonCat: RoundDecision['reasonCategory'] = 'discipline';
      let reasonSel = 'hold_longterm_plan';
      let latencyMs = 7400;

      if (yr === 2) {
        action = 'PANIC_SELL';
        reasonCat = 'fear';
        reasonSel = 'fear_capital_loss';
        latencyMs = 2900;
        newAlloc = { cash: afterVal, bonds: 0, thai_dividend: 0, global_tech: 0, reits: 0, gold: 0, crypto: 0 };
      } else if (yr >= 3) {
        reasonCat = 'fear';
        reasonSel = 'wait_market_clarity';
        latencyMs = 9500;
      }

      demoDecisions.push({
        roundYear: yr,
        actionTaken: action,
        priorAllocation: holdings,
        newAllocation: newAlloc,
        portfolioValueBeforeRound: beforeVal,
        portfolioValueAfterMarket: afterVal,
        portfolioValueAfterAction: afterVal,
        reasonSelected: reasonSel,
        reasonCategory: reasonCat,
        decisionLatencyMs: latencyMs
      });
      holdings = newAlloc;
    }

    const prof = analyzeBehavioralDecisions(demoDecisions, initialCapital, demoAlloc);
    setDecisionsHistory(demoDecisions);
    setCurrentHoldings(holdings);
    setCurrentRoundYear(5);
    setBehavioralProfile(prof);
    setCustomSelectedPortId(null);
    setPhase('diagnostic');
  };

  const handleReset = () => {
    playSound('click');
    const initHoldings: Record<AssetId, number> = {} as Record<AssetId, number>;
    (Object.keys(ASSETS_MASTER) as AssetId[]).forEach(k => {
      initHoldings[k] = Math.round(((allocation[k] || 0) / 100) * initialCapital);
    });
    setSessionId(createSessionId());
    setTelemetryWriteToken(undefined);
    setIsJudgeDemoSession(false);
    setTelemetrySyncStatus('idle');
    setScenarioSeed(Math.floor(Math.random() * 1000000000));
    setInitialAllocationSnapshot({ ...allocation });
    setCurrentHoldings(initHoldings);
    setCurrentRoundYear(1);
    setDecisionsHistory([]);
    setBehavioralProfile(analyzeBehavioralDecisions([], initialCapital));
    setCustomSelectedPortId(null);
    setSecSuitabilityTier(null);
    setIsBrokerConnected(false);
    setPhase('allocation');
  };

  // Responsible AI Guardrail: Default recommendation always resolves to approved catalog
  const guardrailMatch = useMemo(
    () => matchApprovedTrinityPortfolio(TRINITY_MODEL_PORTFOLIOS, behavioralProfile, secSuitabilityTier),
    [behavioralProfile, secSuitabilityTier]
  );

  const recommendedPort =
    (customSelectedPortId && TRINITY_MODEL_PORTFOLIOS.find(p => p.id === customSelectedPortId)) ||
    guardrailMatch.portfolio;

  return (
    <div
      data-theme={activeTheme}
      className="theme-shell min-h-screen flex flex-col font-['Prompt','Plus_Jakarta_Sans',sans-serif]"
    >
      <Header
        currentPhase={phase}
        activeTheme={activeTheme}
        isSimulationComplete={isSimulationComplete}
        canStartSimulation={decisionsHistory.length > 0 || totalAllocationPct === 100}
        onNavigate={(target) => {
          if (target === 'simulation') {
            if (isSimulationComplete) return;
            if (decisionsHistory.length === 0) {
              if (totalAllocationPct !== 100) return;
              handleProceedToSimulation();
              return;
            }
            setPhase('simulation');
            return;
          }
          if ((target === 'diagnostic' || target === 'trinity_bridge') && !isSimulationComplete) {
            return;
          }
          setPhase(target);
        }}
        onLoadJudgeDemo={handleLoadJudgeDemo}
        onReset={handleReset}
        onOpenBrokerModal={() => {
          setCustomSelectedPortId(null);
          setIsBrokerModalOpen(true);
        }}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8">
        {phase === 'allocation' && (
          <AllocationPhase
            initialCapital={initialCapital}
            onCapitalChange={setInitialCapital}
            userInfo={userInfo}
            onUserInfoChange={setUserInfo}
            allocation={allocation}
            onAllocationChange={setAllocation}
            onProceedToSimulation={handleProceedToSimulation}
          />
        )}

        {phase === 'simulation' && (
          <SimulationPhase
            currentRoundYear={currentRoundYear}
            initialCapital={initialCapital}
            initialCashPct={initialAllocationSnapshot.cash || 0}
            currentHoldings={currentHoldings}
            decisionsHistory={decisionsHistory}
            correlatedScenarioReturns={correlatedScenarioReturns}
            onCommitRoundDecision={handleCommitRoundDecision}
          />
        )}

        {phase === 'diagnostic' && (
          <DiagnosticPhase
            profile={behavioralProfile}
            decisions={decisionsHistory}
            initialCapital={initialCapital}
            initialAllocation={initialAllocationSnapshot}
            correlatedScenarioReturns={correlatedScenarioReturns}
            riskMismatch={riskMismatch}
            pdpaConsented={pdpaStatus === 'accepted'}
            sessionId={sessionId}
            isJudgeDemo={isJudgeDemoSession}
            telemetrySyncStatus={telemetrySyncStatus}
            secSuitabilityTier={secSuitabilityTier}
            userInfo={userInfo}
            onProceedToTrinityBridge={() => setPhase('trinity_bridge')}
            onRestartSimulation={handleReset}
          />
        )}

        {phase === 'trinity_bridge' && (
          <TrinityBridgePhase
            profile={behavioralProfile}
            initialCapital={initialCapital}
            decisions={decisionsHistory}
            correlatedScenarioReturns={correlatedScenarioReturns}
            riskMismatch={riskMismatch}
            secSuitabilityTier={secSuitabilityTier}
            onOpenBrokerModal={(selPort) => {
              if (selPort) setCustomSelectedPortId(selPort.id);
              setIsBrokerModalOpen(true);
            }}
            isBrokerConnected={isBrokerConnected}
            onBrokerConnectSuccess={() => setIsBrokerConnected(true)}
          />
        )}
      </main>

      <BrokerConnectModal
        isOpen={isBrokerModalOpen}
        onClose={() => setIsBrokerModalOpen(false)}
        profile={behavioralProfile}
        recommendedPortfolio={recommendedPort}
        riskMismatch={riskMismatch}
        secSuitabilityTier={secSuitabilityTier}
        onSecSuitabilityComplete={(tier) => {
          if (tier !== secSuitabilityTier) {
            setSecSuitabilityTier(tier);
            if (isSimulationComplete && !isJudgeDemoSession && pdpaStatus === 'accepted') {
              syncRealSessionTelemetry(decisionsHistory, behavioralProfile, tier);
            }
          }
        }}
        onSuccess={() => setIsBrokerConnected(true)}
      />

      <PdpaConsentModal
        isOpen={pdpaStatus === 'pending' && !isPilotModalOpen}
        onAccept={() => setPdpaStatus('accepted')}
        onDecline={() => setPdpaStatus('declined')}
      />

      <PilotTestingModal
        isOpen={isPilotModalOpen}
        onClose={() => setIsPilotModalOpen(false)}
      />

      {/* SEC Mandatory Disclaimer Banner (No public Pilot Testing count/stats exposed) */}
      <footer className="sec-disclaimer-banner py-4 px-4 text-center text-xs">
        <div className="max-w-5xl mx-auto space-y-2">
          <div
            className="flex items-center justify-center gap-2 font-semibold text-[11px] sm:text-xs"
            style={{ color: 'var(--disclaimer-text)' }}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              ผลลัพธ์จากการจำลองอ้างอิงจากแบบจำลองทางสถิติเพื่อการศึกษา มิใช่การรับประกันผลตอบแทนในอนาคต
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] theme-text-muted">
            <span>Hackathon: บมจ.หลักทรัพย์ ทรีนีตี้ (Trinity Securities)</span>
            <span aria-hidden="true">·</span>
            <span>From Data to Real-World Impact</span>
            <span aria-hidden="true">·</span>
            <span>Wealth for Everyone</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
