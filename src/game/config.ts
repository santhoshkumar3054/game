import type {
  ActRoadmapItem,
  CharmDef,
  ComputedStats,
  CutsceneSlide,
  ScoreBreakdown,
  ShadowRank,
  UpgradeSteps,
} from './types';

export const TILE_SIZE = 64;

export const PLAYER_CONFIG = {
  hitboxW: 0.68,
  hitboxH: 1.56,
  base: {
    hp: 100,
    atk: 20,
    def: 5,
    sp: 100,
    agi: 10,
  },
  maxSteps: 10,
  atkSteps: [20, 23, 27, 30, 34, 37, 41, 44, 48, 51, 55],
  movement: {
    runSpeedBase: 6.0,
    runSpeedPerAgi: 0.2,
    groundAccelTime: 0.08,
    groundDecelTime: 0.06,
    airControl: 0.85,
    jumpHeightBase: 3.0,
    jumpHeightPerAgi: 0.05,
    jumpApexTime: 0.38,
    doubleJumpHeight: 2.8,
    jumpCutMultiplier: 0.45,
    maxFallSpeed: 14.0,
    coyoteTime: 0.1,
    jumpBuffer: 0.12,
    wallSlideSpeed: 2.0,
    wallClingTime: 0.6,
    wallJumpHoriz: 7.0,
    wallJumpVert: 3.2,
    wallJumpLock: 0.15,
  },
  abilities: {
    slash: {
      hits: [20, 20, 35] as const,
      spGain: [4, 4, 6] as const,
      range: 1.75,
      height: 1.3,
      comboWindow: 0.45,
      activeTime: 0.11,
      recovery: [0.16, 0.16, 0.25] as const,
    },
    dash: {
      distance: 6.0,
      duration: 0.18,
      cooldownBase: 1.4,
      cooldownPerAgi: -0.04,
      damageMult: 2.0,
    },
    shuriken: {
      damage: 12,
      speed: 14.0,
      range: 10.5,
      cooldown: 0.4,
      maxActive: 3,
    },
    deflect: {
      window: 0.2,
      cooldown: 0.5,
      whiffRecovery: 0.35,
      spGain: 20,
    },
  },
  combat: {
    hurtIframes: 0.8,
    reviveSpFraction: 0.5,
    enemyDefPercentPerPoint: 0.02,
    enemyDefCap: 0.6,
    poisonDps: 5,
    poisonDuration: 3.0,
    hitstopHit: 0.05,
    hitstopDeflect: 0.08,
    hitstopBossPhase: 0.12,
    deathFreeze: 0.15,
    deathDissolve: 0.25,
    deathReform: 0.3,
  },
};

export const ENEMY_CONFIG = {
  scout: {
    name: 'Iron Legion Scout',
    hp: 40,
    atk: 20,
    def: 0,
    speed: 4.8,
    aggro: 9.0,
    leash: 13.5,
    width: 0.72,
    height: 1.45,
    telegraph: 0.38,
    active: 0.15,
    recover: 0.55,
    reach: 1.45,
    knockback: 1.5,
    embers: 5,
    score: 120,
  },
  mist_archer: {
    name: 'Mist Archer',
    hp: 30,
    atk: 25,
    def: 0,
    speed: 0,
    aggro: 12.5,
    leash: 16.0,
    width: 0.72,
    height: 1.45,
    telegraph: 0.6,
    interval: 2.2,
    arrowSpeed: 9.0,
    range: 13.0,
    embers: 8,
    score: 180,
  },
  shieldbearer: {
    name: 'Ironclad Shieldbearer',
    hp: 120,
    atk: 35,
    def: 15,
    speed: 2.4,
    aggro: 8.5,
    leash: 12.5,
    width: 0.92,
    height: 1.65,
    telegraph: 0.7,
    active: 0.2,
    recover: 0.7,
    reach: 1.55,
    turnInterval: 1.5,
    turnDelay: 0.4,
    stunOnDeflect: 1.5,
    embers: 20,
    score: 320,
  },
};

