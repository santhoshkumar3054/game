import { soundEngine } from './audio';
import {
  PLAYER_CONFIG,
  ENEMY_CONFIG,
  TAKETSU_CONFIG,
  TILE_SIZE,
  calcDamageToEnemy,
  calcDamageToPlayer,
  calculateActScore,
  computePlayerStats,
  getUpgradeCost,
} from './config';
import { ACT1_BAMBOO_GRAVEYARD, getZoneLabel } from './levels/act1';
import { createInitialSnapshot, saveCheckpoint } from './storage';
import type {
  CharmId,
  CheckpointSnapshot,
  ComputedStats,
  HudSnapshot,
  LanternDef,
  LevelDefinition,
  ScoreBreakdown,
  StatKey,
  UserSettings,
} from './types';

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  jumpPressed: boolean;
  jumpReleased: boolean;
  attackPressed: boolean;
  dashPressed: boolean;
  shurikenPressed: boolean;
  deflectPressed: boolean;
  interactPressed: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  kind: 'spark' | 'ash' | 'ember' | 'ring' | 'slash';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface Afterimage {
  x: number;
  y: number;
  facing: 1 | -1;
  alpha: number;
}

export interface Projectile {
  id: number;
  owner: 'player' | 'enemy';
  kind: 'shuriken' | 'arrow';
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  poison: boolean;
  distTraveled: number;
  maxDist: number;
  reflected: boolean;
  rotation: number;
}

export interface RuntimeBridge {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  state: 'solid' | 'shaking' | 'fallen';
  timer: number;
  fallOffsetY: number;
}

export interface RuntimePickup {
  id: string;
  kind: 'urn' | 'shard' | 'chest';
  x: number;
  y: number;
  embers: number;
  charmId?: CharmId;
  label?: string;
  collected: boolean;
}

export interface RuntimeEnemy {
  id: string;
  type: 'scout' | 'mist_archer' | 'shieldbearer';
  afterLanternIndex: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
  aggro: number;
  leash: number;
  patrolMinX: number;
  patrolMaxX: number;
  state: 'patrol' | 'chase' | 'telegraph' | 'attack' | 'recover' | 'stunned' | 'dead';
  stateTimer: number;
  attackCooldown: number;
  hasDealtHit: boolean;
  turnCooldown: number;
  pendingTurnFacing: 1 | -1 | null;
  pendingTurnTimer: number;
  poiseDamage: number;
  poiseWindowTimer: number;
  hurtFlash: number;
  dashHitToken: number;
  animTime: number;
}

export interface RuntimeBoss {
  active: boolean;
  defeated: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  def: number;
  phase: 1 | 2;
  phaseTransitionTimer: number;
  state:
    | 'idle'
    | 'chase'
    | 'telegraph'
    | 'attack'
    | 'recover'
    | 'stunned'
    | 'phase_roar'
    | 'kneeling'
    | 'dead';
  stateTimer: number;
  currentAttack: 'spear_thrust' | 'shield_bash' | 'triple_thrust' | 'leaping_slam' | null;
  lastAttacks: string[];
  comboHitIndex: number;
  hasDealtHit: boolean;
  slamTargetX: number;
  slamStartX: number;
  hurtFlash: number;
  dashHitToken: number;
  animTime: number;
  defeatLineTimer: number;
}

export interface RuntimePlayer {
  x: number; // left edge in tiles
  y: number; // top edge in tiles
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  hp: number;
  sp: number;
  grounded: boolean;
  onWallDir: -1 | 0 | 1;
  wallClingTimer: number;
  wallJumpLockTimer: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  jumpsRemaining: number;
  canAirDash: boolean;
  // Combat states
  dashTimer: number;
  dashCooldown: number;
  dashToken: number;
  slashStep: 0 | 1 | 2 | 3;
  slashActiveTimer: number;
  slashRecoveryTimer: number;
  slashComboWindow: number;
  slashHitIds: Set<string>;
  shurikenCooldown: number;
  deflectActiveTimer: number;
  deflectCooldown: number;
  deflectWhiffTimer: number;
  deflectSuccessThisWindow: boolean;
  hurtIframes: number;
  hurtTimer: number;
  poisonTimer: number;
  poisonTickAccum: number;
  // Death / Respawn
  deathState: 'alive' | 'freeze' | 'dissolve' | 'reform';
  deathTimer: number;
  // Animation & scarf
  animTime: number;
  scarfPoints: Array<{ x: number; y: number }>;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onOpenSanctuary: (lantern: LanternDef) => void;
  onActComplete: (breakdown: ScoreBreakdown) => void;
  onSnapshotSaved: (snapshot: CheckpointSnapshot) => void;
}

export class KuroganeEngine {
  public level: LevelDefinition;
  public snapshot: CheckpointSnapshot;
  public stats: ComputedStats;
  public player: RuntimePlayer;
  public enemies: RuntimeEnemy[] = [];
  public boss: RuntimeBoss;
  public bridges: RuntimeBridge[] = [];
  public pickups: RuntimePickup[] = [];
  public projectiles: Projectile[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];
  public afterimages: Afterimage[] = [];
  public worldTime = 0;
  public cameraX = 0;
  public cameraY = 0;
  public shakeTrauma = 0;
  public bossArenaLocked = false;
  public exitGateOpen = false;
  public settings: UserSettings;

  private hitstopTimer = 0;
  private nextProjId = 1;
  private comboCount = 0;
  private comboResetTimer = 0;
  private activeWhisper: { speaker: string; text: string; timer: number } | null = null;
  private hudSyncAccum = 0;
  private callbacks: EngineCallbacks;
  private actCompleted = false;
  private previousBestScore = 0;

  // Input tracking
  private heldKeys = new Set<string>();
  private queuedPresses = {
    jump: false,
    jumpReleased: false,
    attack: false,
    dash: false,
    shuriken: false,
    deflect: false,
    interact: false,
  };
  private virtualInput = {
    left: false,
    right: false,
  };

  constructor(
    callbacks: EngineCallbacks,
    settings: UserSettings,
    initialSnapshot?: CheckpointSnapshot | null,
    previousBestScore = 0
  ) {
    this.level = ACT1_BAMBOO_GRAVEYARD;
    this.callbacks = callbacks;
    this.settings = { ...settings };
    this.previousBestScore = previousBestScore;
    this.snapshot = initialSnapshot
      ? JSON.parse(JSON.stringify(initialSnapshot))
      : createInitialSnapshot(this.level.id);
    this.stats = computePlayerStats(
      this.snapshot.upgradeSteps,
      this.snapshot.shardsCollected
    );

    this.player = this.createPlayerAtCheckpoint();
    this.boss = this.createFreshBoss();
    this.initLevelEntities();
    this.snapCameraToPlayer();
    this.emitHud();
  }

  public updateSettings(settings: UserSettings) {
    this.settings = { ...settings };
    soundEngine.setMuted(settings.muted);
  }

  private getRespawnPosition(): { x: number; y: number } {
    if (this.snapshot.lastLanternId) {
      const lantern = this.level.lanterns.find(
        (l) => l.id === this.snapshot.lastLanternId
      );
      if (lantern) {
        return {
          x: lantern.x - PLAYER_CONFIG.hitboxW / 2,
          y: lantern.y - PLAYER_CONFIG.hitboxH - 0.02,
        };
      }
    }
    return {
      x: this.level.spawnX,
      y: this.level.spawnY,
    };
  }

  private createPlayerAtCheckpoint(): RuntimePlayer {
    const pos = this.getRespawnPosition();
    const maxJumps = this.hasCharm('wind_feather') ? 3 : 2;
    const scarfPoints = Array.from({ length: 6 }, (_, i) => ({
      x: pos.x - i * 0.14,
      y: pos.y + 0.45,
    }));
    return {
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      w: PLAYER_CONFIG.hitboxW,
      h: PLAYER_CONFIG.hitboxH,
      facing: 1,
      hp: this.stats.maxHp,
      sp: this.stats.maxSp,
      grounded: false,
      onWallDir: 0,
      wallClingTimer: 0,
      wallJumpLockTimer: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      jumpsRemaining: maxJumps,
      canAirDash: true,
      dashTimer: 0,
      dashCooldown: 0,
      dashToken: 0,
      slashStep: 0,
      slashActiveTimer: 0,
      slashRecoveryTimer: 0,
      slashComboWindow: 0,
      slashHitIds: new Set<string>(),
      shurikenCooldown: 0,
      deflectActiveTimer: 0,
      deflectCooldown: 0,
      deflectWhiffTimer: 0,
      deflectSuccessThisWindow: false,
      hurtIframes: 0,
      hurtTimer: 0,
      poisonTimer: 0,
      poisonTickAccum: 0,
      deathState: 'alive',
      deathTimer: 0,
      animTime: 0,
      scarfPoints,
    };
  }

  private createFreshBoss(): RuntimeBoss {
    return {
      active: false,
      defeated: false,
      x: this.level.bossArena.spawnX,
      y: this.level.bossArena.spawnY - TAKETSU_CONFIG.height,
      vx: 0,
      vy: 0,
      w: TAKETSU_CONFIG.width,
      h: TAKETSU_CONFIG.height,
      facing: -1,
      hp: TAKETSU_CONFIG.hp,
      maxHp: TAKETSU_CONFIG.hp,
      def: TAKETSU_CONFIG.def,
      phase: 1,
      phaseTransitionTimer: 0,
      state: 'idle',
      stateTimer: 0.7,
      currentAttack: null,
      lastAttacks: [],
      comboHitIndex: 0,
      hasDealtHit: false,
      slamTargetX: this.level.bossArena.spawnX,
      slamStartX: this.level.bossArena.spawnX,
      hurtFlash: 0,
      dashHitToken: -1,
      animTime: 0,
      defeatLineTimer: 0,
    };
  }

  private initLevelEntities() {
    this.bridges = this.level.bridges.map((b) => ({
      ...b,
      state: 'solid',
      timer: 0,
      fallOffsetY: 0,
    }));

    this.pickups = this.level.pickups.map((p) => ({
      id: p.id,
      kind: p.kind,
      x: p.x,
      y: p.y,
      embers: p.embers ?? 0,
      charmId: p.charmId,
      label: p.label,
      collected: this.snapshot.collectedPickups.includes(p.id),
    }));

    this.spawnEnemiesForCheckpoint();
  }

  private getLastLanternIndex(): number {
    if (!this.snapshot.lastLanternId) return 0;
    const idx = this.level.lanterns.findIndex(
      (l) => l.id === this.snapshot.lastLanternId
    );
    return idx >= 0 ? idx + 1 : 0;
  }

  private spawnEnemiesForCheckpoint() {
    const lastIdx = this.getLastLanternIndex();
    this.enemies = this.level.enemies.map((sp) => {
      const cfg = ENEMY_CONFIG[sp.type];
      // D-08: Enemies before the last lit lantern stay dead; enemies after respawn
      const staysDead =
        sp.afterLanternIndex < lastIdx &&
        this.snapshot.killedEnemyIds.includes(sp.id);

      return {
        id: sp.id,
        type: sp.type,
        afterLanternIndex: sp.afterLanternIndex,
        x: sp.x - cfg.width / 2,
        y: sp.y - cfg.height,
        vx: 0,
        vy: 0,
        w: cfg.width,
        h: cfg.height,
        facing: sp.facing,
        hp: staysDead ? 0 : cfg.hp,
        maxHp: cfg.hp,
        atk: cfg.atk,
        def: cfg.def,
        speed: cfg.speed,
        aggro: cfg.aggro,
        leash: cfg.leash,
        patrolMinX: sp.patrolMinX ?? sp.x - 2.5,
        patrolMaxX: sp.patrolMaxX ?? sp.x + 2.5,
        state: staysDead ? 'dead' : 'patrol',
        stateTimer: 0,
        attackCooldown: 0.4,
        hasDealtHit: false,
        turnCooldown: 0,
        pendingTurnFacing: null,
        pendingTurnTimer: 0,
        poiseDamage: 0,
        poiseWindowTimer: 0,
        hurtFlash: 0,
        dashHitToken: -1,
        animTime: Math.random() * 4,
      };
    });
  }

