import type {
  ActRecord,
  CheckpointSnapshot,
  ScoreBreakdown,
  ShadowRank,
  UserSettings,
} from './types';

const SNAPSHOT_KEY = 'kurogane_checkpoint_v1';
const RECORDS_KEY = 'kurogane_records_v1';
const SETTINGS_KEY = 'kurogane_settings_v1';

const RANK_ORDER: Record<ShadowRank, number> = {
  C: 1,
  B: 2,
  A: 3,
  S: 4,
};

export function createInitialSnapshot(actId = 'act1'): CheckpointSnapshot {
  return {
    actId,
    lastLanternId: null,
    litLanternIds: [],
    upgradeSteps: { hp: 0, atk: 0, def: 0, sp: 0, agi: 0 },
    embers: 0,
    totalEmbersCollected: 0,
    collectedPickups: [],
    killedEnemyIds: [],
    unlockedCharms: [],
    equippedCharms: [],
    shardsCollected: 0,
    elapsedSec: 0,
    deaths: 0,
    deflectCount: 0,
    enemiesDefeated: 0,
    combatScore: 0,
    savedAt: Date.now(),
  };
}

export function loadCheckpoint(): CheckpointSnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CheckpointSnapshot;
    if (!parsed || typeof parsed.actId !== 'string' || !parsed.upgradeSteps) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveCheckpoint(snapshot: CheckpointSnapshot): void {
  try {
    localStorage.setItem(
      SNAPSHOT_KEY,
      JSON.stringify({ ...snapshot, savedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearCheckpoint(): void {
  try {
    localStorage.removeItem(SNAPSHOT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadActRecords(): Record<string, ActRecord> {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, ActRecord>;
  } catch {
    return {};
  }
}

export function recordActCompletion(
  actId: string,
  breakdown: ScoreBreakdown
): Record<string, ActRecord> {
  const all = loadActRecords();
  const prev = all[actId];

  const bestRank =
    prev && RANK_ORDER[prev.bestRank] > RANK_ORDER[breakdown.rank]
      ? prev.bestRank
      : breakdown.rank;

  all[actId] = {
    bestScore: prev ? Math.max(prev.bestScore, breakdown.totalScore) : breakdown.totalScore,
    bestRank,
    fastestSec: prev
      ? Math.min(prev.fastestSec, breakdown.elapsedSec)
      : breakdown.elapsedSec,
    fewestDeaths: prev
      ? Math.min(prev.fewestDeaths, breakdown.deaths)
      : breakdown.deaths,
    completions: (prev?.completions ?? 0) + 1,
  };

  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage errors
  }

  return all;
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return {
        muted: false,
        screenShake: true,
        showTouchControls: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      muted: Boolean(parsed.muted),
      screenShake: parsed.screenShake !== false,
      showTouchControls: Boolean(parsed.showTouchControls),
    };
  } catch {
    return {
      muted: false,
      screenShake: true,
      showTouchControls: false,
    };
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}