export const TAKETSU_CONFIG = {
  name: 'Taketsu',
  title: 'Vanguard Lieutenant',
  hp: 400,
  def: 8,
  width: 1.05,
  height: 1.9,
  speed: 3.8,
  phase2Threshold: 0.5,
  finisherThreshold: 0.05,
  finisherDuration: 2.8,
  embers: 100,
  score: 1000,
  defeatLine:
    "The Lord said you'd come. He said you'd never reach the Spire.",
  attacks: {
    spear_thrust: {
      telegraph: 0.6,
      active: 0.2,
      recover: 0.55,
      damage: 35,
      reach: 2.7,
      color: 'yellow' as const,
      stunOnDeflect: 1.5,
    },
    shield_bash: {
      telegraph: 0.8,
      active: 0.42,
      recover: 0.65,
      damage: 40,
      chargeSpeed: 10.5,
      color: 'yellow' as const,
      stunOnDeflect: 1.5,
    },
    triple_thrust: {
      telegraph: 0.52,
      hitGap: 0.24,
      recover: 0.75,
      damage: 35,
      reach: 2.7,
      color: 'yellow' as const,
      stunOnDeflect: 1.3,
    },
    leaping_slam: {
      telegraph: 0.9,
      active: 0.35,
      recover: 0.75,
      damage: 45,
      radius: 2.8,
      color: 'red' as const,
    },
  },
};

export const CHARMS_CATALOG: Record<string, CharmDef> = {
  vampire_fang: {
    id: 'vampire_fang',
    name: 'Vampire Fang',
    description: 'Restores +10 HP whenever you defeat an enemy.',
    location: 'Act 1 · Burial Mounds Secret Chest',
  },
  wind_feather: {
    id: 'wind_feather',
    name: 'Wind Feather',
    description: 'Grants an additional mid-air jump (3rd jump).',
    location: 'Act 2 · Sunken Forge Secret Cave',
  },
};

export const CUTSCENE_C0: CutsceneSlide[] = [
  {
    id: 'c0-1',
    scene: 'village',
    caption: 'Quiet years in the high bamboo peaks with Sora.',
    subline: 'Two blades buried beneath the hearthstone.',
  },
  {
    id: 'c0-2',
    scene: 'attack',
    caption: 'Lord Kageyama came with iron and fire.',
    subline: 'He took Sora, calling her blood the key to the Shadow Gate.',
  },
  {
    id: 'c0-3',
    scene: 'fallen',
    caption: 'Struck down in the burning embers of home.',
    subline: 'Death waited in the ash—until the buried steel answered.',
  },
  {
    id: 'c0-4',
    scene: 'awakening',
    caption: '"Rise. I will not let you end here."',
    subline: 'Follow the Iron Legion through the Bamboo Graveyard.',
  },
];

export const ACTS_ROADMAP: ActRoadmapItem[] = [
  {
    actNumber: 1,
    id: 'act1',
    name: 'Bamboo Graveyard',
    boss: 'Vanguard Lieutenant Taketsu',
    status: 'playable',
    palette: ['#0a1214', '#1e3b3a', '#eaf2f1', '#d6312d'],
    mapImage: '/assets/aistudio/Gemini_Generated_Image_4v7nxf4v7nxf4v7n_8a567cde.png',
    summary:
      'Escape the burning mountain home across bamboo thickets, spiked chasms, collapsing bridges, and burial mounds.',
    mechanics: 'Twin Blade Slash · Wraith Dash · Shuriken · Steel Deflect · Wall-Cling',
  },
  {
    actNumber: 2,
    id: 'act2',
    name: 'Sunken Forge',
    boss: 'Forge Warden Gorai',
    status: 'upcoming',
    palette: ['#161616', '#f08a24', '#6b7280', '#d6312d'],
    mapImage: '/assets/aistudio/Gemini_Generated_Image_4v7nxf4v7nxf4v7n_1__9cf03623.png',
    summary:
      'Descend into iron caverns where the Legion forges obsidian chains around molten falls and crushing pistons.',
    mechanics: 'Unlocks Ash Veil · Conveyors · Pistons · Lava Geysers · 2 Shards',
  },
  {
    actNumber: 3,
    id: 'act3',
    name: 'Ashen Monastery',
    boss: 'Corrupted Abbot Renkai',
    status: 'upcoming',
    palette: ['#1b2a3c', '#2b3f57', '#f1f5f9', '#d6312d'],
    mapImage: '/assets/aistudio/Gemini_Generated_Image_4v7nxf4v7nxf4v7n_2__2d5b37ca.png',
    summary:
      'Climb the wind-swept snow cliffs and bell tower of the fallen seal-keepers toward the monastery summit.',
    mechanics: 'Unlocks Eclipse Sever & Phantom Tempest · Wind Gales · Ice · Saw Blades',
  },
  {
    actNumber: 4,
    id: 'act4',
    name: 'Obsidian Spire',
    boss: 'Lord Kageyama',
    status: 'upcoming',
    palette: ['#0d0a14', '#4b2a7b', '#b3182a', '#e2e8f0'],
    mapImage: null,
    summary:
      'Ascend the violet-veined fortress to the rooftop altar where Sora is bound—and learn the truth of the blade.',
    mechanics: 'Abyssal Beams · Elite Gauntlet · 3-Phase Final Boss · Ending Twist',
  },
];

