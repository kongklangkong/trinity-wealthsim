/**
 * ============================================================================
 * TRINITY WEALTHSIM — SECURE PILOT TESTING TELEMETRY SERVER (server.js)
 * ============================================================================
 * Express API for collecting anonymized behavioral telemetry from mobile and
 * desktop Pilot Testers into a private central JSON + CSV store.
 *
 * Security Model:
 *   - POST /api/pilot-telemetry : Write-only ingestion for consenting testers
 *     (pdpaConsented === true), validated & rate-limited, protected by a
 *     per-session writeToken for updates (zero data leakage).
 *   - GET  /api/pilot-telemetry & /api/pilot-telemetry/export.csv :
 *     Strictly protected by PILOT_ADMIN_KEY (timing-safe SHA-256 comparison),
 *     brute-force lockout, and restricted admin CORS. Fail-closed if unconfigured.
 * ============================================================================
 */

import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const CSV_HEADERS = [
  'session_id',
  'timestamp_iso',
  'session_type',
  'pdpa_consented',
  'age',
  'occupation',
  'investment_goal',
  'initial_capital_thb',
  'final_value_thb',
  'total_return_pct',
  'stated_risk_level',
  'portfolio_volatility_pct',
  'revealed_risk_level',
  'risk_mismatch_severity',
  'max_drawdown_pct',
  'loss_aversion_score',
  'disposition_effect_score',
  'panic_score',
  'discipline_score',
  'avg_decision_latency_sec',
  'sec_suitability_tier',
  'matched_portfolio_id',
  'rounds_completed',
];

const VALID_MISMATCH_SEVERITIES = new Set(['NONE', 'MODERATE', 'CRITICAL']);
const VALID_PORTFOLIO_IDS = new Set([
  'trinity_shield',
  'trinity_income',
  'trinity_dca_balanced',
  'trinity_growth_alpha',
]);
const SESSION_ID_REGEX = /^[A-Za-z0-9_-]{1,40}$/;

export class CorruptedTelemetryStoreError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CorruptedTelemetryStoreError';
  }
}

function sha256Buffer(text) {
  return crypto.createHash('sha256').update(String(text)).digest();
}

function sha256Hex(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex');
}