  public hasCharm(id: CharmId): boolean {
    return this.snapshot.equippedCharms.includes(id);
  }

  // --- Sanctuary Actions ---
  public upgradeStat(stat: StatKey): boolean {
    const currentSteps = this.snapshot.upgradeSteps[stat];
    if (currentSteps >= PLAYER_CONFIG.maxSteps) return false;
    const cost = getUpgradeCost(this.snapshot.upgradeSteps);
    if (this.snapshot.embers < cost) return false;

    this.snapshot.embers -= cost;
    this.snapshot.upgradeSteps[stat] += 1;
    const prevMaxHp = this.stats.maxHp;
    const prevMaxSp = this.stats.maxSp;
    this.stats = computePlayerStats(
      this.snapshot.upgradeSteps,
      this.snapshot.shardsCollected
    );
    // Grant the newly added HP/SP immediately
    this.player.hp = Math.min(
      this.stats.maxHp,
      this.player.hp + (this.stats.maxHp - prevMaxHp)
    );
    this.player.sp = Math.min(
      this.stats.maxSp,
      this.player.sp + (this.stats.maxSp - prevMaxSp)
    );
    soundEngine.play('upgrade');
    this.persistCheckpoint();
    this.emitHud();
    return true;
  }

  public toggleCharm(charmId: CharmId): boolean {
    if (!this.snapshot.unlockedCharms.includes(charmId)) return false;
    const idx = this.snapshot.equippedCharms.indexOf(charmId);
    if (idx >= 0) {
      this.snapshot.equippedCharms.splice(idx, 1);
    } else {
      if (this.snapshot.equippedCharms.length >= 2) {
        this.snapshot.equippedCharms.shift();
      }
      this.snapshot.equippedCharms.push(charmId);
    }
    soundEngine.play('pickup');
    this.persistCheckpoint();
    this.emitHud();
    return true;
  }

  public respawnAtLastLanternNow() {
    this.triggerPlayerDeath(false);
  }