export function totalUpgradeSteps(steps: UpgradeSteps): number {
  return steps.hp + steps.atk + steps.def + steps.sp + steps.agi;
}

export function getUpgradeCost(steps: UpgradeSteps): number {
  return 30 + 12 * totalUpgradeSteps(steps);
}

export function computePlayerStats(
  steps: UpgradeSteps,
  shardsCollected: number
): ComputedStats {
  const shardBonus = shardsCollected * 5 + (shardsCollected >= 4 ? 5 : 0);
  const maxHp = PLAYER_CONFIG.base.hp + steps.hp * 15 + shardBonus;
  const atk =
    PLAYER_CONFIG.atkSteps[
      Math.min(steps.atk, PLAYER_CONFIG.atkSteps.length - 1)
    ];
  const def = PLAYER_CONFIG.base.def + steps.def * 2;
  const maxSp = PLAYER_CONFIG.base.sp + steps.sp * 10;
  const agi = Number((PLAYER_CONFIG.base.agi + steps.agi * 0.8).toFixed(1));
  const runSpeed =
    PLAYER_CONFIG.movement.runSpeedBase +
    PLAYER_CONFIG.movement.runSpeedPerAgi * agi;
  const jumpHeight =
    PLAYER_CONFIG.movement.jumpHeightBase +
    PLAYER_CONFIG.movement.jumpHeightPerAgi * agi;
  const dashCooldown = Math.max(
    0.55,
    PLAYER_CONFIG.abilities.dash.cooldownBase +
      PLAYER_CONFIG.abilities.dash.cooldownPerAgi * agi
  );

  return {
    maxHp,
    atk,
    def,
    maxSp,
    agi,
    runSpeed,
    jumpHeight,
    dashCooldown,
  };
}

export function calcDamageToEnemy(
  baseDamage: number,
  playerAtk: number,
  enemyDef: number,
  armorPiercing = false
): number {
  const raw = baseDamage * (playerAtk / 20);
  if (armorPiercing) return Math.max(1, Math.round(raw));
  const mitigation = Math.min(
    PLAYER_CONFIG.combat.enemyDefCap,
    enemyDef * PLAYER_CONFIG.combat.enemyDefPercentPerPoint
  );
  return Math.max(1, Math.round(raw * (1 - mitigation)));
}

export function calcDamageToPlayer(enemyAtk: number, playerDef: number): number {
  return Math.max(1, Math.round(enemyAtk - playerDef));
}

export function calculateActScore(params: {
  enemiesScore: number;
  deflectCount: number;
  totalEmbersCollected: number;
  shardsFound: number;
  chestFound: boolean;
  elapsedSec: number;
  deaths: number;
  enemiesDefeated: number;
  previousBestScore: number;
}): ScoreBreakdown {
  const deflectsScore = params.deflectCount * 150;
  const bossScore = TAKETSU_CONFIG.score;
  const embersScore = params.totalEmbersCollected * 2;
  const secretsScore = params.shardsFound * 500 + (params.chestFound ? 500 : 0);

  // Speed bonus: max 1500 for <= 5 min (300s), scales linearly to 0 at 10 min (600s)
  let speedBonus = 0;
  if (params.elapsedSec <= 300) {
    speedBonus = 1500;
  } else if (params.elapsedSec < 600) {
    speedBonus = Math.round(1500 * (1 - (params.elapsedSec - 300) / 300));
  }

  // Survival bonus: 1500 for 0 deaths, -150 per death (floor 0)
  const survivalBonus = Math.max(0, 1500 - params.deaths * 150);

  const totalScore =
    params.enemiesScore +
    deflectsScore +
    bossScore +
    embersScore +
    secretsScore +
    speedBonus +
    survivalBonus;

  let rank: ShadowRank = 'C';
  if (totalScore >= 4500 && params.deaths <= 2) {
    rank = 'S';
  } else if (totalScore >= 3400) {
    rank = 'A';
  } else if (totalScore >= 2300) {
    rank = 'B';
  }

  return {
    enemiesScore: params.enemiesScore,
    deflectsScore,
    bossScore,
    embersScore,
    secretsScore,
    speedBonus,
    survivalBonus,
    totalScore,
    rank,
    elapsedSec: params.elapsedSec,
    deaths: params.deaths,
    deflectCount: params.deflectCount,
    enemiesDefeated: params.enemiesDefeated,
    totalEmbersCollected: params.totalEmbersCollected,
    shardsFound: params.shardsFound,
    chestFound: params.chestFound,
    isNewBest: totalScore > params.previousBestScore,
  };
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
