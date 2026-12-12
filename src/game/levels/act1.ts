import type { LevelDefinition } from '../types';

export const ACT1_BAMBOO_GRAVEYARD: LevelDefinition = {
  id: 'act1',
  actNumber: 1,
  name: 'Bamboo Graveyard',
  subtitle: 'Act 1 · Follow the Iron Legion trail from the burning mountain home',
  mapImage: '/assets/aistudio/Gemini_Generated_Image_4v7nxf4v7nxf4v7n_8a567cde.png',
  width: 246,
  height: 28,
  killY: 26.5,
  spawnX: 3.5,
  spawnY: 16.2,
  parTimeSec: 480,

  platforms: [
    // --- A1-01: Burning Home & Mountain Path ---
    { id: 'p-start', x: -2, y: 18, w: 22, h: 12, kind: 'solid' },
    { id: 'p-left-bound', x: -2, y: 0, w: 2, h: 28, kind: 'solid' },

    // --- A1-02: Route 1 Bamboo Thickets (4-wide spike pit x:20..24) ---
    { id: 'p-pit1-floor', x: 20, y: 20.5, w: 4, h: 9, kind: 'solid' },
    { id: 'p-bamboo-1', x: 19.2, y: 15.2, w: 3.2, h: 0.5, kind: 'bamboo' },
    { id: 'p-bamboo-2', x: 23.0, y: 13.4, w: 3.5, h: 0.5, kind: 'bamboo' },
    { id: 'p-route1-main', x: 24, y: 18, w: 24, h: 12, kind: 'solid' },

    // --- A1-04: Route 2 Pit of Whispers (5-wide pit x:48..53, 7-wide pit x:61..68) ---
    { id: 'p-pit2-floor', x: 48, y: 21.0, w: 5, h: 9, kind: 'solid' },
    { id: 'p-pit2-islet', x: 53, y: 18, w: 8, h: 12, kind: 'solid' },
    { id: 'p-pit3-floor', x: 61, y: 21.0, w: 7, h: 9, kind: 'solid' },
    { id: 'p-route2-end', x: 68, y: 18, w: 21, h: 12, kind: 'solid' },

    // --- A1-05: Secret Cave above Pit of Whispers (Obsidian Shard #1) ---
    { id: 'p-cave-step1', x: 69.2, y: 15.2, w: 3.0, h: 0.5, kind: 'bamboo' },
    { id: 'p-cave-wall', x: 75.5, y: 9.2, w: 1.5, h: 6.2, kind: 'wallcling' },
    { id: 'p-cave-floor', x: 61.5, y: 10.6, w: 13.0, h: 1.4, kind: 'solid' },
    { id: 'p-cave-roof', x: 60.5, y: 5.4, w: 15.0, h: 1.2, kind: 'solid' },
    { id: 'p-cave-back', x: 60.5, y: 5.4, w: 1.2, h: 6.6, kind: 'solid' },

    // --- A1-07: Route 3 Broken Bridge & Misty Chasm (x:89..118) ---
    { id: 'p-chasm-pillar', x: 95.5, y: 18, w: 4.5, h: 12, kind: 'solid' },
    { id: 'p-chasm-safety', x: 112.8, y: 19.3, w: 2.0, h: 0.45, kind: 'bamboo' },
    { id: 'p-cliff-base', x: 118, y: 18, w: 11, h: 12, kind: 'solid' },

    // --- A1-08: Wall-Cling Training Cliff (y:18 -> y:9) ---
    { id: 'p-wc-left', x: 123.3, y: 8.8, w: 1.5, h: 6.4, kind: 'wallcling' },
    { id: 'p-wc-right', x: 128.5, y: 9.0, w: 4.0, h: 21, kind: 'wallcling' },
    { id: 'p-wc-ledge1', x: 125.0, y: 15.1, w: 3.3, h: 0.45, kind: 'oneway' },
    { id: 'p-wc-ledge2', x: 125.0, y: 12.1, w: 3.3, h: 0.45, kind: 'oneway' },

    // --- A1-09: Archer Tree & Soul Lantern 3 ---
    { id: 'p-archer-plateau', x: 132.5, y: 9.0, w: 24.5, h: 21, kind: 'solid' },
    { id: 'p-archer-branch', x: 145.0, y: 6.2, w: 5.2, h: 0.5, kind: 'bamboo' },

    // --- A1-10: Route 4 Burial Mounds (3-tier descent) ---
    { id: 'p-mounds-tier1', x: 157, y: 11.5, w: 13, h: 18.5, kind: 'solid' },
    { id: 'p-mounds-tier2', x: 170, y: 15.0, w: 16, h: 15, kind: 'solid' },
    { id: 'p-mounds-scaf1', x: 173.5, y: 11.8, w: 8.5, h: 0.5, kind: 'bamboo' },
    { id: 'p-mounds-tier3', x: 186, y: 18.0, w: 26, h: 12, kind: 'solid' },
    { id: 'p-mounds-scaf2', x: 189.0, y: 14.5, w: 7.5, h: 0.5, kind: 'bamboo' },
    { id: 'p-chest-alcove', x: 197.8, y: 13.8, w: 4.5, h: 0.6, kind: 'solid' },

    // --- A1-11: Graveyard Gate Boss Arena ---
    { id: 'p-boss-floor', x: 212, y: 18.0, w: 34, h: 12, kind: 'solid' },
    { id: 'p-boss-ledge-l', x: 216.2, y: 14.7, w: 3.6, h: 0.45, kind: 'bamboo' },
    { id: 'p-boss-ledge-r', x: 230.2, y: 14.7, w: 3.6, h: 0.45, kind: 'bamboo' },
    { id: 'p-right-bound', x: 245, y: 0, w: 2, h: 28, kind: 'solid' },
  ],

  spikes: [
    // Route 1: 4-wide spike pit
    { id: 'sp-1', x: 20.1, y: 19.8, w: 3.8, h: 0.7 },
    // Route 2: 5-wide spike pit
    { id: 'sp-2', x: 48.1, y: 20.3, w: 4.8, h: 0.7 },
    // Route 2: central islet spike teeth
    { id: 'sp-3', x: 56.1, y: 17.35, w: 1.6, h: 0.65 },
    // Route 2: 7-wide dash spike pit
    { id: 'sp-4', x: 61.1, y: 20.3, w: 6.8, h: 0.7 },
  ],

  pendulums: [
    // Route 2: Two swinging spiked maces (period 2.4s per §6)
    {
      id: 'pend-mace-1',
      kind: 'mace',
      pivotX: 50.5,
      pivotY: 11.4,
      length: 5.0,
      maxAngle: 0.62,
      period: 2.4,
      phaseOffset: 0,
      damage: 40,
      knockback: 2.0,
    },
    {
      id: 'pend-mace-2',
      kind: 'mace',
      pivotX: 64.5,
      pivotY: 11.4,
      length: 5.0,
      maxAngle: 0.65,
      period: 2.4,
      phaseOffset: Math.PI * 0.65,
      damage: 40,
      knockback: 2.0,
    },
    // Route 3: Two swinging axes (period 2.8s per §6)
    {
      id: 'pend-axe-1',
      kind: 'axe',
      pivotX: 93.8,
      pivotY: 11.0,
      length: 5.2,
      maxAngle: 0.68,
      period: 2.8,
      phaseOffset: 0.3,
      damage: 45,
      knockback: 2.0,
    },
    {
      id: 'pend-axe-2',
      kind: 'axe',
      pivotX: 113.5,
      pivotY: 11.0,
      length: 5.4,
      maxAngle: 0.7,
      period: 2.8,
      phaseOffset: Math.PI,
      damage: 45,
      knockback: 2.0,
    },
  ],

  bridges: [
    // Route 3: 3 collapsing bridge planks (0.5s contact timer per §6)
    { id: 'br-1', x: 90.2, y: 18.0, w: 3.4, h: 0.55 },
    { id: 'br-2', x: 101.4, y: 18.0, w: 3.4, h: 0.55 },
    { id: 'br-3', x: 106.0, y: 18.0, w: 3.4, h: 0.55 },
  ],

  lanterns: [
    {
      id: 'A1-L1',
      x: 45.8,
      y: 18.0,
      label: 'Soul Lantern I',
      whisper: 'Rise. I will not let you end here.',
      zone: 'Route 1 · Bamboo Thickets',
    },
    {
      id: 'A1-L2',
      x: 86.2,
      y: 18.0,
      label: 'Soul Lantern II',
      whisper: 'Good. Your hands remember the blades.',
      zone: 'Route 2 · Pit of Whispers',
    },
    {
      id: 'A1-L3',
      x: 153.2,
      y: 9.0,
      label: 'Soul Lantern III',
      whisper: 'Keep going. We are closer than you think.',
      zone: 'Route 3 · Mist Archer Ridge',
    },
  ],

  enemies: [
    // Route 1: First Scout solo on flat ground, then 2-scout ambush
    {
      id: 'a1-scout-1',
      type: 'scout',
      x: 30.5,
      y: 18.0,
      facing: -1,
      patrolMinX: 26.5,
      patrolMaxX: 33.5,
      afterLanternIndex: 0,
    },
    {
      id: 'a1-scout-2',
      type: 'scout',
      x: 38.5,
      y: 18.0,
      facing: -1,
      patrolMinX: 35.5,
      patrolMaxX: 41.0,
      afterLanternIndex: 0,
    },
    {
      id: 'a1-scout-3',
      type: 'scout',
      x: 42.2,
      y: 18.0,
      facing: -1,
      patrolMinX: 39.5,
      patrolMaxX: 44.0,
      afterLanternIndex: 0,
    },
    // Route 2: Bamboo grove patrol before Lantern 2
    {
      id: 'a1-scout-4',
      type: 'scout',
      x: 74.5,
      y: 18.0,
      facing: -1,
      patrolMinX: 70.0,
      patrolMaxX: 78.5,
      afterLanternIndex: 1,
    },
    {
      id: 'a1-scout-5',
      type: 'scout',
      x: 81.5,
      y: 18.0,
      facing: -1,
      patrolMinX: 78.0,
      patrolMaxX: 84.0,
      afterLanternIndex: 1,
    },
    // Route 3: Cliff base scout + 2 Mist Archers on ridge/tree
    {
      id: 'a1-scout-6',
      type: 'scout',
      x: 121.0,
      y: 18.0,
      facing: -1,
      patrolMinX: 118.8,
      patrolMaxX: 123.0,
      afterLanternIndex: 2,
    },
    {
      id: 'a1-archer-1',
      type: 'mist_archer',
      x: 140.5,
      y: 9.0,
      facing: -1,
      afterLanternIndex: 2,
    },
    {
      id: 'a1-archer-2',
      type: 'mist_archer',
      x: 148.0,
      y: 6.2,
      facing: -1,
      afterLanternIndex: 2,
    },
    // Route 4: Burial Mounds — Scouts + 2 Ironclad Shieldbearers (one per tier)
    {
      id: 'a1-scout-7',
      type: 'scout',
      x: 163.5,
      y: 11.5,
      facing: -1,
      patrolMinX: 158.5,
      patrolMaxX: 168.0,
      afterLanternIndex: 3,
    },
    {
      id: 'a1-shield-1',
      type: 'shieldbearer',
      x: 178.5,
      y: 15.0,
      facing: -1,
      patrolMinX: 172.0,
      patrolMaxX: 184.0,
      afterLanternIndex: 3,
    },
    {
      id: 'a1-shield-2',
      type: 'shieldbearer',
      x: 193.5,
      y: 18.0,
      facing: -1,
      patrolMinX: 188.0,
      patrolMaxX: 199.5,
      afterLanternIndex: 3,
    },
    {
      id: 'a1-scout-8',
      type: 'scout',
      x: 204.5,
      y: 18.0,
      facing: -1,
      patrolMinX: 201.0,
      patrolMaxX: 208.5,
      afterLanternIndex: 3,
    },
  ],

  pickups: [
    // Breakable Ember Urns (~12 across Act 1)
    { id: 'urn-1', kind: 'urn', x: 15.2, y: 18.0, embers: 10 },
    { id: 'urn-2', kind: 'urn', x: 24.8, y: 13.4, embers: 12 },
    { id: 'urn-3', kind: 'urn', x: 35.2, y: 18.0, embers: 10 },
    { id: 'urn-4', kind: 'urn', x: 59.4, y: 18.0, embers: 14 },
    { id: 'urn-5', kind: 'urn', x: 68.5, y: 10.6, embers: 18 },
    { id: 'urn-6', kind: 'urn', x: 83.8, y: 18.0, embers: 12 },
    { id: 'urn-7', kind: 'urn', x: 98.2, y: 18.0, embers: 15 },
    { id: 'urn-8', kind: 'urn', x: 136.0, y: 9.0, embers: 12 },
    { id: 'urn-9', kind: 'urn', x: 167.2, y: 11.5, embers: 15 },
    { id: 'urn-10', kind: 'urn', x: 177.5, y: 11.8, embers: 18 },
    { id: 'urn-11', kind: 'urn', x: 192.5, y: 14.5, embers: 18 },
    { id: 'urn-12', kind: 'urn', x: 208.5, y: 18.0, embers: 20 },

    // Secret Cave: Obsidian Shard #1 (+5 Max HP)
    {
      id: 'shard_a1',
      kind: 'shard',
      x: 64.2,
      y: 10.6,
      label: 'Obsidian Shard I (+5 Max HP)',
    },

    // Burial Mounds Secret Chest: Vampire Fang Charm (+10 HP per kill)
    {
      id: 'chest_a1',
      kind: 'chest',
      x: 200.2,
      y: 13.8,
      charmId: 'vampire_fang',
      embers: 40,
      label: 'Vampire Fang Charm',
    },
  ],

  hints: [
    {
      id: 'hint-move',
      x: 1,
      y: 12,
      w: 14,
      h: 7,
      title: 'Shadow Footwork',
      text: 'Move with A/D (or Arrows). Press Space twice to Double Jump across the spike pit.',
    },
    {
      id: 'hint-slash',
      x: 25,
      y: 12,
      w: 11,
      h: 7,
      title: 'Twin Blade Slash',
      text: 'Press J to chain a 3-hit combo (20 / 20 / 35 DMG) and build Spirit.',
    },
    {
      id: 'hint-dash',
      x: 53,
      y: 12,
      w: 9,
      h: 7,
      title: 'Wraith Dash',
      text: 'Press K or Shift mid-jump to slice through air across the 7-tile spike pit.',
    },
    {
      id: 'hint-wall',
      x: 122,
      y: 11,
      w: 9,
      h: 8,
      title: 'Wall-Cling & Leap',
      text: 'Press into a stone cliff to cling, then tap Space to wall-jump upward.',
    },
    {
      id: 'hint-deflect',
      x: 133,
      y: 3,
      w: 9,
      h: 7,
      title: 'Shuriken & Steel Deflect',
      text: 'Press L to interrupt Mist Archers, or tap U right before impact to reflect arrows (+20 SP).',
    },
    {
      id: 'hint-shield',
      x: 170,
      y: 9,
      w: 9,
      h: 7,
      title: 'Ironclad Shieldbearer',
      text: 'Front armor blocks all strikes. Dash behind, jump overhead, or Deflect their shield bash.',
    },
  ],

  bossArena: {
    triggerX: 215.2,
    leftX: 212.0,
    rightX: 238.5,
    topY: 7.0,
    floorY: 18.0,
    spawnX: 232.5,
    spawnY: 18.0,
    exitX: 241.5,
  },
};

export function getZoneLabel(x: number): string {
  if (x < 18) return 'Burning Home & Mountain Path';
  if (x < 48) return 'Route 1 · Bamboo Thickets';
  if (x < 88) return 'Route 2 · Pit of Whispers';
  if (x < 123) return 'Route 3 · Broken Bridge & Chasm';
  if (x < 157) return 'Route 3 · Wall-Cling & Archer Ridge';
  if (x < 211) return 'Route 4 · The Burial Mounds';
  return 'Boss Arena · The Graveyard Gate';
}