  // --- Input Handling ---
  public handleKeyDown(code: string) {
    if (this.heldKeys.has(code)) return;
    this.heldKeys.add(code);

    if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
      this.queuedPresses.jump = true;
    } else if (code === 'KeyJ' || code === 'KeyZ') {
      this.queuedPresses.attack = true;
    } else if (code === 'KeyK' || code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') {
      this.queuedPresses.dash = true;
    } else if (code === 'KeyL' || code === 'KeyC') {
      this.queuedPresses.shuriken = true;
    } else if (code === 'KeyU' || code === 'KeyV') {
      this.queuedPresses.deflect = true;
    } else if (code === 'KeyE') {
      this.queuedPresses.interact = true;
    }
  }

  public handleKeyUp(code: string) {
    this.heldKeys.delete(code);
    if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
      this.queuedPresses.jumpReleased = true;
    }
  }

  public clearInputs() {
    this.heldKeys.clear();
    this.virtualInput.left = false;
    this.virtualInput.right = false;
    this.queuedPresses = {
      jump: false,
      jumpReleased: false,
      attack: false,
      dash: false,
      shuriken: false,
      deflect: false,
      interact: false,
    };
  }

  public setVirtualMove(dir: 'left' | 'right', pressed: boolean) {
    this.virtualInput[dir] = pressed;
  }

  public triggerVirtualAction(
    action: 'jump' | 'jumpRelease' | 'attack' | 'dash' | 'shuriken' | 'deflect' | 'interact'
  ) {
    if (action === 'jump') this.queuedPresses.jump = true;
    else if (action === 'jumpRelease') this.queuedPresses.jumpReleased = true;
    else if (action === 'attack') this.queuedPresses.attack = true;
    else if (action === 'dash') this.queuedPresses.dash = true;
    else if (action === 'shuriken') this.queuedPresses.shuriken = true;
    else if (action === 'deflect') this.queuedPresses.deflect = true;
    else if (action === 'interact') this.queuedPresses.interact = true;
  }

  private consumeInput(): InputState {
    const left =
      this.heldKeys.has('KeyA') ||
      this.heldKeys.has('ArrowLeft') ||
      this.virtualInput.left;
    const right =
      this.heldKeys.has('KeyD') ||
      this.heldKeys.has('ArrowRight') ||
      this.virtualInput.right;
    const jump =
      this.heldKeys.has('Space') ||
      this.heldKeys.has('KeyW') ||
      this.heldKeys.has('ArrowUp');

    const input: InputState = {
      left,
      right,
      jump,
      jumpPressed: this.queuedPresses.jump,
      jumpReleased: this.queuedPresses.jumpReleased,
      attackPressed: this.queuedPresses.attack,
      dashPressed: this.queuedPresses.dash,
      shurikenPressed: this.queuedPresses.shuriken,
      deflectPressed: this.queuedPresses.deflect,
      interactPressed: this.queuedPresses.interact,
    };

    this.queuedPresses.jump = false;
    this.queuedPresses.jumpReleased = false;
    this.queuedPresses.attack = false;
    this.queuedPresses.dash = false;
    this.queuedPresses.shuriken = false;
    this.queuedPresses.deflect = false;
    this.queuedPresses.interact = false;

    return input;
  }

  // --- Main Fixed-Timestep Update (dt = 1/120 s) ---
  public step(dt: number) {
    if (this.actCompleted) return;
    this.worldTime += dt;

    if (this.shakeTrauma > 0) {
      this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.4);
    }

    if (this.activeWhisper) {
      this.activeWhisper.timer -= dt;
      if (this.activeWhisper.timer <= 0) {
        this.activeWhisper = null;
      }
    }

    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) {
        this.comboCount = 0;
      }
    }

    // Hitstop pauses gameplay entities briefly for tactile impact
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateParticles(dt * 0.35);
      return;
    }

    const input = this.consumeInput();

    if (this.player.deathState === 'alive') {
      this.snapshot.elapsedSec += dt;
    }

    this.updatePlayer(dt, input);
    this.updateBridges(dt);
    this.updatePendulumsAndHazards(dt);
    this.updateLanternsAndPickups(input);
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.updateProjectiles(dt);
    this.updateParticles(dt);
    this.updateCamera(dt);

    // Check Act 1 Exit Trigger after Taketsu is defeated
    if (
      this.exitGateOpen &&
      this.player.deathState === 'alive' &&
      this.player.x + this.player.w >= this.level.bossArena.exitX
    ) {
      this.completeAct();
    }

    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.05) {
      this.hudSyncAccum = 0;
      this.emitHud();
    }
  }

  private addShake(amount: number) {
    if (!this.settings.screenShake) return;
    this.shakeTrauma = Math.min(1, this.shakeTrauma + amount);
  }

  // --- Player Physics & Combat ---
  private updatePlayer(dt: number, input: InputState) {
    const p = this.player;
    p.animTime += dt;

    // Handle Death & Instant Respawn Sequence (<= 0.7s total)
    if (p.deathState !== 'alive') {
      p.deathTimer -= dt;
      if (p.deathState === 'freeze' && p.deathTimer <= 0) {
        p.deathState = 'dissolve';
        p.deathTimer = PLAYER_CONFIG.combat.deathDissolve;
        this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, 26, '#d6312d', 'ash', 5.5);
        this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, 18, '#93aba9', 'ash', 4.0);
      } else if (p.deathState === 'dissolve' && p.deathTimer <= 0) {
        this.performRespawnTeleport();
        p.deathState = 'reform';
        p.deathTimer = PLAYER_CONFIG.combat.deathReform;
        soundEngine.play('revive');
        this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, 24, '#d6312d', 'ember', 4.5);
      } else if (p.deathState === 'reform' && p.deathTimer <= 0) {
        p.deathState = 'alive';
        p.hurtIframes = 0.6;
        this.emitHud();
      }
      this.updateScarf(dt);
      return;
    }

    // Cooldowns & timers
    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.shurikenCooldown > 0)
      p.shurikenCooldown = Math.max(0, p.shurikenCooldown - dt);
    if (p.deflectCooldown > 0)
      p.deflectCooldown = Math.max(0, p.deflectCooldown - dt);
    if (p.deflectWhiffTimer > 0)
      p.deflectWhiffTimer = Math.max(0, p.deflectWhiffTimer - dt);
    if (p.hurtIframes > 0) p.hurtIframes = Math.max(0, p.hurtIframes - dt);
    if (p.hurtTimer > 0) p.hurtTimer = Math.max(0, p.hurtTimer - dt);
    if (p.wallJumpLockTimer > 0)
      p.wallJumpLockTimer = Math.max(0, p.wallJumpLockTimer - dt);
    if (p.coyoteTimer > 0) p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    if (p.jumpBufferTimer > 0)
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    if (p.slashComboWindow > 0) {
      p.slashComboWindow = Math.max(0, p.slashComboWindow - dt);
      if (p.slashComboWindow <= 0 && p.slashActiveTimer <= 0) {
        p.slashStep = 0;
      }
    }

    // Poison damage over time (5 dmg/s for 3s, refreshes, does not stack)
    if (p.poisonTimer > 0) {
      p.poisonTimer = Math.max(0, p.poisonTimer - dt);
      p.poisonTickAccum += dt;
      if (p.poisonTickAccum >= 0.5) {
        p.poisonTickAccum -= 0.5;
        const dmg = PLAYER_CONFIG.combat.poisonDps * 0.5;
        p.hp = Math.max(0, p.hp - dmg);
        this.spawnFloatingText(
          p.x + p.w / 2,
          p.y - 0.1,
          `-${Math.round(dmg)}`,
          '#4ade80',
          0.85
        );
        if (p.hp <= 0) {
          this.triggerPlayerDeath(true);
          return;
        }
      }
    }

    // Active Deflect timer
    if (p.deflectActiveTimer > 0) {
      p.deflectActiveTimer -= dt;
      if (p.deflectActiveTimer <= 0 && !p.deflectSuccessThisWindow) {
        p.deflectWhiffTimer = PLAYER_CONFIG.abilities.deflect.whiffRecovery;
      }
    }

    // Active Slash timers
    if (p.slashActiveTimer > 0) {
      p.slashActiveTimer -= dt;
      this.checkPlayerSlashHits();
    } else if (p.slashRecoveryTimer > 0) {
      p.slashRecoveryTimer = Math.max(0, p.slashRecoveryTimer - dt);
    }

    // Buffer jump
    if (input.jumpPressed) {
      p.jumpBufferTimer = PLAYER_CONFIG.movement.jumpBuffer;
    }

    // Input direction
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (
      moveDir !== 0 &&
      p.dashTimer <= 0 &&
      p.wallJumpLockTimer <= 0 &&
      p.slashActiveTimer <= 0
    ) {
      p.facing = moveDir as 1 | -1;
    }

    // --- Trigger Abilities ---
    // Steel Deflect
    if (
      input.deflectPressed &&
      p.deflectCooldown <= 0 &&
      p.deflectWhiffTimer <= 0 &&
      p.dashTimer <= 0
    ) {
      p.deflectActiveTimer = PLAYER_CONFIG.abilities.deflect.window;
      p.deflectCooldown = PLAYER_CONFIG.abilities.deflect.cooldown;
      p.deflectSuccessThisWindow = false;
      p.slashActiveTimer = 0;
      soundEngine.play('slash1');
    }

    // Wraith Dash
    if (
      input.dashPressed &&
      p.dashCooldown <= 0 &&
      p.dashTimer <= 0 &&
      (p.grounded || p.canAirDash || p.onWallDir !== 0)
    ) {
      if (p.onWallDir !== 0 && !p.grounded) {
        p.facing = (-p.onWallDir) as 1 | -1;
      }
      p.dashTimer = PLAYER_CONFIG.abilities.dash.duration;
      p.dashCooldown = this.stats.dashCooldown;
      p.dashToken += 1;
      if (!p.grounded) p.canAirDash = false;
      p.vy = 0;
      p.vx =
        (PLAYER_CONFIG.abilities.dash.distance /
          PLAYER_CONFIG.abilities.dash.duration) *
        p.facing;
      p.slashActiveTimer = 0;
      p.deflectActiveTimer = 0;
      soundEngine.play('dash');
      this.addShake(0.18);
      this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, 10, '#38bdf8', 'spark', 4);
    }

    // Twin Blade Slash (3-hit combo)
    if (
      input.attackPressed &&
      p.dashTimer <= 0 &&
      p.slashActiveTimer <= 0 &&
      p.slashRecoveryTimer <= 0 &&
      p.deflectWhiffTimer <= 0
    ) {
      const nextStep = (p.slashComboWindow > 0 ? (p.slashStep % 3) + 1 : 1) as
        | 1
        | 2
        | 3;
      p.slashStep = nextStep;
      p.slashActiveTimer = PLAYER_CONFIG.abilities.slash.activeTime;
      p.slashRecoveryTimer =
        PLAYER_CONFIG.abilities.slash.recovery[nextStep - 1];
      p.slashComboWindow = PLAYER_CONFIG.abilities.slash.comboWindow;
      p.slashHitIds.clear();
      soundEngine.play(
        nextStep === 1 ? 'slash1' : nextStep === 2 ? 'slash2' : 'slash3'
      );
    }

    // Obsidian Shuriken
    if (
      input.shurikenPressed &&
      p.shurikenCooldown <= 0 &&
      p.dashTimer <= 0 &&
      this.projectiles.filter(
        (pr) => pr.owner === 'player' && pr.kind === 'shuriken'
      ).length < PLAYER_CONFIG.abilities.shuriken.maxActive
    ) {
      p.shurikenCooldown = PLAYER_CONFIG.abilities.shuriken.cooldown;
      this.projectiles.push({
        id: this.nextProjId++,
        owner: 'player',
        kind: 'shuriken',
        x: p.x + p.w / 2 + p.facing * 0.45,
        y: p.y + p.h * 0.42,
        vx: PLAYER_CONFIG.abilities.shuriken.speed * p.facing,
        vy: 0,
        damage: PLAYER_CONFIG.abilities.shuriken.damage,
        poison: false,
        distTraveled: 0,
        maxDist: PLAYER_CONFIG.abilities.shuriken.range,
        reflected: false,
        rotation: 0,
      });
      soundEngine.play('shuriken');
    }

    // --- Movement & Gravity ---
    const g =
      (2 * this.stats.jumpHeight) /
      (PLAYER_CONFIG.movement.jumpApexTime *
        PLAYER_CONFIG.movement.jumpApexTime);

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vy = 0;
      p.vx =
        (PLAYER_CONFIG.abilities.dash.distance /
          PLAYER_CONFIG.abilities.dash.duration) *
        p.facing;
      this.afterimages.push({
        x: p.x,
        y: p.y,
        facing: p.facing,
        alpha: 0.65,
      });
      this.checkPlayerDashHits();
      if (p.dashTimer <= 0) {
        p.vx *= 0.4;
      }
    } else {
      // Horizontal movement
      let targetSpeed = moveDir * this.stats.runSpeed;
      if (p.grounded && p.slashActiveTimer > 0) {
        targetSpeed *= 0.6; // §4.4: moves at 60% speed while attacking on ground
      }
      if (p.deflectWhiffTimer > 0) {
        targetSpeed *= 0.45;
      }

      if (p.wallJumpLockTimer <= 0 && p.hurtTimer <= 0) {
        const accelTime =
          moveDir !== 0
            ? PLAYER_CONFIG.movement.groundAccelTime
            : PLAYER_CONFIG.movement.groundDecelTime;
        const controlFactor = p.grounded ? 1 : PLAYER_CONFIG.movement.airControl;
        const maxDelta = (this.stats.runSpeed / accelTime) * controlFactor * dt;
        const diff = targetSpeed - p.vx;
        if (Math.abs(diff) <= maxDelta) {
          p.vx = targetSpeed;
        } else {
          p.vx += Math.sign(diff) * maxDelta;
        }
      }

      // Wall cling & wall slide
      const pressingTowardWall =
        p.onWallDir !== 0 &&
        ((p.onWallDir === -1 && input.left) ||
          (p.onWallDir === 1 && input.right));

      if (!p.grounded && pressingTowardWall && p.vy >= 0) {
        p.canAirDash = true;
        if (p.wallClingTimer > 0) {
          p.wallClingTimer -= dt;
          p.vy = 0;
        } else {
          p.vy = Math.min(
            p.vy + g * dt,
            PLAYER_CONFIG.movement.wallSlideSpeed
          );
        }
      } else {
        p.vy = Math.min(p.vy + g * dt, PLAYER_CONFIG.movement.maxFallSpeed);
      }

      // Jumping (Coyote, Wall-Jump, Double-Jump)
      if (p.jumpBufferTimer > 0) {
        if (p.grounded || p.coyoteTimer > 0) {
          // 1st jump
          p.vy = -Math.sqrt(2 * g * this.stats.jumpHeight);
          p.grounded = false;
          p.coyoteTimer = 0;
          p.jumpBufferTimer = 0;
          const maxJumps = this.hasCharm('wind_feather') ? 3 : 2;
          p.jumpsRemaining = maxJumps - 1;
          soundEngine.play('jump');
          this.spawnBurst(p.x + p.w / 2, p.y + p.h, 5, '#93aba9', 'ash', 2.2);
        } else if (p.onWallDir !== 0) {
          // Wall-jump
          const pushDir = -p.onWallDir;
          p.vx = pushDir * PLAYER_CONFIG.movement.wallJumpHoriz;
          p.vy = -Math.sqrt(2 * g * PLAYER_CONFIG.movement.wallJumpVert);
          p.facing = pushDir as 1 | -1;
          p.wallJumpLockTimer = PLAYER_CONFIG.movement.wallJumpLock;
          p.wallClingTimer = 0;
          p.jumpBufferTimer = 0;
          p.canAirDash = true;
          const maxJumps = this.hasCharm('wind_feather') ? 3 : 2;
          p.jumpsRemaining = Math.max(1, maxJumps - 1);
          soundEngine.play('wallJump');
          this.spawnBurst(
            p.onWallDir === 1 ? p.x + p.w : p.x,
            p.y + p.h * 0.5,
            8,
            '#eaf2f1',
            'spark',
            3.2
          );
        } else if (p.jumpsRemaining > 0) {
          // Double jump (or 3rd jump with Wind Feather)
          p.vy = -Math.sqrt(2 * g * PLAYER_CONFIG.movement.doubleJumpHeight);
          p.jumpsRemaining -= 1;
          p.jumpBufferTimer = 0;
          soundEngine.play('doubleJump');
          this.spawnBurst(p.x + p.w / 2, p.y + p.h, 8, '#38bdf8', 'spark', 2.8);
        }
      }

      // Variable jump height cut
      if (input.jumpReleased && p.vy < 0) {
        p.vy *= PLAYER_CONFIG.movement.jumpCutMultiplier;
      }
    }

    // Move & Collide
    this.moveAndCollidePlayer(dt);

    // Check Kill-Y (falling into Misty Chasm)
    if (p.y > this.level.killY) {
      this.triggerPlayerDeath(true);
      return;
    }

    this.updateScarf(dt);
  }

  private getSolidRects(includeOneway: boolean): Array<{
    x: number;
    y: number;
    w: number;
    h: number;
    oneway: boolean;
    wallcling: boolean;
  }> {
    const rects: Array<{
      x: number;
      y: number;
      w: number;
      h: number;
      oneway: boolean;
      wallcling: boolean;
    }> = [];

    for (const pl of this.level.platforms) {
      const isOneway = pl.kind === 'oneway' || pl.kind === 'bamboo';
      if (isOneway && !includeOneway) continue;
      rects.push({
        x: pl.x,
        y: pl.y,
        w: pl.w,
        h: pl.h,
        oneway: isOneway,
        wallcling: pl.kind === 'wallcling' || pl.kind === 'solid',
      });
    }

    for (const br of this.bridges) {
      if (br.state === 'fallen') continue;
      if (!includeOneway) continue;
      rects.push({
        x: br.x,
        y: br.y,
        w: br.w,
        h: br.h,
        oneway: true,
        wallcling: false,
      });
    }

    // Boss arena locked doors
    if (this.bossArenaLocked) {
      rects.push({
        x: this.level.bossArena.leftX - 0.6,
        y: this.level.bossArena.topY,
        w: 0.6,
        h: this.level.bossArena.floorY - this.level.bossArena.topY,
        oneway: false,
        wallcling: true,
      });
      if (!this.exitGateOpen) {
        rects.push({
          x: this.level.bossArena.rightX,
          y: this.level.bossArena.topY,
          w: 0.8,
          h: this.level.bossArena.floorY - this.level.bossArena.topY,
          oneway: false,
          wallcling: true,
        });
      }
    }

    return rects;
  }

  private moveAndCollidePlayer(dt: number) {
    const p = this.player;
    const prevGrounded = p.grounded;
    const prevBottom = p.y + p.h;
    const solidsOnly = this.getSolidRects(false);
    const allRects = this.getSolidRects(true);

    // Horizontal step
    p.x += p.vx * dt;
    let touchedWall: -1 | 0 | 1 = 0;

    for (const r of solidsOnly) {
      if (this.aabbOverlap(p.x, p.y, p.w, p.h, r.x, r.y, r.w, r.h)) {
        if (p.vx > 0) {
          p.x = r.x - p.w;
          p.vx = 0;
          if (r.wallcling) touchedWall = 1;
        } else if (p.vx < 0) {
          p.x = r.x + r.w;
          p.vx = 0;
          if (r.wallcling) touchedWall = -1;
        }
      }
    }

    // Also detect wall adjacency for cling even when vx === 0
    if (touchedWall === 0) {
      for (const r of solidsOnly) {
        if (!r.wallcling) continue;
        if (p.y + p.h > r.y + 0.15 && p.y < r.y + r.h - 0.15) {
          if (Math.abs(p.x + p.w - r.x) < 0.08) touchedWall = 1;
          else if (Math.abs(p.x - (r.x + r.w)) < 0.08) touchedWall = -1;
        }
      }
    }

    // Vertical step
    p.y += p.vy * dt;
    p.grounded = false;

    for (const r of allRects) {
      if (!this.aabbOverlap(p.x, p.y, p.w, p.h, r.x, r.y, r.w, r.h)) continue;
      if (r.oneway) {
        if (p.vy >= 0 && prevBottom <= r.y + 0.22) {
          p.y = r.y - p.h;
          p.vy = 0;
          p.grounded = true;
        }
      } else {
        if (p.vy >= 0) {
          p.y = r.y - p.h;
          p.vy = 0;
          p.grounded = true;
        } else if (p.vy < 0) {
          p.y = r.y + r.h;
          p.vy = 0;
        }
      }
    }

    // Grounded / Coyote / Wall Cling state updates
    if (p.grounded) {
      const maxJumps = this.hasCharm('wind_feather') ? 3 : 2;
      p.jumpsRemaining = maxJumps;
      p.canAirDash = true;
      p.coyoteTimer = PLAYER_CONFIG.movement.coyoteTime;
      p.onWallDir = 0;
      p.wallClingTimer = PLAYER_CONFIG.movement.wallClingTime;
    } else {
      if (prevGrounded && p.vy >= 0) {
        p.coyoteTimer = PLAYER_CONFIG.movement.coyoteTime;
      }
      if (touchedWall !== 0 && p.onWallDir !== touchedWall) {
        p.wallClingTimer = PLAYER_CONFIG.movement.wallClingTime;
      }
      p.onWallDir = touchedWall;
    }
  }

  private updateScarf(dt: number) {
    const p = this.player;
    const anchorX = p.x + p.w * 0.5 - p.facing * 0.14;
    const anchorY = p.y + 0.42;
    p.scarfPoints[0].x = anchorX;
    p.scarfPoints[0].y = anchorY;

    const windX = -p.facing * 1.8 - p.vx * 0.14;
    for (let i = 1; i < p.scarfPoints.length; i++) {
      const prev = p.scarfPoints[i - 1];
      const curr = p.scarfPoints[i];
      const wave = Math.sin(this.worldTime * 8 + i * 0.9) * 0.12;
      const targetX = prev.x + windX * 0.08;
      const targetY = prev.y + 0.04 + wave * 0.25;
      curr.x += (targetX - curr.x) * Math.min(1, dt * 22);
      curr.y += (targetY - curr.y) * Math.min(1, dt * 22);

      // Keep segment length bounded
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy);
      const maxSeg = 0.2;
      if (dist > maxSeg) {
        curr.x = prev.x + (dx / dist) * maxSeg;
        curr.y = prev.y + (dy / dist) * maxSeg;
      }
    }
  }

  // --- Combat Hit Checks ---
  private checkPlayerSlashHits() {
    const p = this.player;
    const slashCfg = PLAYER_CONFIG.abilities.slash;
    const step = Math.max(1, p.slashStep);
    const baseDmg = slashCfg.hits[step - 1];
    const spGain = slashCfg.spGain[step - 1];

    const hbW = slashCfg.range;
    const hbH = slashCfg.height;
    const hbX = p.facing === 1 ? p.x + p.w * 0.5 : p.x + p.w * 0.5 - hbW;
    const hbY = p.y + p.h * 0.5 - hbH * 0.5;

    // Hit Ember Urns
    for (const pk of this.pickups) {
      if (pk.collected || pk.kind !== 'urn') continue;
      if (this.aabbOverlap(hbX, hbY, hbW, hbH, pk.x - 0.5, pk.y - 0.9, 1.0, 0.9)) {
        this.collectPickup(pk);
      }
    }

    // Hit Enemies
    for (const e of this.enemies) {
      if (e.state === 'dead' || p.slashHitIds.has(e.id)) continue;
      if (!this.aabbOverlap(hbX, hbY, hbW, hbH, e.x, e.y, e.w, e.h)) continue;
      p.slashHitIds.add(e.id);

      const fromAbove = p.y + p.h * 0.85 < e.y + 0.4;
      const hitFromFront =
        !fromAbove &&
        ((e.facing === 1 && p.x + p.w / 2 > e.x + e.w / 2) ||
          (e.facing === -1 && p.x + p.w / 2 < e.x + e.w / 2));

      this.damageEnemy(e, baseDmg, spGain, hitFromFront, false, p.facing);
    }

    // Hit Boss Taketsu
    if (this.boss.active && !this.boss.defeated && !p.slashHitIds.has('boss')) {
      if (
        this.aabbOverlap(
          hbX,
          hbY,
          hbW,
          hbH,
          this.boss.x,
          this.boss.y,
          this.boss.w,
          this.boss.h
        )
      ) {
        p.slashHitIds.add('boss');
        this.damageBoss(baseDmg, spGain, false);
      }
    }
  }

  private checkPlayerDashHits() {
    const p = this.player;
    // Wraith Dash deals 2 * ATK (base equivalent 40 * ATK/20)
    const dashBase = 40;

    for (const pk of this.pickups) {
      if (pk.collected || pk.kind !== 'urn') continue;
      if (this.aabbOverlap(p.x, p.y, p.w, p.h, pk.x - 0.5, pk.y - 0.9, 1.0, 0.9)) {
        this.collectPickup(pk);
      }
    }

    for (const e of this.enemies) {
      if (e.state === 'dead' || e.dashHitToken === p.dashToken) continue;
      if (!this.aabbOverlap(p.x, p.y, p.w, p.h, e.x, e.y, e.w, e.h)) continue;
      e.dashHitToken = p.dashToken;
      // Dash slices past enemy cleanly (back/flank hit ignores front shield when passing through)
      this.damageEnemy(e, dashBase, 6, false, false, p.facing);
    }

    if (
      this.boss.active &&
      !this.boss.defeated &&
      this.boss.dashHitToken !== p.dashToken
    ) {
      if (
        this.aabbOverlap(
          p.x,
          p.y,
          p.w,
          p.h,
          this.boss.x,
          this.boss.y,
          this.boss.w,
          this.boss.h
        )
      ) {
        this.boss.dashHitToken = p.dashToken;
        this.damageBoss(dashBase, 6, false);
      }
    }
  }

  private damageEnemy(
    e: RuntimeEnemy,
    baseDamage: number,
    spGain: number,
    hitFromFront: boolean,
    armorPiercing: boolean,
    hitDir: 1 | -1
  ) {
    // Shieldbearer blocks 120° frontal hits unless stunned or hit from behind/above
    if (
      e.type === 'shieldbearer' &&
      hitFromFront &&
      e.state !== 'stunned' &&
      !armorPiercing
    ) {
      soundEngine.play('shieldClang');
      this.spawnBurst(
        e.x + (e.facing === 1 ? e.w : 0),
        e.y + e.h * 0.5,
        8,
        '#eaf2f1',
        'spark',
        3.5
      );
      this.spawnFloatingText(e.x + e.w / 2, e.y - 0.2, 'BLOCKED', '#93aba9', 0.9);
      return;
    }

    const dmg = calcDamageToEnemy(baseDamage, this.stats.atk, e.def, armorPiercing);
    e.hp = Math.max(0, e.hp - dmg);
    e.hurtFlash = 0.16;
    this.player.sp = Math.min(this.stats.maxSp, this.player.sp + spGain);

    this.comboCount += 1;
    this.comboResetTimer = 3.2;
    this.hitstopTimer = PLAYER_CONFIG.combat.hitstopHit;
    soundEngine.play('hit');
    this.addShake(0.14);

    this.spawnBurst(e.x + e.w / 2, e.y + e.h * 0.45, 10, '#eaf2f1', 'spark', 4.5);
    this.spawnFloatingText(e.x + e.w / 2, e.y - 0.15, `${dmg}`, '#eaf2f1', 1.0);

    // Light knockback
    if (e.type !== 'mist_archer') {
      e.vx = hitDir * (e.type === 'shieldbearer' ? 2.0 : 4.2);
    }

    // Poise check: 30% max HP within 3s staggers for 1.0s
    if (e.poiseWindowTimer <= 0) {
      e.poiseDamage = 0;
    }
    e.poiseWindowTimer = 3.0;
    e.poiseDamage += dmg;
    if (e.hp > 0 && e.poiseDamage >= e.maxHp * 0.3 && e.state !== 'stunned') {
      e.state = 'stunned';
      e.stateTimer = 1.0;
      e.poiseDamage = 0;
      this.spawnFloatingText(e.x + e.w / 2, e.y - 0.6, 'STAGGER', '#f59e0b', 0.9);
    }

    if (e.hp <= 0) {
      this.killEnemy(e);
    }
  }

  private killEnemy(e: RuntimeEnemy) {
    e.state = 'dead';
    const cfg = ENEMY_CONFIG[e.type];
    this.snapshot.embers += cfg.embers;
    this.snapshot.totalEmbersCollected += cfg.embers;
    this.snapshot.enemiesDefeated += 1;
    this.snapshot.combatScore += cfg.score;
    if (!this.snapshot.killedEnemyIds.includes(e.id)) {
      this.snapshot.killedEnemyIds.push(e.id);
    }

    // Vampire Fang charm: +10 HP per kill
    if (this.hasCharm('vampire_fang')) {
      const prevHp = this.player.hp;
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 10);
      if (this.player.hp > prevHp) {
        this.spawnFloatingText(
          this.player.x + this.player.w / 2,
          this.player.y - 0.35,
          '+10 HP',
          '#d6312d',
          0.9
        );
      }
    }

    this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, 18, '#f59e0b', 'ember', 4.5);
    this.spawnBurst(e.x + e.w / 2, e.y + e.h / 2, 14, '#1e3b3a', 'ash', 3.5);
    this.spawnFloatingText(
      e.x + e.w / 2,
      e.y - 0.5,
      `+${cfg.embers} Embers`,
      '#f59e0b',
      0.95
    );
    this.emitHud();
  }

  private damageBoss(baseDamage: number, spGain: number, armorPiercing: boolean) {
    const b = this.boss;
    if (b.state === 'phase_roar' || b.state === 'dead') return;

    // Finisher hit when Taketsu kneels at < 5% HP
    if (b.state === 'kneeling') {
      b.hp = 0;
      this.defeatBoss();
      return;
    }

    const dmg = calcDamageToEnemy(baseDamage, this.stats.atk, b.def, armorPiercing);
    b.hp = Math.max(0, b.hp - dmg);
    b.hurtFlash = 0.14;
    this.player.sp = Math.min(this.stats.maxSp, this.player.sp + spGain);
    this.comboCount += 1;
    this.comboResetTimer = 3.2;
    this.hitstopTimer = PLAYER_CONFIG.combat.hitstopHit;
    soundEngine.play('hit');
    this.addShake(0.16);

    this.spawnBurst(b.x + b.w / 2, b.y + b.h * 0.45, 12, '#eaf2f1', 'spark', 4.8);
    this.spawnFloatingText(b.x + b.w / 2, b.y - 0.2, `${dmg}`, '#eaf2f1', 1.05);

    // Phase 2 trigger at <= 50% HP (fires once)
    if (b.phase === 1 && b.hp <= b.maxHp * TAKETSU_CONFIG.phase2Threshold && b.hp > 0) {
      b.phase = 2;
      b.state = 'phase_roar';
      b.stateTimer = 1.4;
      b.vx = 0;
      b.currentAttack = null;
      this.projectiles = [];
      this.hitstopTimer = PLAYER_CONFIG.combat.hitstopBossPhase;
      soundEngine.play('bossPhase');
      this.addShake(0.65);
      this.spawnBurst(b.x + b.w / 2, b.y + b.h / 2, 32, '#d6312d', 'ember', 6.5);
      this.spawnFloatingText(
        b.x + b.w / 2,
        b.y - 0.7,
        'PHASE II — VANGUARD FURY',
        '#d6312d',
        1.15
      );
      return;
    }

    // Finisher kneel trigger at <= 5% HP
    if (b.hp <= b.maxHp * TAKETSU_CONFIG.finisherThreshold && b.hp > 0) {
      b.state = 'kneeling';
      b.stateTimer = TAKETSU_CONFIG.finisherDuration;
      b.vx = 0;
      b.currentAttack = null;
      this.spawnFloatingText(
        b.x + b.w / 2,
        b.y - 0.7,
        'STRIKE TO FINISH!',
        '#d6312d',
        1.2
      );
      return;
    }

    if (b.hp <= 0) {
      this.defeatBoss();
    }
  }

  private defeatBoss() {
    const b = this.boss;
    b.hp = 0;
    b.state = 'dead';
    b.defeated = true;
    b.defeatLineTimer = 5.5;
    this.exitGateOpen = true;
    this.hitstopTimer = 0.14;
    soundEngine.play('victory');
    this.addShake(0.7);

    this.snapshot.embers += TAKETSU_CONFIG.embers;
    this.snapshot.totalEmbersCollected += TAKETSU_CONFIG.embers;
    this.activeWhisper = {
      speaker: 'Vanguard Lieutenant Taketsu',
      text: TAKETSU_CONFIG.defeatLine,
      timer: 5.5,
    };

    this.spawnBurst(b.x + b.w / 2, b.y + b.h / 2, 42, '#f59e0b', 'ember', 7.0);
    this.spawnBurst(b.x + b.w / 2, b.y + b.h / 2, 28, '#d6312d', 'ash', 5.5);
    this.spawnFloatingText(
      b.x + b.w / 2,
      b.y - 0.8,
      'GRAVEYARD GATE OPENED',
      '#eaf2f1',
      1.2
    );
    this.emitHud();
  }

  // --- Damage to Player & Steel Deflect ---
  private hitPlayer(params: {
    damage: number;
    knockbackDir: 1 | -1;
    knockbackTiles: number;
    unblockable: boolean;
    isHazard: boolean;
    poison?: boolean;
    onDeflected?: () => void;
  }): boolean {
    const p = this.player;
    if (p.deathState !== 'alive') return false;

    // Wraith Dash gives i-frames vs enemy attacks (not hazards per §4.4)
    if (!params.isHazard && p.dashTimer > 0) return false;

    // Steel Deflect negates 100% of yellow/projectile attacks (cannot stop red or hazards)
    if (!params.unblockable && !params.isHazard && p.deflectActiveTimer > 0) {
      p.deflectSuccessThisWindow = true;
      p.deflectActiveTimer = 0;
      p.deflectCooldown = 0.12; // snappy chain-deflect ready!
      p.sp = Math.min(
        this.stats.maxSp,
        p.sp + PLAYER_CONFIG.abilities.deflect.spGain
      );
      this.snapshot.deflectCount += 1;
      this.hitstopTimer = PLAYER_CONFIG.combat.hitstopDeflect;
      soundEngine.play('deflect');
      this.addShake(0.24);
      this.spawnBurst(
        p.x + p.w / 2 + p.facing * 0.4,
        p.y + p.h * 0.45,
        18,
        '#38bdf8',
        'spark',
        6.0
      );
      this.spawnFloatingText(
        p.x + p.w / 2,
        p.y - 0.35,
        'DEFLECT +20 SP',
        '#38bdf8',
        1.05
      );
      params.onDeflected?.();
      this.emitHud();
      return false;
    }

    if (p.hurtIframes > 0) return false;

    const finalDmg = calcDamageToPlayer(params.damage, this.stats.def);
    p.hp = Math.max(0, p.hp - finalDmg);
    p.hurtIframes = PLAYER_CONFIG.combat.hurtIframes;
    p.hurtTimer = 0.18;
    p.vx = params.knockbackDir * (params.knockbackTiles * 3.8);
    p.vy = -4.2;
    this.comboCount = 0;

    if (params.poison) {
      p.poisonTimer = PLAYER_CONFIG.combat.poisonDuration;
      p.poisonTickAccum = 0;
    }

    soundEngine.play('hurt');
    this.addShake(0.32);
    this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, 12, '#d6312d', 'spark', 4.5);
    this.spawnFloatingText(p.x + p.w / 2, p.y - 0.2, `-${finalDmg}`, '#d6312d', 1.0);

    if (p.hp <= 0) {
      this.triggerPlayerDeath(true);
    }
    this.emitHud();
    return true;
  }

  private triggerPlayerDeath(countDeath: boolean) {
    const p = this.player;
    if (p.deathState !== 'alive') return;

    if (countDeath) {
      this.snapshot.deaths += 1;
    }
    p.hp = 0;
    p.vx = 0;
    p.vy = 0;
    p.poisonTimer = 0;
    p.deathState = 'freeze';
    p.deathTimer = PLAYER_CONFIG.combat.deathFreeze;
    this.comboCount = 0;
    soundEngine.play('death');
    this.addShake(0.45);
    this.emitHud();
  }

  private performRespawnTeleport() {
    const pos = this.getRespawnPosition();
    const p = this.player;
    p.x = pos.x;
    p.y = pos.y;
    p.vx = 0;
    p.vy = 0;
    p.hp = this.stats.maxHp;
    p.sp = Math.round(this.stats.maxSp * PLAYER_CONFIG.combat.reviveSpFraction);
    p.poisonTimer = 0;
    p.dashTimer = 0;
    p.slashActiveTimer = 0;
    p.deflectActiveTimer = 0;
    p.jumpsRemaining = this.hasCharm('wind_feather') ? 3 : 2;
    p.canAirDash = true;
    for (const pt of p.scarfPoints) {
      pt.x = p.x;
      pt.y = p.y + 0.42;
    }

    // D-08: Reset enemies after last lantern, projectiles, collapsing bridges, and boss
    this.projectiles = [];
    this.bridges.forEach((br) => {
      br.state = 'solid';
      br.timer = 0;
      br.fallOffsetY = 0;
    });
    this.spawnEnemiesForCheckpoint();

    if (!this.boss.defeated) {
      this.boss = this.createFreshBoss();
      this.bossArenaLocked = false;
    }

    this.snapCameraToPlayer();
    this.persistCheckpoint();
  }

  // --- Hazards & Bridges ---
  private updateBridges(dt: number) {
    const p = this.player;
    for (const br of this.bridges) {
      if (br.state === 'solid') {
        // Trigger collapse when player stands on top
        if (
          p.deathState === 'alive' &&
          p.grounded &&
          p.x + p.w > br.x + 0.05 &&
          p.x < br.x + br.w - 0.05 &&
          Math.abs(p.y + p.h - br.y) < 0.15
        ) {
          br.state = 'shaking';
          br.timer = 0.5; // §6: falls after 0.5s contact
          soundEngine.play('plankCrack');
        }
      } else if (br.state === 'shaking') {
        br.timer -= dt;
        if (Math.random() < 0.35) {
          this.particles.push({
            x: br.x + Math.random() * br.w,
            y: br.y + br.h,
            vx: (Math.random() - 0.5) * 0.8,
            vy: 1.5,
            life: 0.35,
            maxLife: 0.35,
            size: 3,
            color: '#93aba9',
            gravity: 6,
            kind: 'ash',
          });
        }
        if (br.timer <= 0) {
          br.state = 'fallen';
          br.timer = 3.5; // Reforms after 3.5s so player never gets soft-locked
          br.fallOffsetY = 0;
        }
      } else if (br.state === 'fallen') {
        br.fallOffsetY += dt * 12;
        br.timer -= dt;
        if (br.timer <= 0) {
          br.state = 'solid';
          br.fallOffsetY = 0;
        }
      }
    }
  }

  public getPendulumBobPosition(pend: LevelDefinition['pendulums'][number]): {
    x: number;
    y: number;
    angle: number;
  } {
    const omega = (Math.PI * 2) / pend.period;
    const angle = Math.sin(this.worldTime * omega + pend.phaseOffset) * pend.maxAngle;
    return {
      x: pend.pivotX + Math.sin(angle) * pend.length,
      y: pend.pivotY + Math.cos(angle) * pend.length,
      angle,
    };
  }

  private updatePendulumsAndHazards(_dt: number) {
    const p = this.player;
    if (p.deathState !== 'alive') return;

    // Instant-kill Spikes (ignores i-frames per §4.3)
    for (const sp of this.level.spikes) {
      if (
        this.aabbOverlap(
          p.x + 0.08,
          p.y + 0.1,
          p.w - 0.16,
          p.h - 0.12,
          sp.x,
          sp.y,
          sp.w,
          sp.h
        )
      ) {
        this.triggerPlayerDeath(true);
        return;
      }
    }

    // Swinging Maces & Axes
    const pCx = p.x + p.w / 2;
    const pCy = p.y + p.h / 2;
    for (const pend of this.level.pendulums) {
      const bob = this.getPendulumBobPosition(pend);
      const hitRadius = pend.kind === 'axe' ? 0.95 : 0.78;
      const dist = Math.hypot(pCx - bob.x, pCy - bob.y);
      if (dist < hitRadius + 0.35) {
        const dir = pCx >= bob.x ? 1 : -1;
        this.hitPlayer({
          damage: pend.damage,
          knockbackDir: dir as 1 | -1,
          knockbackTiles: pend.knockback,
          unblockable: true,
          isHazard: true,
        });
      }
    }
  }

  // --- Lanterns & Pickups ---
  private updateLanternsAndPickups(input: InputState) {
    const p = this.player;
    if (p.deathState !== 'alive') return;
    const pCx = p.x + p.w / 2;
    const pCy = p.y + p.h / 2;

    // Lantern overlap lighting & interact
    for (const l of this.level.lanterns) {
      const dist = Math.hypot(pCx - l.x, pCy - (l.y - 1.0));
      if (dist < 1.65) {
        if (!this.snapshot.litLanternIds.includes(l.id)) {
          this.snapshot.litLanternIds.push(l.id);
          this.snapshot.lastLanternId = l.id;
          p.hp = this.stats.maxHp;
          soundEngine.play('lantern');
          this.spawnBurst(l.x, l.y - 1.2, 24, '#d6312d', 'ember', 4.5);
          this.spawnFloatingText(l.x, l.y - 2.3, 'SOUL LANTERN LIT', '#d6312d', 1.1);
          this.activeWhisper = {
            speaker: 'The Blade Spirit',
            text: `"${l.whisper}"`,
            timer: 4.8,
          };
          this.persistCheckpoint();
          this.emitHud();
        } else if (this.snapshot.lastLanternId !== l.id) {
          this.snapshot.lastLanternId = l.id;
          this.persistCheckpoint();
        }

        if (input.interactPressed) {
          this.persistCheckpoint();
          this.callbacks.onOpenSanctuary(l);
        }
      }
    }

    // Collect Shard & Chest on contact
    for (const pk of this.pickups) {
      if (pk.collected || pk.kind === 'urn') continue;
      if (Math.hypot(pCx - pk.x, pCy - (pk.y - 0.6)) < 1.25) {
        this.collectPickup(pk);
      }
    }
  }

  private collectPickup(pk: RuntimePickup) {
    if (pk.collected) return;
    pk.collected = true;
    if (!this.snapshot.collectedPickups.includes(pk.id)) {
      this.snapshot.collectedPickups.push(pk.id);
    }

    if (pk.kind === 'urn') {
      this.snapshot.embers += pk.embers;
      this.snapshot.totalEmbersCollected += pk.embers;
      soundEngine.play('pickup');
      this.spawnBurst(pk.x, pk.y - 0.45, 12, '#f59e0b', 'ember', 3.8);
      this.spawnFloatingText(pk.x, pk.y - 1.0, `+${pk.embers}`, '#f59e0b', 0.9);
    } else if (pk.kind === 'shard') {
      this.snapshot.shardsCollected += 1;
      this.stats = computePlayerStats(
        this.snapshot.upgradeSteps,
        this.snapshot.shardsCollected
      );
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 5);
      soundEngine.play('shard');
      this.spawnBurst(pk.x, pk.y - 0.6, 26, '#a855f7', 'spark', 5.0);
      this.spawnFloatingText(
        pk.x,
        pk.y - 1.3,
        'OBSIDIAN SHARD (+5 MAX HP)',
        '#eaf2f1',
        1.1
      );
      this.activeWhisper = {
        speaker: 'The Blade Spirit',
        text: '"An Obsidian Shard... it resonates with the blade."',
        timer: 4.0,
      };
      this.persistCheckpoint();
    } else if (pk.kind === 'chest') {
      this.snapshot.embers += pk.embers;
      this.snapshot.totalEmbersCollected += pk.embers;
      if (pk.charmId && !this.snapshot.unlockedCharms.includes(pk.charmId)) {
        this.snapshot.unlockedCharms.push(pk.charmId);
        // Auto-equip if a charm slot is free for instant gratification
        if (this.snapshot.equippedCharms.length < 2) {
          this.snapshot.equippedCharms.push(pk.charmId);
        }
      }
      soundEngine.play('chest');
      this.spawnBurst(pk.x, pk.y - 0.5, 28, '#f59e0b', 'ember', 5.2);
      this.spawnFloatingText(
        pk.x,
        pk.y - 1.4,
        `${pk.label ?? 'Secret Chest'} (+${pk.embers} Embers)`,
        '#f59e0b',
        1.1
      );
      this.persistCheckpoint();
    }
    this.emitHud();
  }

  // --- Enemy AI ---
  private updateEnemies(dt: number) {
    const p = this.player;
    const pCx = p.x + p.w / 2;
    const pCy = p.y + p.h / 2;

    for (const e of this.enemies) {
      if (e.state === 'dead') continue;
      e.animTime += dt;
      if (e.hurtFlash > 0) e.hurtFlash = Math.max(0, e.hurtFlash - dt);
      if (e.attackCooldown > 0)
        e.attackCooldown = Math.max(0, e.attackCooldown - dt);
      if (e.poiseWindowTimer > 0)
        e.poiseWindowTimer = Math.max(0, e.poiseWindowTimer - dt);

      const eCx = e.x + e.w / 2;
      const eCy = e.y + e.h / 2;
      const dx = pCx - eCx;
      const dy = pCy - eCy;
      const dist = Math.hypot(dx, dy);

      // Sleep off-screen far enemies (performance budget §9.6)
      if (Math.abs(dx) > 26) continue;

      if (e.state === 'stunned') {
        e.vx *= Math.max(0, 1 - dt * 10);
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'chase';
          e.attackCooldown = 0.4;
        }
        this.moveEnemyHorizontally(e, dt);
        continue;
      }

      if (e.type === 'mist_archer') {
        this.updateMistArcher(e, dt, dx, dy, dist);
      } else if (e.type === 'scout') {
        this.updateScout(e, dt, dx, dy, dist);
      } else if (e.type === 'shieldbearer') {
        this.updateShieldbearer(e, dt, dx, dy, dist);
      }
    }
  }

  private updateScout(
    e: RuntimeEnemy,
    dt: number,
    dx: number,
    dy: number,
    dist: number
  ) {
    const cfg = ENEMY_CONFIG.scout;
    const playerAlive = this.player.deathState === 'alive';

    if (e.state === 'patrol') {
      e.vx = e.facing * cfg.speed * 0.45;
      if (e.x <= e.patrolMinX) e.facing = 1;
      if (e.x + e.w >= e.patrolMaxX) e.facing = -1;
      if (playerAlive && dist < e.aggro && Math.abs(dy) < 4.5) {
        e.state = 'chase';
      }
    } else if (e.state === 'chase') {
      if (!playerAlive || dist > e.leash) {
        e.state = 'patrol';
      } else {
        e.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) <= cfg.reach && Math.abs(dy) < 1.8 && e.attackCooldown <= 0) {
          e.state = 'telegraph';
          e.stateTimer = cfg.telegraph;
          e.vx = 0;
          e.hasDealtHit = false;
          soundEngine.play('telegraphYellow');
        } else {
          e.vx = e.facing * cfg.speed;
        }
      }
    } else if (e.state === 'telegraph') {
      e.vx *= Math.max(0, 1 - dt * 12);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'attack';
        e.stateTimer = cfg.active;
        e.vx = e.facing * 7.2;
      }
    } else if (e.state === 'attack') {
      e.stateTimer -= dt;
      if (!e.hasDealtHit) {
        const ax = e.facing === 1 ? e.x + e.w * 0.5 : e.x + e.w * 0.5 - cfg.reach;
        if (
          this.aabbOverlap(
            ax,
            e.y + 0.1,
            cfg.reach,
            e.h - 0.1,
            this.player.x,
            this.player.y,
            this.player.w,
            this.player.h
          )
        ) {
          e.hasDealtHit = true;
          this.hitPlayer({
            damage: cfg.atk,
            knockbackDir: e.facing,
            knockbackTiles: cfg.knockback,
            unblockable: false,
            isHazard: false,
            onDeflected: () => {
              e.state = 'stunned';
              e.stateTimer = 1.0;
            },
          });
        }
      }
      if (e.stateTimer <= 0) {
        e.state = 'recover';
        e.stateTimer = cfg.recover;
        e.vx = 0;
      }
    } else if (e.state === 'recover') {
      e.vx *= Math.max(0, 1 - dt * 10);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'chase';
        e.attackCooldown = 0.45;
      }
    }

    this.moveEnemyHorizontally(e, dt);
  }

  private updateMistArcher(
    e: RuntimeEnemy,
    dt: number,
    dx: number,
    dy: number,
    dist: number
  ) {
    const cfg = ENEMY_CONFIG.mist_archer;
    const playerAlive = this.player.deathState === 'alive';
    e.vx = 0;

    if (e.state === 'patrol' || e.state === 'chase') {
      if (playerAlive && dist < cfg.aggro && Math.abs(dy) < 6.5) {
        e.facing = dx >= 0 ? 1 : -1;
        if (e.attackCooldown <= 0) {
          e.state = 'telegraph';
          e.stateTimer = cfg.telegraph;
          soundEngine.play('telegraphYellow');
        }
      }
    } else if (e.state === 'telegraph') {
      e.facing = dx >= 0 ? 1 : -1;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        // Fire poison arrow aimed toward player
        const aimAngle = Math.atan2(
          this.player.y + this.player.h * 0.45 - (e.y + e.h * 0.42),
          this.player.x + this.player.w * 0.5 - (e.x + e.w * 0.5)
        );
        this.projectiles.push({
          id: this.nextProjId++,
          owner: 'enemy',
          kind: 'arrow',
          x: e.x + e.w * 0.5 + e.facing * 0.4,
          y: e.y + e.h * 0.42,
          vx: Math.cos(aimAngle) * cfg.arrowSpeed,
          vy: Math.sin(aimAngle) * cfg.arrowSpeed,
          damage: cfg.atk,
          poison: true,
          distTraveled: 0,
          maxDist: cfg.range,
          reflected: false,
          rotation: aimAngle,
        });
        soundEngine.play('shuriken');
        e.state = 'recover';
        e.stateTimer = 0.5;
        e.attackCooldown = cfg.interval;
      }
    } else if (e.state === 'recover') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'chase';
      }
    }
  }

  private updateShieldbearer(
    e: RuntimeEnemy,
    dt: number,
    dx: number,
    dy: number,
    dist: number
  ) {
    const cfg = ENEMY_CONFIG.shieldbearer;
    const playerAlive = this.player.deathState === 'alive';

    // Delayed turn logic (§5.2: turns to face player every 1.5s with 0.4s delay)
    if (e.turnCooldown > 0) e.turnCooldown = Math.max(0, e.turnCooldown - dt);
    if (e.pendingTurnFacing !== null) {
      e.pendingTurnTimer -= dt;
      if (e.pendingTurnTimer <= 0) {
        e.facing = e.pendingTurnFacing;
        e.pendingTurnFacing = null;
        e.turnCooldown = cfg.turnInterval;
      }
    }

    if (e.state === 'patrol') {
      e.vx = e.facing * cfg.speed * 0.5;
      if (e.x <= e.patrolMinX) e.facing = 1;
      if (e.x + e.w >= e.patrolMaxX) e.facing = -1;
      if (playerAlive && dist < e.aggro && Math.abs(dy) < 3.5) {
        e.state = 'chase';
      }
    } else if (e.state === 'chase') {
      if (!playerAlive || dist > e.leash) {
        e.state = 'patrol';
      } else {
        const desiredFacing: 1 | -1 = dx >= 0 ? 1 : -1;
        if (
          desiredFacing !== e.facing &&
          e.turnCooldown <= 0 &&
          e.pendingTurnFacing === null
        ) {
          e.pendingTurnFacing = desiredFacing;
          e.pendingTurnTimer = cfg.turnDelay;
        }

        const inFront = desiredFacing === e.facing;
        if (
          inFront &&
          Math.abs(dx) <= cfg.reach &&
          Math.abs(dy) < 1.8 &&
          e.attackCooldown <= 0
        ) {
          e.state = 'telegraph';
          e.stateTimer = cfg.telegraph;
          e.vx = 0;
          e.hasDealtHit = false;
          soundEngine.play('telegraphYellow');
        } else if (inFront && Math.abs(dx) > 1.2) {
          e.vx = e.facing * cfg.speed;
        } else {
          e.vx = 0;
        }
      }
    } else if (e.state === 'telegraph') {
      e.vx = 0;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'attack';
        e.stateTimer = cfg.active;
        e.vx = e.facing * 5.2;
      }
    } else if (e.state === 'attack') {
      e.stateTimer -= dt;
      if (!e.hasDealtHit) {
        const ax = e.facing === 1 ? e.x + e.w * 0.4 : e.x + e.w * 0.6 - cfg.reach;
        if (
          this.aabbOverlap(
            ax,
            e.y,
            cfg.reach,
            e.h,
            this.player.x,
            this.player.y,
            this.player.w,
            this.player.h
          )
        ) {
          e.hasDealtHit = true;
          this.hitPlayer({
            damage: cfg.atk,
            knockbackDir: e.facing,
            knockbackTiles: 2.5,
            unblockable: false,
            isHazard: false,
            onDeflected: () => {
              e.state = 'stunned';
              e.stateTimer = cfg.stunOnDeflect;
              this.spawnFloatingText(
                e.x + e.w / 2,
                e.y - 0.5,
                'SHIELD BROKEN!',
                '#38bdf8',
                1.0
              );
            },
          });
        }
      }
      if (e.stateTimer <= 0) {
        e.state = 'recover';
        e.stateTimer = cfg.recover;
        e.vx = 0;
      }
    } else if (e.state === 'recover') {
      e.vx *= Math.max(0, 1 - dt * 10);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'chase';
        e.attackCooldown = 0.6;
      }
    }

    this.moveEnemyHorizontally(e, dt);
  }

  private moveEnemyHorizontally(e: RuntimeEnemy, dt: number) {
    const nextX = e.x + e.vx * dt;
    // Clamp within patrol platform edges so enemies never walk off ledges
    const minClamp = e.patrolMinX - 1.2;
    const maxClamp = e.patrolMaxX + 1.2 - e.w;
    e.x = Math.max(minClamp, Math.min(maxClamp, nextX));
  }

  // --- Mini-Boss Vanguard Lieutenant Taketsu (§7.1) ---
  private updateBoss(dt: number) {
    const b = this.boss;
    const p = this.player;
    const arena = this.level.bossArena;

    if (b.defeated) {
      if (b.defeatLineTimer > 0) b.defeatLineTimer -= dt;
      return;
    }

    // Trigger arena lock when player steps inside Graveyard Gate
    if (!b.active && p.deathState === 'alive' && p.x >= arena.triggerX) {
      b.active = true;
      this.bossArenaLocked = true;
      soundEngine.play('bossPhase');
      this.addShake(0.35);
      this.activeWhisper = {
        speaker: 'Vanguard Lieutenant Taketsu',
        text: '"Halt, shadow. None pass the Graveyard Gate."',
        timer: 3.4,
      };
      this.emitHud();
    }

    if (!b.active) return;
    b.animTime += dt;
    if (b.hurtFlash > 0) b.hurtFlash = Math.max(0, b.hurtFlash - dt);

    const pCx = p.x + p.w / 2;
    const bCx = b.x + b.w / 2;
    const dx = pCx - bCx;

    if (b.state === 'phase_roar') {
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'idle';
        b.stateTimer = 0.45;
      }
      return;
    }

    if (b.state === 'kneeling') {
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        // Recover slightly if player didn't land the finisher in time
        b.hp = Math.max(b.hp, Math.round(b.maxHp * 0.08));
        b.state = 'idle';
        b.stateTimer = 0.5;
      }
      return;
    }

    if (b.state === 'stunned') {
      b.vx *= Math.max(0, 1 - dt * 10);
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'idle';
        b.stateTimer = 0.4;
      }
      b.x = Math.max(
        arena.leftX + 0.4,
        Math.min(arena.rightX - b.w - 0.4, b.x + b.vx * dt)
      );
      return;
    }

    if (b.state === 'idle') {
      b.vx = 0;
      b.facing = dx >= 0 ? 1 : -1;
      b.stateTimer -= dt;
      if (b.stateTimer <= 0 && p.deathState === 'alive') {
        if (Math.abs(dx) > 5.5 && Math.random() < 0.45) {
          b.state = 'chase';
          b.stateTimer = 1.0;
        } else {
          this.chooseBossAttack(dx);
        }
      }
    } else if (b.state === 'chase') {
      b.facing = dx >= 0 ? 1 : -1;
      b.vx = b.facing * (b.phase === 2 ? TAKETSU_CONFIG.speed * 1.2 : TAKETSU_CONFIG.speed);
      b.stateTimer -= dt;
      if (Math.abs(dx) < 3.4 || b.stateTimer <= 0) {
        this.chooseBossAttack(dx);
      }
    } else if (b.state === 'telegraph') {
      b.vx = 0;
      b.stateTimer -= dt;
      if (b.currentAttack === 'leaping_slam') {
        b.slamTargetX = Math.max(
          arena.leftX + 2.0,
          Math.min(arena.rightX - 2.0, pCx)
        );
      }
      if (b.stateTimer <= 0) {
        b.state = 'attack';
        b.hasDealtHit = false;
        b.comboHitIndex = 0;
        if (b.currentAttack === 'spear_thrust') {
          b.stateTimer = TAKETSU_CONFIG.attacks.spear_thrust.active;
          b.vx = b.facing * 6.5;
          soundEngine.play('slash3');
        } else if (b.currentAttack === 'shield_bash') {
          b.stateTimer = TAKETSU_CONFIG.attacks.shield_bash.active;
          b.vx = b.facing * TAKETSU_CONFIG.attacks.shield_bash.chargeSpeed;
          soundEngine.play('dash');
        } else if (b.currentAttack === 'triple_thrust') {
          b.stateTimer = TAKETSU_CONFIG.attacks.triple_thrust.hitGap;
          b.vx = b.facing * 5.8;
          soundEngine.play('slash2');
        } else if (b.currentAttack === 'leaping_slam') {
          b.stateTimer = TAKETSU_CONFIG.attacks.leaping_slam.active;
          b.slamStartX = b.x;
          soundEngine.play('jump');
        }
      }
    } else if (b.state === 'attack') {
      b.stateTimer -= dt;

      if (b.currentAttack === 'spear_thrust') {
        const atk = TAKETSU_CONFIG.attacks.spear_thrust;
        if (!b.hasDealtHit) {
          const hx = b.facing === 1 ? b.x + b.w * 0.4 : b.x + b.w * 0.6 - atk.reach;
          if (this.aabbOverlap(hx, b.y + 0.2, atk.reach, b.h - 0.3, p.x, p.y, p.w, p.h)) {
            b.hasDealtHit = true;
            this.hitPlayer({
              damage: atk.damage,
              knockbackDir: b.facing,
              knockbackTiles: 2.2,
              unblockable: false,
              isHazard: false,
              onDeflected: () => {
                b.state = 'stunned';
                b.stateTimer = atk.stunOnDeflect;
                this.spawnFloatingText(b.x + b.w / 2, b.y - 0.5, 'PARRIED!', '#38bdf8', 1.1);
              },
            });
          }
        }
        if (b.stateTimer <= 0 && b.state === 'attack') {
          b.state = 'recover';
          b.stateTimer = atk.recover;
          b.vx = 0;
        }
      } else if (b.currentAttack === 'shield_bash') {
        const atk = TAKETSU_CONFIG.attacks.shield_bash;
        if (
          !b.hasDealtHit &&
          this.aabbOverlap(b.x - 0.15, b.y, b.w + 0.3, b.h, p.x, p.y, p.w, p.h)
        ) {
          b.hasDealtHit = true;
          this.hitPlayer({
            damage: atk.damage,
            knockbackDir: b.facing,
            knockbackTiles: 3.0,
            unblockable: false,
            isHazard: false,
            onDeflected: () => {
              b.state = 'stunned';
              b.stateTimer = atk.stunOnDeflect;
              b.vx = 0;
              this.spawnFloatingText(b.x + b.w / 2, b.y - 0.5, 'CHARGE BROKEN!', '#38bdf8', 1.1);
            },
          });
        }
        if (b.stateTimer <= 0 && b.state === 'attack') {
          b.state = 'recover';
          b.stateTimer = atk.recover;
          b.vx = 0;
        }
      } else if (b.currentAttack === 'triple_thrust') {
        const atk = TAKETSU_CONFIG.attacks.triple_thrust;
        if (!b.hasDealtHit) {
          const hx = b.facing === 1 ? b.x + b.w * 0.4 : b.x + b.w * 0.6 - atk.reach;
          if (this.aabbOverlap(hx, b.y + 0.2, atk.reach, b.h - 0.3, p.x, p.y, p.w, p.h)) {
            b.hasDealtHit = true;
            this.hitPlayer({
              damage: atk.damage,
              knockbackDir: b.facing,
              knockbackTiles: 1.8,
              unblockable: false,
              isHazard: false,
              onDeflected: () => {
                b.state = 'stunned';
                b.stateTimer = atk.stunOnDeflect;
                this.spawnFloatingText(b.x + b.w / 2, b.y - 0.5, 'COMBO BROKEN!', '#38bdf8', 1.1);
              },
            });
          }
        }
        if (b.stateTimer <= 0 && b.state === 'attack') {
          b.comboHitIndex += 1;
          if (b.comboHitIndex < 3) {
            b.hasDealtHit = false;
            b.facing = dx >= 0 ? 1 : -1;
            b.vx = b.facing * 5.8;
            b.stateTimer = atk.hitGap;
            soundEngine.play('slash2');
          } else {
            b.state = 'recover';
            b.stateTimer = atk.recover;
            b.vx = 0;
          }
        }
      } else if (b.currentAttack === 'leaping_slam') {
        const atk = TAKETSU_CONFIG.attacks.leaping_slam;
        const progress = 1 - Math.max(0, b.stateTimer) / atk.active;
        const destX = b.slamTargetX - b.w / 2;
        b.x = b.slamStartX + (destX - b.slamStartX) * progress;
        const arcHeight = 4.2 * Math.sin(progress * Math.PI);
        b.y = arena.floorY - b.h - arcHeight;

        if (b.stateTimer <= 0) {
          b.y = arena.floorY - b.h;
          soundEngine.play('bossPhase');
          this.addShake(0.5);
          this.spawnBurst(b.x + b.w / 2, arena.floorY, 24, '#d6312d', 'ember', 6.0);
          // Red unblockable AoE impact!
          const distToImpact = Math.hypot(
            p.x + p.w / 2 - (b.x + b.w / 2),
            p.y + p.h - arena.floorY
          );
          if (distToImpact <= atk.radius) {
            this.hitPlayer({
              damage: atk.damage,
              knockbackDir: p.x + p.w / 2 >= b.x + b.w / 2 ? 1 : -1,
              knockbackTiles: 3.0,
              unblockable: true,
              isHazard: false,
            });
          }
          b.state = 'recover';
          b.stateTimer = atk.recover;
          b.vx = 0;
        }
      }
    } else if (b.state === 'recover') {
      b.vx *= Math.max(0, 1 - dt * 10);
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'idle';
        b.stateTimer = b.phase === 2 ? 0.45 : 0.65;
      }
    }

    if (b.currentAttack !== 'leaping_slam' || b.state !== 'attack') {
      b.x = Math.max(
        arena.leftX + 0.4,
        Math.min(arena.rightX - b.w - 0.4, b.x + b.vx * dt)
      );
      b.y = arena.floorY - b.h;
    }
  }

  private chooseBossAttack(dx: number) {
    const b = this.boss;
    b.facing = dx >= 0 ? 1 : -1;

    const pool: Array<'spear_thrust' | 'shield_bash' | 'triple_thrust' | 'leaping_slam'> =
      b.phase === 1
        ? ['spear_thrust', 'shield_bash']
        : ['spear_thrust', 'shield_bash', 'triple_thrust', 'leaping_slam'];

    // Never repeat the same attack 3x in a row (§7.0)
    const filtered = pool.filter((atk) => {
      const len = b.lastAttacks.length;
      return !(
        len >= 2 &&
        b.lastAttacks[len - 1] === atk &&
        b.lastAttacks[len - 2] === atk
      );
    });

    const chosen = filtered[Math.floor(Math.random() * filtered.length)] ?? pool[0];
    b.currentAttack = chosen;
    b.lastAttacks.push(chosen);
    if (b.lastAttacks.length > 4) b.lastAttacks.shift();

    b.state = 'telegraph';
    b.vx = 0;
    const atkCfg = TAKETSU_CONFIG.attacks[chosen];
    b.stateTimer = atkCfg.telegraph;
    if (atkCfg.color === 'red') {
      soundEngine.play('telegraphRed');
    } else {
      soundEngine.play('telegraphYellow');
    }
  }

  // --- Projectiles (Shuriken & Mist Archer Poison Arrows) ---
  private updateProjectiles(dt: number) {
    const solids = this.getSolidRects(false);
    const remaining: Projectile[] = [];

    for (const pr of this.projectiles) {
      const stepX = pr.vx * dt;
      const stepY = pr.vy * dt;
      pr.x += stepX;
      pr.y += stepY;
      pr.distTraveled += Math.hypot(stepX, stepY);
      if (pr.kind === 'shuriken') pr.rotation += dt * 18;

      if (pr.distTraveled > pr.maxDist) continue;

      // Wall impact
      let hitWall = false;
      for (const r of solids) {
        if (this.aabbOverlap(pr.x - 0.15, pr.y - 0.15, 0.3, 0.3, r.x, r.y, r.w, r.h)) {
          hitWall = true;
          this.spawnBurst(pr.x, pr.y, 4, '#93aba9', 'spark', 2.5);
          break;
        }
      }
      if (hitWall) continue;

      if (pr.owner === 'player') {
        // Check urns
        let hitSomething = false;
        for (const pk of this.pickups) {
          if (pk.collected || pk.kind !== 'urn') continue;
          if (this.aabbOverlap(pr.x - 0.2, pr.y - 0.2, 0.4, 0.4, pk.x - 0.5, pk.y - 0.9, 1.0, 0.9)) {
            this.collectPickup(pk);
            hitSomething = true;
            break;
          }
        }
        if (hitSomething) continue;

        // Check enemies
        for (const e of this.enemies) {
          if (e.state === 'dead') continue;
          if (!this.aabbOverlap(pr.x - 0.2, pr.y - 0.2, 0.4, 0.4, e.x, e.y, e.w, e.h))
            continue;
          const hitDir: 1 | -1 = pr.vx >= 0 ? 1 : -1;
          const hitFromFront =
            (e.facing === 1 && pr.vx < 0) || (e.facing === -1 && pr.vx > 0);
          // Shuriken interrupts Mist Archers (§4.4)
          if (e.type === 'mist_archer' && e.state === 'telegraph') {
            e.state = 'stunned';
            e.stateTimer = 0.7;
            this.spawnFloatingText(e.x + e.w / 2, e.y - 0.5, 'INTERRUPTED', '#38bdf8', 0.9);
          }
          this.damageEnemy(e, pr.damage, 2, hitFromFront, pr.reflected, hitDir);
          hitSomething = true;
          break;
        }
        if (hitSomething) continue;

        // Check Boss
        if (
          this.boss.active &&
          !this.boss.defeated &&
          this.aabbOverlap(
            pr.x - 0.2,
            pr.y - 0.2,
            0.4,
            0.4,
            this.boss.x,
            this.boss.y,
            this.boss.w,
            this.boss.h
          )
        ) {
          this.damageBoss(pr.damage, 2, pr.reflected);
          continue;
        }
      } else {
        // Enemy projectile vs Player
        const p = this.player;
        if (
          p.deathState === 'alive' &&
          this.aabbOverlap(pr.x - 0.2, pr.y - 0.2, 0.4, 0.4, p.x, p.y, p.w, p.h)
        ) {
          let wasDeflected = false;
          this.hitPlayer({
            damage: pr.damage,
            knockbackDir: pr.vx >= 0 ? 1 : -1,
            knockbackTiles: 1.2,
            unblockable: false,
            isHazard: false,
            poison: pr.poison,
            onDeflected: () => {
              wasDeflected = true;
            },
          });
          if (wasDeflected) {
            // Reflect arrow back as friendly-fire projectile!
            pr.owner = 'player';
            pr.reflected = true;
            pr.vx = -pr.vx * 1.85;
            pr.vy = -pr.vy * 1.85;
            pr.damage = 40;
            pr.distTraveled = 0;
            pr.rotation = Math.atan2(pr.vy, pr.vx);
            remaining.push(pr);
            continue;
          }
          if (p.dashTimer > 0 || p.hurtIframes > 0) {
            remaining.push(pr);
            continue;
          }
          continue;
        }
      }

      remaining.push(pr);
    }

    this.projectiles = remaining;
  }

  // --- Particles & Floating Text ---
  private spawnBurst(
    x: number,
    y: number,
    count: number,
    color: string,
    kind: Particle['kind'],
    speed: number
  ) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 140) this.particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag - (kind === 'ember' ? 2.2 : 0.8),
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.6,
        size: kind === 'ash' ? 2.5 + Math.random() * 3.5 : 2 + Math.random() * 2.5,
        color,
        gravity: kind === 'ember' ? -1.8 : kind === 'ash' ? 1.8 : 9.0,
        kind,
      });
    }
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1
  ) {
    this.floatingTexts.push({
      x,
      y,
      vy: -1.6,
      text,
      color,
      life: 0.85,
      maxLife: 0.85,
      scale,
    });
  }

  private updateParticles(dt: number) {
    // Ambient burning home fire embers when near start
    if (this.cameraX < 18 && Math.random() < 0.35) {
      this.particles.push({
        x: 1 + Math.random() * 8,
        y: 17.5 - Math.random() * 2.5,
        vx: 0.6 + Math.random() * 1.0,
        vy: -2.2 - Math.random() * 1.8,
        life: 0.9 + Math.random() * 0.6,
        maxLife: 1.5,
        size: 2.2 + Math.random() * 2.4,
        color: Math.random() < 0.5 ? '#f59e0b' : '#d6312d',
        gravity: -0.6,
        kind: 'ember',
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += pt.gravity * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].alpha -= dt * 3.4;
      if (this.afterimages[i].alpha <= 0) this.afterimages.splice(i, 1);
    }
  }

  // --- Camera (§4.7) ---
  private snapCameraToPlayer() {
    const viewW = 24;
    const viewH = 13.5;
    this.cameraX = Math.max(
      0,
      Math.min(this.level.width - viewW, this.player.x - viewW * 0.38)
    );
    this.cameraY = Math.max(
      0,
      Math.min(this.level.height - viewH, this.player.y - viewH * 0.58)
    );
  }

  private updateCamera(dt: number) {
    const viewW = 24;
    const viewH = 13.5;
    let targetX: number;
    let targetY: number;

    if (this.bossArenaLocked && !this.exitGateOpen) {
      const arena = this.level.bossArena;
      const arenaMid = (arena.leftX + arena.rightX) / 2;
      targetX = arenaMid - viewW / 2;
      targetY = arena.floorY - viewH + 2.4;
    } else {
      const lookAhead = this.player.facing * 2.2;
      targetX = this.player.x + this.player.w / 2 + lookAhead - viewW * 0.45;
      targetY = this.player.y + this.player.h / 2 - viewH * 0.56;
    }

    targetX = Math.max(0, Math.min(this.level.width - viewW, targetX));
    targetY = Math.max(1.0, Math.min(this.level.height - viewH, targetY));

    const smooth = 1 - Math.exp(-dt / 0.14);
    this.cameraX += (targetX - this.cameraX) * smooth;
    this.cameraY += (targetY - this.cameraY) * smooth;
  }

  private completeAct() {
    if (this.actCompleted) return;
    this.actCompleted = true;

    const breakdown = calculateActScore({
      enemiesScore: this.snapshot.combatScore,
      deflectCount: this.snapshot.deflectCount,
      totalEmbersCollected: this.snapshot.totalEmbersCollected,
      shardsFound: this.snapshot.shardsCollected,
      chestFound: this.snapshot.collectedPickups.includes('chest_a1'),
      elapsedSec: this.snapshot.elapsedSec,
      deaths: this.snapshot.deaths,
      enemiesDefeated: this.snapshot.enemiesDefeated,
      previousBestScore: this.previousBestScore,
    });

    this.callbacks.onActComplete(breakdown);
  }

  private persistCheckpoint() {
    saveCheckpoint(this.snapshot);
    this.callbacks.onSnapshotSaved({ ...this.snapshot });
  }

  private getNearLantern(): LanternDef | null {
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    for (const l of this.level.lanterns) {
      if (
        this.snapshot.litLanternIds.includes(l.id) &&
        Math.hypot(pCx - l.x, pCy - (l.y - 1.0)) < 2.1
      ) {
        return l;
      }
    }
    return null;
  }

  private getActiveHint(): { title: string; text: string } | null {
    const pCx = this.player.x + this.player.w / 2;
    const pCy = this.player.y + this.player.h / 2;
    for (const h of this.level.hints) {
      if (pCx >= h.x && pCx <= h.x + h.w && pCy >= h.y && pCy <= h.y + h.h) {
        return { title: h.title, text: h.text };
      }
    }
    return null;
  }

  private getLiveScore(): number {
    const chestFound = this.snapshot.collectedPickups.includes('chest_a1');
    return (
      this.snapshot.combatScore +
      this.snapshot.deflectCount * 150 +
      this.snapshot.totalEmbersCollected * 2 +
      this.snapshot.shardsCollected * 500 +
      (chestFound ? 500 : 0) +
      (this.boss.defeated ? TAKETSU_CONFIG.score : 0)
    );
  }

  public emitHud() {
    this.callbacks.onHudUpdate({
      hp: Math.ceil(this.player.hp),
      maxHp: this.stats.maxHp,
      sp: Math.floor(this.player.sp),
      maxSp: this.stats.maxSp,
      poisonTimer: this.player.poisonTimer,
      embers: this.snapshot.embers,
      shards: this.snapshot.shardsCollected,
      totalShardsInAct: 1,
      score: this.getLiveScore(),
      deaths: this.snapshot.deaths,
      deflectCount: this.snapshot.deflectCount,
      elapsedSec: this.snapshot.elapsedSec,
      comboCount: this.comboCount,
      playerX: this.player.x,
      levelWidth: this.level.width,
      currentZone: getZoneLabel(this.player.x),
      cooldowns: {
        dash: this.player.dashCooldown,
        dashMax: this.stats.dashCooldown,
        shuriken: this.player.shurikenCooldown,
        shurikenMax: PLAYER_CONFIG.abilities.shuriken.cooldown,
        deflect: this.player.deflectCooldown,
        deflectMax: PLAYER_CONFIG.abilities.deflect.cooldown,
      },
      nearLantern: this.getNearLantern(),
      activeWhisper: this.activeWhisper ? { ...this.activeWhisper } : null,
      activeHint: this.getActiveHint(),
      boss: {
        active: this.boss.active && !this.boss.defeated,
        name: TAKETSU_CONFIG.name,
        title: TAKETSU_CONFIG.title,
        hp: Math.ceil(this.boss.hp),
        maxHp: this.boss.maxHp,
        phase: this.boss.phase,
        finisherReady: this.boss.state === 'kneeling',
        defeated: this.boss.defeated,
        defeatLine: this.boss.defeated ? TAKETSU_CONFIG.defeatLine : null,
      },
      equippedCharms: [...this.snapshot.equippedCharms],
      respawning: this.player.deathState !== 'alive',
    });
  }

  private aabbOverlap(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ): boolean {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  public getTilePixelScale(canvasWidth: number): number {
    return canvasWidth / 24;
  }

  public getTileSize(): number {
    return TILE_SIZE;
  }
}
