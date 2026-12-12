export type AppScreen =
  | 'TITLE'
  | 'CUTSCENE'
  | 'PLAYING'
  | 'SANCTUARY'
  | 'PAUSED'
  | 'MAP'
  | 'SUMMARY';

export type StatKey = 'hp' | 'atk' | 'def' | 'sp' | 'agi';

export type CharmId = 'vampire_fang' | 'wind_feather';

export type ShadowRank = 'S' | 'A' | 'B' | 'C';

export interface UpgradeSteps {
  hp: number;
  atk: number;
  def: number;
  sp: number;
  agi: number;
}

export interface ComputedStats {
  maxHp: number;
  atk: number;
  def: number;
  maxSp: number;
  agi: number;
  runSpeed: number; // tiles/s
  jumpHeight: number; // tiles
  dashCooldown: number; // s
}

export interface CharmDef {
  id: CharmId;
  name: string;
  description: string;
  location: string;
}

export interface PlatformDef {
  id: string;
  x: number; // tiles
  y: number; // tiles
  w: number; // tiles
  h: number; // tiles
  kind: 'solid' | 'oneway' | 'wallcling' | 'bamboo';
}

export interface SpikeDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PendulumDef {
  id: string;
  kind: 'mace' | 'axe';
  pivotX: number; // tiles
  pivotY: number; // tiles
  length: number; // tiles
  maxAngle: number; // radians
  period: number; // seconds
  phaseOffset: number; // radians
  damage: number;
  knockback: number; // tiles
}

export interface BridgePlankDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LanternDef {
  id: string;
  x: number;
  y: number;
  label: string;
  whisper: string;
  zone: string;
}

export interface EnemySpawnDef {
  id: string;
  type: 'scout' | 'mist_archer' | 'shieldbearer';
  x: number;
  y: number;
  facing: 1 | -1;
  patrolMinX?: number;
  patrolMaxX?: number;
  afterLanternIndex: number; // 0 = before L1, 1 = after L1, 2 = after L2, 3 = after L3
}

export interface PickupDef {
  id: string;
  kind: 'urn' | 'shard' | 'chest';
  x: number;
  y: number;
  embers?: number;
  charmId?: CharmId;
  label?: string;
}

export interface HintZoneDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  text: string;
}

export interface BossArenaDef {
  triggerX: number;
  leftX: number;
  rightX: number;
  topY: number;
  floorY: number;
  spawnX: number;
  spawnY: number;
  exitX: number;
}

export interface LevelDefinition {
  id: string;
  actNumber: number;
  name: string;
  subtitle: string;
  mapImage: string;
  width: number; // tiles
  height: number; // tiles
  killY: number; // tiles
  spawnX: number;
  spawnY: number;
  parTimeSec: number;
  platforms: PlatformDef[];
  spikes: SpikeDef[];
  pendulums: PendulumDef[];
  bridges: BridgePlankDef[];
  lanterns: LanternDef[];
  enemies: EnemySpawnDef[];
  pickups: PickupDef[];
  hints: HintZoneDef[];
  bossArena: BossArenaDef;
}

export interface CheckpointSnapshot {
  actId: string;
  lastLanternId: string | null;
  litLanternIds: string[];
  upgradeSteps: UpgradeSteps;
  embers: number;
  totalEmbersCollected: number;
  collectedPickups: string[];
  killedEnemyIds: string[];
  unlockedCharms: CharmId[];
  equippedCharms: CharmId[];
  shardsCollected: number;
  elapsedSec: number;
  deaths: number;
  deflectCount: number;
  enemiesDefeated: number;
  combatScore: number;
  savedAt: number;
}

export interface ScoreBreakdown {
  enemiesScore: number;
  deflectsScore: number;
  bossScore: number;
  embersScore: number;
  secretsScore: number;
  speedBonus: number;
  survivalBonus: number;
  totalScore: number;
  rank: ShadowRank;
  elapsedSec: number;
  deaths: number;
  deflectCount: number;
  enemiesDefeated: number;
  totalEmbersCollected: number;
  shardsFound: number;
  chestFound: boolean;
  isNewBest: boolean;
}

export interface ActRecord {
  bestScore: number;
  bestRank: ShadowRank;
  fastestSec: number;
  fewestDeaths: number;
  completions: number;
}

export interface UserSettings {
  muted: boolean;
  screenShake: boolean;
  showTouchControls: boolean;
}

export interface BossHudState {
  active: boolean;
  name: string;
  title: string;
  hp: number;
  maxHp: number;
  phase: 1 | 2;
  finisherReady: boolean;
  defeated: boolean;
  defeatLine: string | null;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  poisonTimer: number;
  embers: number;
  shards: number;
  totalShardsInAct: number;
  score: number;
  deaths: number;
  deflectCount: number;
  elapsedSec: number;
  comboCount: number;
  playerX: number;
  levelWidth: number;
  currentZone: string;
  cooldowns: {
    dash: number;
    dashMax: number;
    shuriken: number;
    shurikenMax: number;
    deflect: number;
    deflectMax: number;
  };
  nearLantern: LanternDef | null;
  activeWhisper: { speaker: string; text: string; timer: number } | null;
  activeHint: { title: string; text: string } | null;
  boss: BossHudState;
  equippedCharms: CharmId[];
  respawning: boolean;
}

export interface CutsceneSlide {
  id: string;
  scene: 'village' | 'attack' | 'fallen' | 'awakening';
  caption: string;
  subline: string;
}

export interface ActRoadmapItem {
  actNumber: number;
  id: string;
  name: string;
  boss: string;
  status: 'playable' | 'upcoming';
  palette: string[];
  mapImage: string | null;
  summary: string;
  mechanics: string;
}