function safeTimingEqualHex(candidateToken, expectedHex) {
  if (!candidateToken || !expectedHex || typeof expectedHex !== 'string') return false;
  if (!/^[0-9a-f]{64}$/i.test(expectedHex)) return false;
  const a = sha256Buffer(candidateToken);
  const b = Buffer.from(expectedHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function escapeCsv(val) {
  let str = String(val ?? '');
  const isPureNumber =
    (typeof val === 'number' && Number.isFinite(val)) ||
    /^-?\d+(\.\d+)?$/.test(str);
  if (!isPureNumber && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[,"\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvString(sessions) {
  const rows = sessions.map((t) =>
    [
      t.sessionId,
      t.timestampIso,
      t.sessionType || 'REAL_USER',
      t.pdpaConsented,
      t.age,
      t.occupation,
      t.investmentGoal,
      t.initialCapital,
      t.finalValue,
      t.totalReturnPct,
      t.statedRiskLevel,
      t.statedVolatilityPct,
      t.revealedRiskLevel,
      t.riskMismatchSeverity,
      t.maxDrawdownPct,
      t.lossAversionScore,
      t.dispositionEffectScore,
      t.panicScore,
      t.disciplineScore,
      t.avgDecisionLatencySec,
      t.secSuitabilityTier,
      t.matchedApprovedPortfolioId,
      t.roundsCompleted,
    ]
      .map(escapeCsv)
      .join(',')
  );

  return '\uFEFF' + CSV_HEADERS.join(',') + '\n' + rows.join('\n') + (rows.length ? '\n' : '');
}

export function computeSummary(sessions) {
  const realSessions = sessions.filter((s) => (s.sessionType || 'REAL_USER') === 'REAL_USER');
  const count = realSessions.length;
  if (count === 0) {
    return {
      totalTesters: 0,
      riskMismatchCount: 0,
      riskMismatchRatePct: 0,
      criticalMismatchCount: 0,
      avgLossAversion: 0,
      avgDisposition: 0,
      avgPanic: 0,
      avgDiscipline: 0,
      avgMaxDrawdownPct: 0,
      avgDecisionLatencySec: 0,
    };
  }

  const avg = (fn) =>
    Number((realSessions.reduce((acc, s) => acc + Number(fn(s) || 0), 0) / count).toFixed(1));

  const riskMismatchCount = realSessions.filter(
    (s) => s.riskMismatchSeverity && s.riskMismatchSeverity !== 'NONE'
  ).length;
  const criticalMismatchCount = realSessions.filter(
    (s) => s.riskMismatchSeverity === 'CRITICAL'
  ).length;

  return {
    totalTesters: count,
    riskMismatchCount,
    riskMismatchRatePct: Number(((riskMismatchCount / count) * 100).toFixed(1)),
    criticalMismatchCount,
    avgLossAversion: avg((s) => s.lossAversionScore),
    avgDisposition: avg((s) => s.dispositionEffectScore),
    avgPanic: avg((s) => s.panicScore),
    avgDiscipline: avg((s) => s.disciplineScore),
    avgMaxDrawdownPct: avg((s) => s.maxDrawdownPct),
    avgDecisionLatencySec: avg((s) => s.avgDecisionLatencySec),
  };
}

function toFiniteNumber(val, fallback, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function toFiniteInt(val, fallback, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function sanitizeTelemetryPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, status: 400, error: 'Invalid telemetry payload' };
  }

  const rawSessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
  if (!SESSION_ID_REGEX.test(rawSessionId)) {
    return { ok: false, status: 400, error: 'Invalid or missing sessionId' };
  }

  if (payload.pdpaConsented !== true) {
    return { ok: false, status: 403, error: 'PDPA consent required for central storage' };
  }

  let timestampIso = new Date().toISOString();
  if (typeof payload.timestampIso === 'string') {
    const parsedTime = Date.parse(payload.timestampIso);
    if (!Number.isNaN(parsedTime)) {
      timestampIso = new Date(parsedTime).toISOString();
    }
  }

  let age = null;
  if (payload.age !== null && payload.age !== undefined && payload.age !== '') {
    const numAge = Number(payload.age);
    if (Number.isFinite(numAge) && numAge >= 13 && numAge <= 120) {
      age = Math.round(numAge);
    }
  }

  const occupation =
    typeof payload.occupation === 'string' && payload.occupation.trim()
      ? payload.occupation.trim().slice(0, 80)
      : 'Anonymous';

  const investmentGoal =
    typeof payload.investmentGoal === 'string'
      ? payload.investmentGoal.trim().slice(0, 120)
      : '';

  const rawMismatch =
    typeof payload.riskMismatchSeverity === 'string' ? payload.riskMismatchSeverity.trim() : '';
  const riskMismatchSeverity = VALID_MISMATCH_SEVERITIES.has(rawMismatch) ? rawMismatch : 'NONE';

  const rawPortId =
    typeof payload.matchedApprovedPortfolioId === 'string'
      ? payload.matchedApprovedPortfolioId.trim()
      : '';
  const matchedApprovedPortfolioId = VALID_PORTFOLIO_IDS.has(rawPortId) ? rawPortId : '';

  let secSuitabilityTier = 'NOT_TAKEN';
  if (typeof payload.secSuitabilityTier === 'number' || typeof payload.secSuitabilityTier === 'string') {
    const tierNum = Number(payload.secSuitabilityTier);
    if (
      payload.secSuitabilityTier !== '' &&
      Number.isFinite(tierNum) &&
      tierNum >= 1 &&
      tierNum <= 5
    ) {
      secSuitabilityTier = Math.round(tierNum);
    }
  }

  return {
    ok: true,
    sanitized: {
      sessionId: rawSessionId,
      timestampIso,
      sessionType: payload.sessionType === 'JUDGE_DEMO' ? 'JUDGE_DEMO' : 'REAL_USER',
      pdpaConsented: true,
      age,
      occupation,
      investmentGoal,
      initialCapital: toFiniteNumber(payload.initialCapital, 0, 0, 1e12),
      finalValue: toFiniteNumber(payload.finalValue, 0, 0, 1e13),
      totalReturnPct: Number(toFiniteNumber(payload.totalReturnPct, 0, -100, 100000).toFixed(2)),
      statedRiskLevel: toFiniteInt(payload.statedRiskLevel, 3, 1, 5),
      statedVolatilityPct: Number(toFiniteNumber(payload.statedVolatilityPct, 0, 0, 200).toFixed(2)),
      revealedRiskLevel: toFiniteInt(payload.revealedRiskLevel, 3, 1, 5),
      riskMismatchSeverity,
      maxDrawdownPct: Number(toFiniteNumber(payload.maxDrawdownPct, 0, -100, 0).toFixed(2)),
      lossAversionScore: toFiniteInt(payload.lossAversionScore, 0, 0, 100),
      dispositionEffectScore: toFiniteInt(payload.dispositionEffectScore, 0, 0, 100),
      panicScore: toFiniteInt(payload.panicScore, 0, 0, 100),
      disciplineScore: toFiniteInt(payload.disciplineScore, 0, 0, 100),
      avgDecisionLatencySec: Number(
        toFiniteNumber(payload.avgDecisionLatencySec, 0, 0, 3600).toFixed(2)
      ),
      secSuitabilityTier,
      matchedApprovedPortfolioId,
      roundsCompleted: toFiniteInt(payload.roundsCompleted, 0, 0, 10),
    },
  };
}

function createWindowLimiter({ windowMs, maxAttempts, maxEntries = 5000 }) {
  const store = new Map();

  const prune = (now) => {
    for (const [k, entry] of store.entries()) {
      if (now >= entry.resetAt) {
        store.delete(k);
      }
    }
    while (store.size >= maxEntries) {
      const oldestKey = store.keys().next().value;
      if (oldestKey === undefined) break;
      store.delete(oldestKey);
    }
  };

  return {
    consume(key) {
      const now = Date.now();
      const existing = store.get(key);
      if (!existing || now >= existing.resetAt) {
        if (store.size >= maxEntries) prune(now);
        const entry = { count: 1, resetAt: now + windowMs };
        store.set(key, entry);
        return { allowed: true, remaining: Math.max(0, maxAttempts - 1) };
      }
      if (existing.count >= maxAttempts) {
        return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
      }
      existing.count += 1;
      return { allowed: true, remaining: Math.max(0, maxAttempts - existing.count) };
    },
    isBlocked(key) {
      const now = Date.now();
      const existing = store.get(key);
      if (!existing || now >= existing.resetAt) return false;
      return existing.count >= maxAttempts;
    },
    recordFailure(key) {
      return this.consume(key);
    },
    reset(key) {
      store.delete(key);
    },
  };
}

function getClientIp(req) {
  return String(req.ip || req.socket?.remoteAddress || 'unknown');
}

function atomicWriteFileSync(targetPath, content) {
  const dir = path.dirname(targetPath);
  const tmpPath = path.join(
    dir,
    `.${path.basename(targetPath)}.${process.pid}.${crypto.randomUUID()}.tmp`
  );
  try {
    fs.writeFileSync(tmpPath, content, 'utf8');
    fs.renameSync(tmpPath, targetPath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore cleanup error
    }
    throw err;
  }
}

export function createPilotApp(options = {}) {
  const adminKey =
    options.adminKey !== undefined
      ? String(options.adminKey).trim()
      : String(process.env.PILOT_ADMIN_KEY || '').trim();
  const dataDir = options.dataDir || process.env.PILOT_DATA_DIR || path.join(__dirname, 'data');
  const jsonPath = path.join(dataDir, 'pilot-telemetry.json');
  const csvPath = path.join(dataDir, 'pilot-telemetry.csv');
  const serveDist =
    options.serveDist ??
    (process.argv.includes('--serve-dist') || process.env.NODE_ENV === 'production');
  const adminAllowedOrigin = String(
    options.adminAllowedOrigin ?? process.env.ADMIN_ALLOWED_ORIGIN ?? ''
  ).trim();
  const webhookUrl = options.webhookUrl ?? process.env.GOOGLE_SHEETS_WEBHOOK_URL ?? '';
  const maxSessions = options.maxSessions ?? 10000;

  const postLimiter = createWindowLimiter({
    windowMs: options.postRateWindowMs ?? 60_000,
    maxAttempts: options.postRateLimitMax ?? 30,
  });
  const adminFailLimiter = createWindowLimiter({
    windowMs: options.adminFailWindowMs ?? 15 * 60_000,
    maxAttempts: options.adminFailLimitMax ?? 10,
  });

  function ensureDataFiles() {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(jsonPath)) {
      atomicWriteFileSync(jsonPath, '[]');
    }
  }

  function readSessions() {
    ensureDataFiles();
    const raw = fs.readFileSync(jsonPath, 'utf8');
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      throw new CorruptedTelemetryStoreError(
        `Corrupted telemetry store JSON: ${err instanceof Error ? err.message : 'parse error'}`
      );
    }
    if (!Array.isArray(parsed)) {
      throw new CorruptedTelemetryStoreError('Corrupted telemetry store JSON: root must be an array');
    }
    return parsed;
  }

  function writeSessions(sessions) {
    ensureDataFiles();
    atomicWriteFileSync(jsonPath, JSON.stringify(sessions, null, 2));
    atomicWriteFileSync(csvPath, buildCsvString(sessions));
  }

  function applyPublicCors(res) {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type,x-session-token');
  }

  function applyAdminCors(req, res) {
    const reqOrigin = String(req.headers.origin || '');
    if (adminAllowedOrigin && reqOrigin === adminAllowedOrigin) {
      res.header('Access-Control-Allow-Origin', adminAllowedOrigin);
      res.header('Vary', 'Origin');
      res.header('Access-Control-Allow-Methods', 'GET,OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization,x-admin-key');
    }
  }

  function requireAdmin(req, res, next) {
    applyAdminCors(req, res);
    if (!adminKey) {
      return res.status(503).json({
        ok: false,
        error: 'Admin access disabled: PILOT_ADMIN_KEY is not configured in .env',
      });
    }

    const clientIp = getClientIp(req);
    if (adminFailLimiter.isBlocked(clientIp)) {
      return res.status(429).json({
        ok: false,
        error: 'Too many failed admin authentication attempts. Please try again later.',
      });
    }

    const authHeader = String(req.headers.authorization || '');
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const headerKey = String(req.headers['x-admin-key'] || '').trim();
    const candidate = bearerToken || headerKey;

    if (!candidate) {
      adminFailLimiter.recordFailure(clientIp);
      return res.status(401).json({ ok: false, error: 'Unauthorized: Missing admin key' });
    }

    const valid = crypto.timingSafeEqual(sha256Buffer(candidate), sha256Buffer(adminKey));
    if (!valid) {
      adminFailLimiter.recordFailure(clientIp);
      return res.status(401).json({ ok: false, error: 'Unauthorized: Invalid admin key' });
    }

    adminFailLimiter.reset(clientIp);
    return next();
  }

  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.options('/api/health', (_req, res) => {
    applyPublicCors(res);
    return res.sendStatus(204);
  });

  app.options('/api/pilot-telemetry', (req, res) => {
    const reqMethod = String(req.headers['access-control-request-method'] || '').toUpperCase();
    const reqHeaders = String(req.headers['access-control-request-headers'] || '').toLowerCase();
    const isAdminPreflight =
      reqMethod === 'GET' ||
      reqHeaders.includes('x-admin-key') ||
      reqHeaders.includes('authorization');
    if (isAdminPreflight) {
      applyAdminCors(req, res);
    } else {
      applyPublicCors(res);
    }
    return res.sendStatus(204);
  });

  app.options('/api/pilot-telemetry/export.csv', (req, res) => {
    applyAdminCors(req, res);
    return res.sendStatus(204);
  });

  // Public health check (does NOT expose tester counts or collected data)
  app.get('/api/health', (_req, res) => {
    applyPublicCors(res);
    res.json({ ok: true, service: 'trinity-pilot-telemetry' });
  });

  // Write-only public telemetry ingestion for consenting testers
  app.post('/api/pilot-telemetry', async (req, res) => {
    applyPublicCors(res);
    const clientIp = getClientIp(req);
    const rateCheck = postLimiter.consume(clientIp);
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
      return res.status(429).json({
        ok: false,
        error: 'Too many telemetry submissions, please try again later.',
      });
    }

    const validation = sanitizeTelemetryPayload(req.body);
    if (!validation.ok) {
      return res.status(validation.status).json({ ok: false, error: validation.error });
    }
    const { sanitized } = validation;

    let sessions;
    try {
      sessions = readSessions();
    } catch (err) {
      console.error('[Trinity Pilot API] Failed to read telemetry store:', err);
      return res.status(500).json({
        ok: false,
        error: 'Telemetry store integrity error; refusing destructive write',
      });
    }

    const existingIdx = sessions.findIndex((s) => s.sessionId === sanitized.sessionId);
    let responseWriteToken;
    let statusCode;

    if (existingIdx >= 0) {
      const existingSession = sessions[existingIdx];
      const candidateToken = String(
        req.headers['x-session-token'] || req.body?.writeToken || ''
      ).trim();

      if (!safeTimingEqualHex(candidateToken, existingSession.writeTokenHash)) {
        return res.status(403).json({
          ok: false,
          error: 'Forbidden: Valid session writeToken required to update existing session',
        });
      }

      sessions[existingIdx] = {
        ...sanitized,
        writeTokenHash: existingSession.writeTokenHash,
      };
      responseWriteToken = candidateToken;
      statusCode = 200;
    } else {
      if (sessions.length >= maxSessions) {
        return res.status(507).json({
          ok: false,
          error: 'Telemetry storage capacity limit reached',
        });
      }
      responseWriteToken = crypto.randomUUID();
      sessions.push({
        ...sanitized,
        writeTokenHash: sha256Hex(responseWriteToken),
      });
      statusCode = 201;
    }

    writeSessions(sessions);

    // Server-side forward to private Google Sheets Webhook (URL stays hidden in .env)
    if (webhookUrl && webhookUrl.startsWith('https://')) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sanitized),
          signal: AbortSignal.timeout(5000),
        });
      } catch {
        // Non-fatal: local JSON/CSV already persisted
      }
    }

    return res.status(statusCode).json({
      ok: true,
      sessionId: sanitized.sessionId,
      writeToken: responseWriteToken,
    });
  });

  // Admin-only read endpoint (requires PILOT_ADMIN_KEY)
  app.get('/api/pilot-telemetry', requireAdmin, (_req, res) => {
    let sessions;
    try {
      sessions = readSessions();
    } catch (err) {
      console.error('[Trinity Pilot API] Failed to read telemetry store:', err);
      return res.status(500).json({ ok: false, error: 'Telemetry store integrity error' });
    }

    const sanitizedList = sessions
      .slice(-200)
      .reverse()
      .map(({ writeTokenHash: _omit, ...rest }) => rest);

    return res.json({
      ok: true,
      summary: computeSummary(sessions),
      sessions: sanitizedList,
    });
  });

  // Admin-only CSV download endpoint (requires PILOT_ADMIN_KEY)
  app.get('/api/pilot-telemetry/export.csv', requireAdmin, (_req, res) => {
    let sessions;
    try {
      sessions = readSessions();
    } catch (err) {
      console.error('[Trinity Pilot API] Failed to read telemetry store:', err);
      return res.status(500).json({ ok: false, error: 'Telemetry store integrity error' });
    }
    const csv = buildCsvString(sessions);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="trinity-wealthsim-pilot-all.csv"');
    return res.send(csv);
  });

  // Return 404 JSON for any unknown /api/* route instead of falling through to SPA HTML
  app.all('/api/*', (_req, res) => {
    return res.status(404).json({ ok: false, error: 'API endpoint not found' });
  });

  if (serveDist) {
    const distDir = path.join(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  return { app, ensureDataFiles, readSessions, writeSessions, adminKey };
}

const isEntrypoint =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === __filename;

if (isEntrypoint) {
  const port = Number(process.env.API_PORT || process.env.PORT || 3001);
  const { app, ensureDataFiles, adminKey } = createPilotApp();
  app.listen(port, '0.0.0.0', () => {
    ensureDataFiles();
    console.log(
      `[Trinity Pilot API] Listening on http://0.0.0.0:${port} (Admin Auth: ${
        adminKey ? 'ENABLED' : 'DISABLED - set PILOT_ADMIN_KEY'
      })`
    );
  });
}
