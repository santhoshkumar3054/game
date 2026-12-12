# KUROGANE: THE UNBROKEN SHADOW
## Architecture, Story & Stats Report — v1.1 (Production Edition)

> **Supersedes GDD v1.0 wherever they conflict.** This is the single source of truth for the AI agent / team.
> If code and this document disagree, **this document wins**. If this document is silent, pick the simplest option, and log it in `DECISIONS.md`.

---

## 0. How to Use This Document

### 0.1 Audience
- **AI coding agents** (OpenCode, Claude Code, etc.): never load the whole file. Use the **task → section map** below.
- **Human team** (designer, artist, audio, writer): read §1–§3, then your own sections.

### 0.2 Task → Section Map (what to give the AI per task)

| Task | Give the AI these sections | Do NOT give |
|---|---|---|
| M0 Project setup | §9, §12 | Story, levels |
| M1 Player movement | §4.1, §4.2, §9, §10.1 | Story, enemies |
| M2 Death & checkpoints | §4.6, §9 | Story, enemies |
| M3 Combat & abilities | §4.3, §4.4, §10.1 | Story, levels |
| M4 Enemies | §4.3, §5, §10.2 | Story |
| M5 Hazards | §6, §10.3 | Story |
| M6 Level loader | §8.0, §9, §10.5 | Story |
| M7 Level 1 | §8.1 (+ §5/§6 as needed) | Other levels |
| M8 Boss framework | §7.0, §7.1 | Story |
| M9–M11 Levels 2, 3, 4 | the matching §8.x | Other levels |
| M12 Progression & UI | §4.5, §4.8 | Story |
| M13 Story & cutscenes | §3 only | Everything else |
| M14 Art/audio/polish | §14 | Story |

### 0.3 Golden Rules for the AI
1. **One milestone per session.** Finish, test, commit, stop.
2. **Numbers live in `/data/*.json`.** Never hardcode stats, damage, timings.
3. **Placeholders first.** Coloured rectangles and free sounds until M14.
4. **Every feature gets a test scene** in `/scenes/test/`.
5. **Never invent mechanics.** If something is missing, ask or log it in `DECISIONS.md`.
6. **Story is data, not code.** Dialogue, whispers and cutscenes load from `/data/story/*.json`.

---

## 1. Vision

### 1.1 Pitch
*Kurogane*, a retired shadow warrior, is torn from his quiet life when Lord Kageyama kidnaps his sister Sora. Bound to a mysterious blade spirit that refuses to let him die, Kurogane fights through four deadly gauntlets, instantly reborn at crimson Soul Lanterns each time he falls, to reach the Obsidian Spire and bring her home.

### 1.2 Design Pillars
| Pillar | Meaning in practice |
|---|---|
| **Fast & fair** | Death costs under 1 second. No loading, no lost progress. Frustration is the enemy. |
| **Readable danger** | Every hazard and attack telegraphs ≥ 0.5 s. Red = unblockable / lethal. |
| **Skill over stats** | Upgrades help, but parrying, dashing and timing win fights. |
| **Short, intense levels** | 8–12 minutes per level for a first-time player. |
| **Mystery** | A voice in the blade. Lanterns whisper. The ending reframes everything. |

### 1.3 Scope
- **In scope (v1):** 4 levels, 3 mini-bosses, 1 final boss, 6 regular enemies + variants, ~17 hazard types, upgrades, charms, shards, cutscenes (still-image + text), PC (Windows/Linux), keyboard + gamepad.
- **Out of scope (v1):** multiplayer, procedural levels, voice acting, mobile build, localisation, online leaderboards.

### 1.4 Reference Feel
*Ninja Arashi*: responsive, momentum-forward platforming with lethal traps and short fights. Feel is defined by the **numbers in §4.2**, not by adjectives.

---

## 2. Decision Log (conflicts in v1.0 resolved)

| ID | Problem found | Decision |
|---|---|---|
| D-01 | GDD said **1 continuous level, 4 zones**; maps show **3 separate levels** + "Act 4: Obsidian Spire". | **4 levels (Acts 1–4).** Acts 1–3 = the maps. Act 4 = Obsidian Spire (GDD Zones 3–4: ascent + rooftop altar). |
| D-02 | Engine unspecified. | **Godot 4.x, GDScript.** Renderer: *Compatibility* (runs on integrated GPUs). |
| D-03 | No world scale. | **1 tile = 64 px.** Base resolution **1920×1080**, stretch mode `canvas_items`, aspect `keep`. All design values below are in **tiles**. |
| D-04 | GDD: 3 shards; maps: 4 shards (L1:1, L2:2, L3:1). | **4 shards.** Each gives **+5 Max HP**; collecting all 4 gives a **+5 bonus** (total **+25**, matching GDD). |
| D-05 | Ability unlock schedule unclear. | Start: Slash, Double Jump, Wall-Cling/Jump, Wraith Dash, Shuriken, Deflect. **Ash Veil** unlocks at Act 2 start, **Eclipse Sever** at Act 3 start, **Phantom Tempest** at Act 3 Lantern 2. Controlled by `unlock_flags` in `player.json`. |
| D-06 | Enemy DEF formula undefined (flat DEF 15 would make Shieldbearer unkillable). | **Player DEF = flat reduction** (per GDD). **Enemy DEF = % mitigation = DEF × 2 %** (cap 60 %). |
| D-07 | Ash Veil vs. instant-kill hazards. | Veil i-frames **negate** all damage and instant-kill events while active. If the player is still overlapping a lethal hazard when Veil ends, they die. **Falling out of the world always kills.** |
| D-08 | What resets on death? | **Enemies after the last lantern respawn; enemies before it stay dead. Pickups (embers, shards, chests) persist.** Bosses reset fully. |
| D-09 | Death penalty? | **None.** No ember loss. SP resets to 50 % of max on revive. |
| D-10 | Where to upgrade? | Only at **Soul Lanterns** (interact key). |
| D-11 | Boss flow. | Lantern → arena door locks behind the player → boss dies → door opens + level complete. |
| D-12 | Platforms / input. | PC first. Input goes through Godot's **Input Map** actions only, so touch can be added later. |
| D-13 | Art. | Placeholders until M14. Level map images are **mood references only**, never coordinates. |
| D-14 | Story delivery cost. | **Lantern whispers + 7 still-image cutscenes.** No animation. |
| D-15 | Swinging chains (Level 2). | v1 = **swinging platforms** (ride them). The "grab and release" mechanic is **deferred**. |
| D-16 | Charms. | **2 charm slots**, equipped at lanterns. **No required path may need a charm.** |
| D-17 | Difficulty. | Single difficulty. Assist options (slower hazards, extra HP) are post-v1. |
| D-18 | Eclipse Sever "screen-wide". | Horizontal dash up to **14 tiles** (visible width) along facing, hits everything in line. |

---

## 3. Story Bible

> **Spoiler discipline:** the twist (§3.6) is given only to narrative tasks. Gameplay code never needs it.

### 3.1 Characters

| Name | Role | Notes |
|---|---|---|
| **Kurogane** | Hero | Retired shadow warrior. Quiet, dry, protective. Wields twin blades (buried, then dug up). |
| **Sora** | Younger sister | Warm, stubborn. Her blood is a "key". Appears in intro and ending only. |
| **Lord Kageyama** | Final boss | Commander of the Iron Legion. Cold, patient. Claims to open the Shadow Gate. |
| **The Voice** (Blade Spirit) | Companion / antagonist-in-waiting | Speaks only through lantern whispers. Calm, encouraging, always slightly too interested in the gate. |
| **Taketsu** | Mini-boss, Act 1 | *Vanguard Lieutenant.* Loyal, brutal, speaks in orders. |
| **Gorai** | Mini-boss, Act 2 | *Forge Warden.* Forges obsidian chains. Proud of his craft. |
| **Abbot Renkai** | Boss, Act 3 | *Corrupted Abbot.* Once guardian of the monastery. Drops the biggest hint. |
| **Iron Legion** | Faction | Kageyama's army: scouts, guards, archers, shieldbearers, shadow guards. |

### 3.2 World & Lore (for writers only)
- The **Shadow Gate** is not a door to power. It is a **prison seal** held by obsidian fragments and the blood of a guardian line (Sora's).
- The Iron Legion forges **obsidian chains** (Act 2) to reinforce the seal.
- The monks of the Ashen Monastery were the seal's keepers; Kageyama's army corrupted them (Act 3).
- The **blade spirit** is the prisoner. It wants the gate opened. It chose Kurogane because he is the sibling of the key.
- **Obsidian shards** are seal fragments. Collecting them strengthens Kurogane *and the spirit* (see §3.7 optional variant).

### 3.3 Act-by-Act Story Beats

| Act | Level | Story beat | Boss line (on defeat) |
|---|---|---|---|
| **Prologue** | — | Peaceful mountain home. Night. Kageyama's army attacks. Sora is taken. Kurogane is struck down. His buried blades awaken a spirit that binds to his soul. | — |
| **1** | Bamboo Graveyard | Kurogane crawls from his burning home and follows the Legion's trail. He learns the lanterns bring him back. Vanguard Lieutenant Taketsu guards the Graveyard Gate. | **Taketsu:** *"The Lord said you'd come. He said you'd never reach the Spire."* |
| **2** | Sunken Forge | The Legion forges **obsidian chains** deep underground. Kurogane notices the chains are shaped for a *seal*, not a weapon. Forge Warden Gorai blocks the blast doors. | **Gorai:** *"These chains... hold something in. Not out. Not that you'd understand."* |
| **3** | Ashen Monastery | A snow-buried monastery. The monks are corrupted. Abbot Renkai blocks the summit gate and recognises the blade. | **Renkai:** *"The Gate was never meant to open, child. Ask your blade what it wants."* |
| **4** | Obsidian Spire | The final ascent. Sora is bound at the rooftop altar. Kageyama fights Kurogane. | **Kageyama:** *"Fool... you think I was trying to open the Shadow Gate? I was trying to keep **him** locked inside."* |
| **Epilogue** | — | Sora freed. The Gate's symbol burns onto Kurogane's palm. A dark voice calls his name from the sky. "To be continued in Version 2." | — |

### 3.4 Cutscene List (still images + text, skippable)

| ID | When | Content | Assets needed |
|---|---|---|---|
| **C0** | New game | Village at night, attack, Sora taken, Kurogane falls, blades glow. | 4 stills |
| **C1** | Act 2 start | Lift descent. Spirit whispers "Another power wakes: Ash Veil." | 2 stills |
| **C2** | Act 3 start | Snowy pass. Eclipse Sever unlocked. | 2 stills |
| **C3** | Act 4 start | The Spire looms. Abbot's warning echoes. | 2 stills |
| **C4** | Pre-Kageyama | Sora bound in a circle of obsidian. Kageyama turns. | 2 stills |
| **C5** | Post-boss | Kageyama's dying line, Sora freed. | 3 stills |
| **C6** | Epilogue | Palm symbol burns, dark voice. Title card "To Be Continued". | 3 stills |

### 3.5 Lantern Whispers (the Voice)
Shown as 1–2 lines of text when a **new lantern is lit** for the first time. Tone: warm, supportive, quietly wrong in hindsight.

| Lantern | Whisper |
|---|---|
| A1-L1 | "Rise. I will not let you end here." |
| A1-L2 | "Good. Your hands remember the blades." |
| A1-L3 | "Keep going. We are closer than you think." |
| A2-L1 | "The forge is deep. Doesn't it feel like a cage?" |
| A2-L2 | "Take the shards, if you find them. They make us stronger." |
| A2-L3 | "Sora is alive. I can feel it." |
| A3-L1 | "Cold. But I do not feel cold. Do you?" |
| A3-L2 | "The monks kept something here. Something old." |
| A3-L3 | "The Abbot will talk. Do not listen to him." |
| A4-L1 | "The Gate is near. I can almost hear it breathing." |
| A4-L2 | "Whatever he says, finish it. For Sora." |

### 3.6 The Twist (narrative-task only)
When Kageyama dies, his last words recast the Gate as a prison. The blade's glow turns from blue-white to crimson-black, the Gate's symbol burns into Kurogane's palm, and a voice (the same as the Voice, now *unfiltered*) says his name. **The spirit never wanted to save Sora. It needed Kurogane to reach the gate.**

### 3.7 Optional Variant (post-M13)
If the player collected **all 4 shards**, the symbol on Kurogane's palm in C6 glows brighter. Cosmetic only.

### 3.8 Tone Guide
- Short lines. Max 20 words per dialogue box.
- No exposition dumps. Foreshadow, don't explain.
- Kurogane speaks rarely. The Voice speaks more as the game goes on.
- Dark but not grimdark: Sora's warmth is the emotional anchor.

---

## 4. Core Systems

### 4.1 World Units & Level-Design Limits
- 1 tile = **64 px**. Player hitbox: **0.7 × 1.6 tiles**. Visible area: **30 × 17 tiles**.
- All values below are tiles or seconds unless stated.

**Traversal limits (level designers and AI must obey these):**

| Move | Clears (max) | Safe design limit |
|---|---|---|
| Single jump | gap 6 tiles, height 3.5 | gap **5**, height **3** |
| Double jump | gap ~11, height 6.3 | gap **9**, height **5.5** |
| Ground Wraith Dash | 6 tiles | gap **7** only if combined with a jump |
| Double jump + dash | gap ~14 | gap **12** (Act 1 chasm uses 9) |
| Wall-jump | climbs vertical shafts ≥ 2 tiles wide | shaft height ≤ 14 |

### 4.2 Player Controller

**Values at AGI 10 (base).** AGI scaling is shown at the right.

| Parameter | Value | AGI scaling |
|---|---|---|
| Run speed | 8.0 tiles/s | `6.0 + 0.2 × AGI` |
| Ground accel / decel | 0.08 s / 0.06 s | — |
| Air control | 85 % of ground | — |
| Jump height (1st) | 3.5 tiles | `3.0 + 0.05 × AGI` |
| Jump apex time | 0.38 s | — |
| Double jump height | 2.8 tiles | — |
| Gravity | derived: `g = 2h / t²` | — |
| Variable jump | release early → vy × 0.45 | — |
| Max fall speed | 14 tiles/s | — |
| Coyote time | 0.10 s | — |
| Jump buffer | 0.12 s | — |
| Wall slide speed | 2 tiles/s | — |
| Wall cling | holds still 0.6 s, then slides | — |
| Wall-jump | 7 tiles/s away, ~3.2 tiles up; input lock 0.15 s | — |
| Wraith Dash | 6 tiles in 0.18 s | cooldown `1.4 − 0.04 × AGI` s |
| Dash reset | on landing or wall touch | — |

**Player state machine**

```
Idle ⇄ Run → Jump → Fall → (Land)
Jump/Fall → DoubleJump → Fall
Fall → WallCling → WallSlide → WallJump → Jump
Any → Dash → (Fall/Idle)
Any → Attack1 → Attack2 → Attack3
Any → Deflect | AshVeil | Shuriken | Eclipse | Tempest
Any → Hurt → (return)
Any → Dead → Respawn
```

Rule: **one state owner** (`PlayerStateMachine`). No state may change velocity outside its own `physics_update()`.

### 4.3 Combat Rules

**Damage formulas**

```
player_hit_damage   = base_hit × (player.ATK / 20)
damage_to_enemy     = max(1, player_hit_damage × (1 − min(0.6, enemy.DEF × 0.02)))
damage_to_player    = max(1, enemy_attack − player.DEF)
armor_piercing hit  = ignores enemy.DEF
poison              = 5 dmg/s for 3 s; re-hit refreshes duration, does NOT stack
```

**Other rules**
- **Hitstop:** 0.05 s on hit (0.08 s on Deflect, 0.12 s on boss phase-change hit).
- **Player i-frames after being hit:** 0.8 s (blinking). Instant-kill hazards ignore i-frames.
- **Knockback:** light 1.5 tiles, heavy 3 tiles; bosses are immune except to finishers.
- **Enemy stagger:** poise = 30 % of max HP per 3 s window; exceeding it staggers 1.0 s.
- **SP gain:** +4 per melee hit (+6 on hit 3), +20 on a successful Deflect. SP does **not** regenerate passively.
- **Friendly fire:** reflected arrows can hurt enemies. Enemy attacks never hurt other enemies.
- **Telegraph colours:** yellow = normal, **red = unblockable** (Veil/dash/jump only).

### 4.4 Abilities (full numbers)

| Ability | Input | Cost | Cooldown | Damage | Details |
|---|---|---|---|---|---|
| **Twin Blade Slash** | Attack | 0 | — | 20 / 20 / 35 (× ATK/20) | Range 1.6 tiles. Combo window 0.45 s. Hit 3 recovery longer (0.25 s). Works in air. Moves at 60 % speed while attacking on the ground. |
| **Wraith Dash** | Dash | 0 | `1.4 − 0.04×AGI` s | **2 × ATK** to each enemy passed (once) | 6 tiles, 0.18 s, ignores gravity, i-frames vs. damage (not vs. hazards). One air dash until reset. |
| **Obsidian Shuriken** | Shuriken | 0 | 0.4 s | 12 × (ATK/20) | Speed 14 tiles/s, range 10, max 3 on screen. Triggers switches. Interrupts archers. |
| **Steel Deflect** | Deflect | 0 | 0.5 s whiff-recovery 0.35 s | — | **0.2 s window.** Negates 100 %, reflects projectiles, +20 SP, stuns Shieldbearer bash. Cannot stop **red** attacks or hazards. |
| **Ash Veil** | Veil | 15 SP | 3 s | — | 1.5 s invisibility + i-frames, phases through enemies and traps (see D-07). Can move but not attack. |
| **Eclipse Sever** | Special 1 | 50 SP | 6 s | **120 armor-piercing** (flat) | Up to 14-tile horizontal dash, hits everything in line, 0.35 s invulnerable, crimson lightning. |
| **Phantom Tempest** | Special 2 | 40 SP | 8 s | 8 × **25** AoE (radius 1.5) | Airborne only. Leaps up 2.5 tiles, hovers 1.2 s, rains 8 shurikens in a fan. |

### 4.5 Stats & Progression

| Stat | Base | Max | Per upgrade step (10 steps) |
|---|---|---|---|
| HP | 100 | 250 | +15 |
| ATK | 20 | 55 | 23, 27, 30, 34, 37, 41, 44, 48, 51, 55 |
| DEF | 5 | 25 | +2 |
| SP | 100 | 200 | +10 |
| AGI | 10 | 18 | +0.8 |

- **Upgrade cost:** `30 + 12 × (total steps already bought)` Soul Embers. Total steps possible: 50.
- **Expected v1 outcome:** ~2,000 embers collected → about **16 steps**. Maxing everything is a **New Game+ goal**.
- **Shards:** +5 Max HP each, applied on pickup, beyond the 250 cap. Collecting all 4 gives +5 more.
- **Charms (2 slots):**

| Charm | Effect | Location |
|---|---|---|
| **Vampire Fang** | +10 HP per enemy kill | Act 1 secret chest |
| **Wind Feather** | +1 mid-air jump (3rd jump) | Act 2 secret cave |
| *(Ancient Scroll)* | Lore item, +100 embers, unlocks a codex entry | Act 3 secret chest |

**Ember drop table**

| Source | Embers |
|---|---|
| Scout / Forge Worker / Monk Scout | 5 |
| Archer / Forge Guard | 8 |
| Shieldbearer | 20 |
| Shadow Guard | 35 |
| Mini-boss | 100 |
| Boss | 200 |
| Urn (breakable) | 3–10 |

### 4.6 Death, Checkpoints, Save

**Death triggers:** HP ≤ 0, instant-kill hazard, falling below the level's kill-Y.

**Death sequence (≤ 0.8 s total):**
1. Freeze 0.15 s, player dissolves to ash (0.25 s).
2. Teleport to last lit lantern, reform (0.3 s), HP = max, SP = 50 % max.
3. Reset enemies, hazards and projectiles **after** that lantern.

**Soul Lantern:**
- Lights on trigger overlap (no button). Crimson flame, whisper (first time only).
- **Interact** button at a lit lantern → opens upgrade / charm menu.
- Saves a `CheckpointSnapshot` (stats, embers, pickups, killed-enemy IDs, charms, unlocked flags) to disk.

### 4.7 Camera
- Follows player with horizontal look-ahead 2 tiles, vertical dead-zone 1.5 tiles.
- Smoothing 0.15 s. Clamped to level bounds. Locks to arena rect during boss fights.
- Screen shake (trauma-based), max 0.4 s, capped; settings toggle to disable.

### 4.8 Controls (Input Map actions)

| Action | Keyboard | Gamepad |
|---|---|---|
| Move | A / D (or ←/→) | Left stick / D-pad |
| Jump | Space | A / Cross |
| Attack | J | X / Square |
| Dash | K / L-Shift | B / Circle |
| Shuriken | L | Y / Triangle |
| Deflect | U | RB |
| Ash Veil | I | LB |
| Eclipse Sever | O | RT |
| Phantom Tempest | P | LT |
| Interact | E | A (at lantern) |
| Pause | Esc | Start |

### 4.9 HUD
- Top-left: HP bar (red), SP bar (blue). Top-right: Soul Embers, shards (x/4).
- Bottom-left: ability icons with cooldown sweep. No minimap.
- Boss: wide HP bar at the bottom with phase tick marks.

---

## 5. Enemies

### 5.0 Base Enemy AI
States: `Idle → Patrol → Alert → Chase → Telegraph → Attack → Recover → Stunned → Dead`.
All enemies share: aggro range, leash distance (give up at 1.5 × aggro), edge detection (never walk off platforms unless designed), knockback, stagger, drop table. **Every attack has a telegraph ≥ 0.5 s** (except Scout lunge: 0.35 s because it is a weak enemy).

### 5.1 Stat Blocks

| Enemy | HP | ATK | DEF | Speed | Aggro | Appears |
|---|---|---|---|---|---|---|
| **Iron Legion Scout** | 40 | 20 | 0 | 5 t/s | 9 | A1, A2 |
| **Forge Guard** *(spear)* | 50 | 22 | 3 | 4 t/s | 8 | A2 |
| **Forge Worker** *(hammer)* | 35 | 28 | 0 | 2.5 t/s | 6 | A2 |
| **Mist Archer** | 30 | 25 | 0 | stationary | 12 | A1, A2, A3, A4 |
| **Ironclad Shieldbearer** | 120 | 35 | 15 | 2.5 t/s | 8 | A1, A2, A4 |
| **Shadow Guard (Elite)** | 160 | 45 | 10 | 5 t/s + teleport | 12 | A3, A4 |
| **Corrupted Monk Scout** | 45 | 22 | 0 | 6 t/s | 10 | A3 |

### 5.2 Behaviour & Counter

| Enemy | Attack data | Counter |
|---|---|---|
| **Scout** | Lunge: telegraph 0.35 s, active 0.15 s, recover 0.5 s, 20 dmg, 1.5 tiles knockback. | 2 slashes (40 dmg) or 1 Wraith Dash. |
| **Forge Guard** | Spear thrust, reach **2.4 tiles**, telegraph 0.5 s, 22 dmg. | Dash through, or jump the thrust. |
| **Forge Worker** | Overhead hammer, telegraph 0.8 s, 28 dmg, small shockwave 1.5 tiles. | Slow; kite and slash. |
| **Mist Archer** | Poison arrow: telegraph 0.6 s (glint + line), speed 9 t/s, fire interval 2.2 s, range 12. 25 dmg + 5/s poison 3 s. | Shuriken (interrupts), Deflect (reflects), break line of sight. |
| **Shieldbearer** | Blocks **all frontal damage** (120° front arc, incl. shuriken). Shield bash: telegraph 0.7 s, 35 dmg. Turns to face player every 1.5 s with a 0.4 s turn delay. | Hit from **behind or directly above**. Deflect on the bash = 1.5 s stun, shield drops. Eclipse Sever ignores the shield. |
| **Shadow Guard** | Teleports behind player (cooldown 4 s): vanish 0.3 s → red flicker telegraph 0.35 s → reappear 1.5 tiles behind. Then 2-hit slash, 45 dmg each, 0.25 s apart. | Deflect either hit, or Ash Veil, or dash away on the flicker. |
| **Monk Scout** | Leap attack (telegraph 0.5 s) + staff sweep (reach 2 tiles, telegraph 0.5 s), 22 dmg. | Jump under the leap, slash on recovery. |

### 5.3 Encounter Budget (per level)
- Max **6** enemies awake at once. Max **2** ranged at once.
- Never place an archer and a Shieldbearer covering the same platform without a safe pocket.
- First appearance of any enemy = **solo, on flat ground, with a clear escape**.

---

## 6. Hazards

**Rule:** every active hazard has a **telegraph ≥ 0.5 s** and a **learnable pattern**. Lethal hazards are visually marked (red glow / spikes).

| Hazard | Levels | Effect | Pattern / Telegraph | Counter |
|---|---|---|---|---|
| **Spike Pit** | A1–A4 | Instant kill | Static | Jump / dash |
| **Ice Spikes** | A3 | Instant kill | Static | Jump |
| **Crushing Iron Piston** | A2, A4 | Instant kill beneath; 30 shockwave dmg nearby | Cycle 3 s: rise 1.2 / hover 0.5 / slam 0.3 / rest 1.0. Warning: yellow stripes flash 0.5 s | Time the sprint, Ash Veil |
| **Tripwire Poison Dart** | A4 (optional A2) | 25 dmg + 5/s poison 3 s | Trigger on tripwire | Jump over wire, Ash Veil |
| **Abyssal Beam** | A4 | **60 dmg/s**, ignores DEF | Pulse: 2 s on / 2 s off, 0.5 s warning flicker | Time it, wall-jump over, Veil |
| **Swinging Spiked Mace** | A1 | 40 dmg + 2-tile knockback | Pendulum period 2.4 s | Time the pass, dash |
| **Swinging Axe** | A1, A3 | 45 dmg + 2-tile knockback | Pendulum period 2.8 s | Time the pass, dash |
| **Collapsing Bridge Plank** | A1, A3 | Falls after 0.5 s of contact | Cracks + dust | Keep moving |
| **Spinning Saw Blade** | A3 (bell tower) | 30 dmg per hit, 0.5 s re-hit | Moves on a rail, 3 t/s | Jump / dash |
| **Lava Pool** | A2 | Instant kill | Static | Jump / dash |
| **Molten Fall** | A2 | 40 dmg/s, ignores DEF | Always on | Avoid, Veil |
| **Lava Geyser** | A2 | 50 dmg + launch 3 tiles up | Cycle 3.5 s: rumble 0.8 s warning, erupt 1.0 s | Wait for rest |
| **Steam Vent** | A2 | 20 dmg burst | 2 s on / 2 s off, 0.5 s hiss warning | Time it |
| **Conveyor Belt** | A2 | Moves player 3 tiles/s | Constant; reverses on some belts | Adapt |
| **Gear Platform** | A2 | Rides (rotating) | Constant | Ride / time |
| **Swinging Chain Platform** | A2 | Rideable platform | Period 3 s (see D-15) | Time jump |
| **Wind Zone (gale)** | A3 | Horizontal push 4 t/s² | 2 s on / 2 s off, ribbon + snow particles | Dash/jump through, lean |
| **Ice Surface** | A3 | Friction × 0.15 | Visual shimmer | Adapt, short hops |
| **Icicle** | A3 | 35 dmg | Shakes 0.6 s, then falls | Move out |

---

## 7. Bosses

### 7.0 Boss Framework
- **Arena:** locked rect (camera + invisible walls + door). Pillar/ledge layout per boss.
- **Phases by HP %:** phase change triggers a 1.5 s invulnerable cutscene beat (screen flash + roar), clears projectiles, heals 0.
- **HP bar** with phase ticks. **No i-frame abuse:** boss damage events scale by 1.0 only when the player is not in Veil.
- **Attack selection:** weighted random, **never the same attack 3× in a row**, minimum 0.6 s idle between attacks in phase 1.
- **Telegraph colours:** yellow normal, red unblockable.
- **Finisher:** at < 5 % HP the boss kneels for 2 s; one hit finishes (triggers cutscene or death anim).
- **Reset:** on player death, boss resets to full HP and phase 1.
- Target fight length: mini-boss 1.5–2.5 min, boss 3–5 min.

### 7.1 Mini-Boss: Vanguard Lieutenant "Taketsu" (Act 1)
HP **400** · ATK 35–45 · DEF 8 · Phases: 2 (at 50 %)
| Attack | Telegraph | Dmg | Colour | Counter |
|---|---|---|---|---|
| Spear thrust | 0.6 s | 35 | yellow | Deflect (stun 1.5 s), dash through |
| Shield bash charge | 0.8 s (shield glows) | 40 | yellow | Jump over, Deflect |
| *Phase 2:* Triple thrust | 0.5 s then rapid | 3 × 35 | yellow | Deflect first, then dash |
| *Phase 2:* Leaping slam | 0.9 s | 45 | **red** | Dash/Veil out of the circle |
Teaches: Deflect timing, reading telegraphs.

### 7.2 Mini-Boss: Forge Warden "Gorai" (Act 2)
HP **600** · ATK 45–60 · DEF 12 · Phases: 2 (at 50 %)
| Attack | Telegraph | Dmg | Colour | Counter |
|---|---|---|---|---|
| Hammer smash | 0.9 s | 50 | yellow | Dash behind, slash |
| Shockwave line | 0.8 s (ground cracks) | 40 | yellow | Jump |
| Slag toss (arc) | 0.7 s | 30 + lava patch 4 s | yellow | Move; lava patch is instant kill |
| *Phase 2:* Red-hot hammer | 1.0 s | 60 | **red** | Veil / dash through |
| *Phase 2:* Geyser summon (3 columns) | 1.0 s rumble | 50 | yellow | Stand between columns |
Teaches: area denial, Ash Veil.

### 7.3 Boss: Corrupted Abbot "Renkai" (Act 3)
HP **800** · ATK 40–65 · DEF 10 · Phases: 3 (at 66 % and 33 %)
| Attack | Phase | Telegraph | Dmg | Colour | Counter |
|---|---|---|---|---|---|
| Staff sweep | 1+ | 0.6 s | 40 | yellow | Deflect, jump |
| Purple orb volley (3 orbs) | 1+ | 0.6 s | 25 each | yellow | Deflect (reflects), dodge |
| Bell shockwave (ring) | 2+ | 0.8 s | 45 | yellow | Jump over ring |
| Teleport strike | 2+ | 0.4 s flicker | 50 | yellow | Deflect on reappear |
| Summon Monk Scouts (2) | 2 | 1.0 s | — | — | Kill or ignore |
| Gale burst (wind pushes player) | 3 | 1.0 s | — | — | Plan against edge |
| Spirit slam | 3 | 1.2 s | 65 | **red** | Veil / dash |
Teaches: mixing deflect, veil, specials.

### 7.4 Final Boss: Lord Kageyama (Act 4)
HP **1,200** · ATK 55–80 · DEF 15 · Phases: 3 (at 66 % and 33 %)

| Attack | Phase | Telegraph | Dmg | Colour | Counter |
|---|---|---|---|---|---|
| Shadow-step slash | 1+ | 0.5 s | 55 | yellow | Deflect on reappear |
| Dark wave (ground sweep) | 1+ | 0.7 s | 60 | yellow | Jump |
| Dark wave (double) | 2+ | 0.7 s, 2 waves 0.5 s apart | 60 | yellow | Jump twice / dash |
| **Shadow Clones** (2 fakes + 1 real) | 2 | 1.0 s | clone 25, real 65 | yellow | Real one casts a faint shadow; clones vanish after 8 s or 1 hit |
| Abyssal Eclipse (screen sweep) | 3 | **1.5 s** | **80** | **red** | Ash Veil, or hide behind pillar |
| Rage combo (3 waves + slash) | 3 | 0.5 s | 3 × 60 + 70 | yellow | Deflect last hit |
| Teleport barrage | 3 | 0.4 s | 4 × 55 | yellow | Keep moving, Veil |

**Rewards:** 200 embers, Act 4 complete flag, ending cutscene C5/C6.
**Sora** stands bound at an altar (non-interactive during the fight).

---

## 8. Levels

### 8.0 Level Format (AI-friendly: ASCII geometry + JSON parameters)

Levels are **not** hand-painted in the editor. Each level is two text files that a `LevelLoader` builds at runtime:

1. `/data/levels/levelN.txt` — ASCII grid (1 character = 1 tile).
2. `/data/levels/levelN.json` — parameters, enemy/hazard overrides, triggers, story hooks.

**Why:** an AI can write and edit text grids reliably; it cannot reliably edit binary tilemaps. Artists later replace the placeholder tiles without touching layout.

**Legend (v1)**

| Char | Meaning | Char | Meaning |
|---|---|---|---|
| `.` | empty | `#` | solid ground/wall |
| `=` | one-way platform | `W` | solid wall, **wall-cling allowed** |
| `^` | spike (up) | `v` | spike (down) |
| `~` | lava | `i` | ice floor |
| `S` | player start | `X` | level exit |
| `L` | Soul Lantern | `B` | boss arena trigger |
| `s` | Scout / Monk Scout | `a` | Mist Archer |
| `H` | Shieldbearer | `G` | Shadow Guard |
| `g` | Forge Guard | `k` | Forge Worker |
| `P` | Piston | `M` | Spiked mace anchor |
| `A` | Axe anchor | `b` | Collapsing bridge plank |
| `E` | Ember urn | `*` | Obsidian shard |
| `C` | Chest | `V` | Geyser vent |
| `w` | Wind zone tile | `z` | Saw rail |
| `c` | Conveyor | `d` | Dart tripwire |
| `y` | Abyssal beam emitter | `n` | Steam vent |

**Sample (Act 1 start, 20 tiles × 6 rows):**
```
....................
....................
....................
...........=====....
.S.....a...........s
####....##########^^
```
Detailed parameters (timings, direction, enemy variants) go in the JSON, keyed by `"x,y"`.

### 8.1 Act 1 — Bamboo Graveyard

| Field | Value |
|---|---|
| Theme | Burning ruins → misty bamboo → graveyard gate |
| Palette | teal fog `#1e3b3a`, moon-white, **red lantern** `#d6312d` |
| Length | ~300 tiles · Target time 8–10 min |
| Lanterns | 3 · Shards 1 · Charm chest 1 (Vampire Fang) |
| Enemies | Scout, Mist Archer, Shieldbearer · Mini-boss Taketsu |
| New mechanics taught | run/jump, slash, dash gap, wall-cling, archers/Deflect |

**Beat sheet (left → right, approximate tile X)**

| ID | X range | Zone | Content | Teaches / Notes |
|---|---|---|---|---|
| A1-01 | 0–18 | Burning home | Flat run, fire VFX, prompt: Move/Jump. | Movement |
| A1-02 | 18–34 | Bamboo Thickets (Route 1) | Bamboo scaffolds; **1 spike pit, 4 wide**; double-jump hint. | Jump, double jump |
| A1-03 | 34–50 | Scout ambush | **2 Scouts** on flat ground, then **Lantern 1** at X≈50. | Slash combo |
| A1-04 | 50–95 | Pit of Whispers (Route 2) | **2 spike pits (5 and 7 wide)**; 2 swinging maces (period 2.4 s); central islet with spikes. | **Dash** (7-wide pit), pendulum timing |
| A1-05 | 70–82 (above) | Secret Cave | Vine/ledge path up; **Obsidian Shard #1**. Needs double jump + wall-jump. | Optional reward |
| A1-06 | 95–110 | Bamboo grove | 1 Scout behind player. **Lantern 2** at X≈108. | — |
| A1-07 | 110–165 | Broken Bridge & Misty Chasm (Route 3) | 3 collapsing bridges; **9-tile chasm** (double jump); 2 swinging axes. Kill-Y below. | Bridge collapse, axes |
| A1-08 | 165–185 | Wall-Cling Training | Vertical cliff, 10 tiles, `W` walls, safe ledges every 4 tiles. | **Wall-cling/jump** |
| A1-09 | 185–200 | Archer tree | **2 Mist Archers** on tree platform, **Lantern 3** at X≈195. Shuriken prompt. | Deflect/Shuriken |
| A1-10 | 200–260 | Burial Mounds (Route 4) | 3-tier scaffold; **2 Shieldbearers** (one per tier); caged embers urns; **Secret Chest** (Vampire Fang) at X≈250. | Back-strike |
| A1-11 | 260–300 | Graveyard Gate | Arena lock; **Mini-boss Taketsu**; gate opens → `X`. | Boss framework |

**Budget:** 10 Scouts, 2 Archers, 2 Shieldbearers, ~12 urns. Embers ≈ 400.

### 8.2 Act 2 — Sunken Forge

| Field | Value |
|---|---|
| Theme | Industrial lava caverns, pipes, gears |
| Palette | black iron `#161616`, molten orange `#f08a24`, steam grey |
| Length | ~300 tiles (+ 2 vertical sections) · Target 9–12 min |
| Lanterns | 3 · Shards 2 · Charm chest 1 (Wind Feather) |
| Enemies | Scout, Forge Guard, Forge Worker, Archer, Shieldbearer · Mini-boss Gorai |
| New mechanics | Ash Veil (unlock), lava, pistons, conveyors, geysers, swinging platforms |

| ID | X range | Zone | Content | Teaches / Notes |
|---|---|---|---|---|
| A2-01 | 0–12 | Cavern Descent & Lift | Lift cutscene **C1** (Ash Veil unlocked). Prompt: Veil. | Veil |
| A2-02 | 12–60 | Smelting Chutes (1) | Conveyor belts (3 t/s), lava chutes (decor + kill pool below), **2 Forge Guards + 1 Forge Worker**. | Conveyors, lava |
| A2-03 | 60–64 | — | **Lantern 1** at X≈62. | — |
| A2-04 | 64–120 | Gear Core & Piston Alley (2) | Rotating gear platforms; **4 pistons** (staggered 0.75 s); steam vents; chain climb up to **Secret Cave** with Cursed Charm Chest (**Wind Feather**). | Piston timing, Veil through pistons |
| A2-05 | 120–124 | — | **Lantern 2** at X≈122. | — |
| A2-06 | 124–190 | Molten Falls & Swinging Chains (3) | 2 lava falls (40 dmg/s); **3 swinging platforms** (3 s); 2 Archers on scaffold; lava pool below. | Swinging platforms, ranged pressure |
| A2-07 | 190–194 | — | **Lantern 3** at X≈192. | — |
| A2-08 | 194–260 | Crucible Ambush & Lava Geysers (4) | **4 geysers** (staggered pattern); platform with **2 Shieldbearers** ambush; **Shard #2** (top chest), **Shard #3** (bottom chest, reached via geyser launch). | Geyser timing, shield counters |
| A2-09 | 260–300 | The Forge (Blast Doors) | Arena lock; **Mini-boss Gorai**; blast doors open → `X`. | Area denial |

**Budget:** 6 Scouts/Guards, 2 Workers, 2 Archers, 2 Shieldbearers. Embers ≈ 500.

### 8.3 Act 3 — Ashen Monastery

| Field | Value |
|---|---|
| Theme | Snow, wind, pagoda interiors, ice cliffs |
| Palette | steel blue `#2b3f57`, snow white, gold bells, red lanterns |
| Length | ~300 tiles + a 25-tile vertical interior · Target 10–12 min |
| Lanterns | 3 · Shards 1 · Chest 1 (Ancient Scroll) |
| Enemies | Monk Scout, Archer, Shadow Guard · Boss Abbot Renkai |
| New mechanics | Eclipse Sever (unlock), wind, ice, icicles, saw blades, Phantom Tempest (L2) |

| ID | X range | Zone | Content | Teaches / Notes |
|---|---|---|---|---|
| A3-01 | 0–25 | Snowy Mountain Pass | Cutscene **C2**; Eclipse Sever unlocked; ice patch; collapsing rope bridge; Monk Scouts below. | Ice, Eclipse prompt |
| A3-02 | 25–52 | Ascent of Whispers (Route 1) / Lower Temple Gate | 2 Monk Scouts; **Lantern 1** at X≈48. | — |
| A3-03 | 52–110 | Pagoda Bell Tower (Route 2) | 25-tile **vertical interior**; saw blades on rails; bells as swing hazards; **Secret Room with Shard #4** at top-right (needs wall-jump + dash). Exit bottom to bridge. | Wall-jump under pressure |
| A3-04 | 110–118 | Suspension bridge | **Lantern 2** at X≈115 (whisper + **Phantom Tempest** unlock). | — |
| A3-05 | 118–180 | Windward Ridge & Icy Precipice (Route 3) | **Gale zones** (2 s on/off), icy ledges, **icicles**, ice-spike floors, **3 Archers/Monk Scouts** mix. | Wind, ice |
| A3-06 | 180–200 | Inner Sanctum Courtyard | **Lantern 3** at X≈196. Drop-down cave below: **Chest (Ancient Scroll)**. | — |
| A3-07 | 200–260 | Grand Pagoda Roofs (Route 4) | Rooftop leaps; **2 swinging axes**; **2 Shadow Guards** (first appearance **solo**, second as a pair). | Teleport enemies |
| A3-08 | 260–300 | Monastery Summit | Arena lock; **Boss Abbot Renkai**; gate opens → `X` toward the Spire. | Multi-phase boss |

**Budget:** 8 Monk Scouts, 3 Archers, 3 Shadow Guards. Embers ≈ 600.

### 8.4 Act 4 — Obsidian Spire (Final)

Based on GDD Zones 3–4. No map image supplied; this level is **art-directed from scratch** (purple-black stone, crimson veins, storm sky).

| Field | Value |
|---|---|
| Palette | black `#0d0a14`, violet `#4b2a7b`, crimson `#b3182a` |
| Length | ~220 tiles path distance (mostly vertical) · Target 7–9 min |
| Lanterns | 2 (one pre-boss) |
| Enemies | Archer, Shieldbearer, Shadow Guard · Boss Kageyama |
| Mechanics | Pistons, abyssal beams, tripwire darts, wall-jump shafts |

| ID | Section | Content |
|---|---|---|
| A4-01 | Foot of the Spire | Cutscene **C3**; short flat run; spike pits. |
| A4-02 | Wall-jump ascent | 2 shafts (height 12–14); beams at shaft top; **Lantern 1** halfway. |
| A4-03 | Crushing Pistons | **6 pistons** in 2 groups; Veil through is allowed but not required. |
| A4-04 | Elite gauntlet | **Shieldbearer + Shadow Guard + Archer** combined, with a safe pocket. Tripwire darts before. |
| A4-05 | Pre-boss | **Lantern 2**; cutscene **C4** triggers on stepping into the arena. |
| A4-06 | Rooftop Altar | Arena (24 × 10 tiles) with 2 pillars, Sora bound on altar; **Kageyama**. |

**Budget:** 2 Archers, 2 Shieldbearers, 2 Shadow Guards. Embers ≈ 500.

---

## 9. Technical Architecture (Godot 4)

### 9.1 Project Structure
```
kurogane/
├── AGENTS.md                 # rules for the AI (see §12.1)
├── DECISIONS.md              # log of any new decision
├── TASKS.md                  # milestone checklist (see §11)
├── project.godot
├── docs/                     # this report split into small files
├── data/
│   ├── player.json  upgrades.json  charms.json
│   ├── enemies.json  hazards.json  bosses.json
│   ├── levels/ level1.txt level1.json ... level4.*
│   └── story/ whispers.json cutscenes.json dialogue.json
├── scenes/
│   ├── player/ enemies/ hazards/ bosses/ ui/ levels/
│   └── test/                 # one test scene per feature
├── scripts/
│   ├── autoload/ player/ enemies/ hazards/ bosses/ ui/ core/
├── assets/ (art, audio, fonts)   # placeholders first
└── tests/                    # GUT unit tests (optional)
```

### 9.2 Autoloads (singletons)

| Name | Responsibility |
|---|---|
| `EventBus` | Global signals only (`player_died`, `lantern_lit`, `enemy_killed`, `boss_phase_changed`, `pickup_collected`, `level_completed`). **No logic.** |
| `GameState` | Current stats, embers, shards, charms, unlock flags, current level. |
| `DataLoader` | Loads and validates all `/data/*.json` at startup; fails loudly on schema errors. |
| `SaveSystem` | Writes/reads `CheckpointSnapshot` JSON (`user://save.json`). |
| `AudioBus` | Plays SFX/music by ID (works with missing files silently). |
| `SceneRouter` | Level transitions and cutscene playing. |
| `DebugTools` | Overlay and cheats (debug builds only). |

### 9.3 Core Patterns
- **State machines** for Player, Enemy, Boss (one script per state, shared base class).
- **Components over inheritance:** `Health`, `Hurtbox`, `Hitbox`, `Poise`, `Knockback`, `DropTable` are reusable child nodes.
- **Data-driven:** enemies/hazards/bosses read stats from JSON by `id`; scenes contain no numbers.
- **Signals up, calls down.** Children never call parent methods directly.
- **Object pooling** for arrows, shurikens, VFX particles.

### 9.4 Collision Layers

| Layer | Name | Layer | Name |
|---|---|---|---|
| 1 | world | 6 | enemy_hitbox |
| 2 | player | 7 | hazard |
| 3 | enemy | 8 | pickup |
| 4 | player_hurtbox | 9 | trigger |
| 5 | player_hitbox | 10 | projectile |

### 9.5 Level Loading Pipeline
```
LevelLoader.load(level_id)
  → parse levelN.txt  → build TileMapLayers (ground, one-way, hazards)
  → parse levelN.json → spawn enemies/hazards/pickups/lanterns with params
  → place Player at nearest lit lantern (or S)
  → register EnemySpawn IDs (for kill persistence per CheckpointSnapshot)
  → connect triggers (boss door, cutscenes, whispers)
```
Each spawned object gets a **stable ID** `"{level}:{x},{y}:{type}"`.

### 9.6 Performance Budget
- 60 FPS at 1080p on integrated graphics. Max 20 active enemies, 80 active projectiles/VFX nodes.
- Disable off-screen enemy AI beyond 1.5 × screen width.
- Particle caps per effect (≤ 64).

### 9.7 Debug Tools (debug build only)
`F1` overlay (FPS, state, hitboxes) · `F2` god mode · `F3` warp to next lantern · `F4` spawn enemy · `F5` time scale 0.25/1/2 · `F6` give 500 embers · `F7` unlock all abilities.

---

## 10. Data Schemas (copy these into `/data`)

### 10.1 `player.json`
```json
{
  "base": { "hp": 100, "atk": 20, "def": 5, "sp": 100, "agi": 10 },
  "max":  { "hp": 250, "atk": 55, "def": 25, "sp": 200, "agi": 18 },
  "movement": {
    "run_speed_base": 6.0, "run_speed_per_agi": 0.2,
    "jump_height_base": 3.0, "jump_height_per_agi": 0.05,
    "jump_apex_time": 0.38, "double_jump_height": 2.8,
    "jump_cut_multiplier": 0.45, "coyote_time": 0.10, "jump_buffer": 0.12,
    "wall_slide_speed": 2.0, "wall_cling_time": 0.6,
    "wall_jump_horizontal": 7.0, "wall_jump_vertical": 3.2, "wall_jump_lock": 0.15,
    "max_fall_speed": 14.0, "air_control": 0.85
  },
  "abilities": {
    "slash":   { "hits": [20, 20, 35], "range": 1.6, "combo_window": 0.45, "sp_gain": [4, 4, 6] },
    "dash":    { "distance": 6.0, "duration": 0.18, "cooldown_base": 1.4, "cooldown_per_agi": -0.04, "damage_mult": 2.0 },
    "shuriken":{ "damage": 12, "speed": 14.0, "range": 10.0, "cooldown": 0.4, "max_active": 3 },
    "deflect": { "window": 0.2, "whiff_recovery": 0.35, "sp_gain": 20 },
    "ash_veil":{ "sp_cost": 15, "duration": 1.5, "cooldown": 3.0 },
    "eclipse": { "sp_cost": 50, "damage": 120, "distance": 14.0, "cooldown": 6.0, "armor_piercing": true },
    "tempest": { "sp_cost": 40, "projectiles": 8, "damage_each": 25, "aoe_radius": 1.5, "cooldown": 8.0, "airborne_only": true }
  },
  "unlock_flags": {
    "slash": "start", "double_jump": "start", "wall": "start", "dash": "start",
    "shuriken": "start", "deflect": "start",
    "ash_veil": "act2_start", "eclipse": "act3_start", "tempest": "act3_lantern2"
  },
  "damage": { "hurt_iframes": 0.8, "revive_sp_fraction": 0.5, "enemy_def_percent_per_point": 0.02, "enemy_def_cap": 0.6 }
}
```

### 10.2 `enemies.json` (excerpt)
```json
{
  "scout": {
    "hp": 40, "atk": 20, "def": 0, "speed": 5.0, "aggro": 9.0,
    "attacks": [{ "id": "lunge", "telegraph": 0.35, "active": 0.15, "recover": 0.5, "damage": 20, "knockback": 1.5 }],
    "embers": 5
  },
  "mist_archer": {
    "hp": 30, "atk": 25, "def": 0, "speed": 0, "aggro": 12.0,
    "attacks": [{ "id": "poison_arrow", "telegraph": 0.6, "interval": 2.2, "projectile_speed": 9.0, "damage": 25, "poison_dps": 5, "poison_time": 3 }],
    "embers": 8
  },
  "shieldbearer": {
    "hp": 120, "atk": 35, "def": 15, "speed": 2.5, "aggro": 8.0,
    "shield": { "arc_degrees": 120, "blocks_projectiles": true, "turn_interval": 1.5, "turn_delay": 0.4 },
    "attacks": [{ "id": "bash", "telegraph": 0.7, "damage": 35, "stun_on_deflect": 1.5 }],
    "embers": 20
  },
  "shadow_guard": {
    "hp": 160, "atk": 45, "def": 10, "speed": 5.0, "aggro": 12.0,
    "teleport": { "cooldown": 4.0, "vanish": 0.3, "telegraph": 0.35, "behind_distance": 1.5 },
    "attacks": [{ "id": "double_slash", "hits": 2, "gap": 0.25, "damage": 45 }],
    "embers": 35
  }
}
```
*(Add `forge_guard`, `forge_worker`, `monk_scout` from §5.1–5.2 in the same shape.)*

### 10.3 `hazards.json` (excerpt)
```json
{
  "spike":   { "effect": "instant_kill" },
  "piston":  { "effect": "instant_kill", "shockwave_damage": 30, "cycle": { "rise": 1.2, "hover": 0.5, "slam": 0.3, "rest": 1.0 }, "warning": 0.5 },
  "beam":    { "effect": "dps", "dps": 60, "ignore_def": true, "on": 2.0, "off": 2.0, "warning": 0.5 },
  "mace":    { "effect": "damage", "damage": 40, "knockback": 2.0, "period": 2.4 },
  "axe":     { "effect": "damage", "damage": 45, "knockback": 2.0, "period": 2.8 },
  "geyser":  { "effect": "damage", "damage": 50, "launch": 3.0, "cycle": 3.5, "warning": 0.8, "erupt": 1.0 },
  "wind":    { "effect": "force", "accel": 4.0, "on": 2.0, "off": 2.0 },
  "ice":     { "effect": "friction", "multiplier": 0.15 },
  "icicle":  { "effect": "damage", "damage": 35, "shake": 0.6 }
}
```

### 10.4 `bosses.json` (shape)
```json
{
  "kageyama": {
    "hp": 1200, "def": 15,
    "phases": [
      { "from": 1.00, "to": 0.66, "attacks": ["shadow_step", "dark_wave"] },
      { "from": 0.66, "to": 0.33, "attacks": ["shadow_step", "dark_wave_double", "clones"] },
      { "from": 0.33, "to": 0.00, "attacks": ["abyssal_eclipse", "rage_combo", "teleport_barrage"] }
    ],
    "attacks": {
      "dark_wave": { "telegraph": 0.7, "damage": 60, "color": "yellow" },
      "abyssal_eclipse": { "telegraph": 1.5, "damage": 80, "color": "red" }
    },
    "embers": 200, "finisher_threshold": 0.05
  }
}
```

### 10.5 `levelN.json` (shape)
```json
{
  "id": "act1",
  "name": "Bamboo Graveyard",
  "kill_y": 40,
  "music": "act1_theme",
  "lanterns": [
    { "id": "A1-L1", "x": 50, "y": 18, "whisper": "A1-L1" },
    { "id": "A1-L2", "x": 108, "y": 20, "whisper": "A1-L2" },
    { "id": "A1-L3", "x": 195, "y": 14, "whisper": "A1-L3" }
  ],
  "entities": {
    "42,18": { "type": "scout" },
    "72,16": { "type": "mace", "period": 2.4, "length": 5 },
    "195,12": { "type": "mist_archer", "facing": "left" }
  },
  "pickups": {
    "76,6":  { "type": "shard", "id": "shard_a1" },
    "250,14": { "type": "chest", "id": "chest_a1", "reward": { "charm": "vampire_fang" } }
  },
  "triggers": {
    "boss_door": { "x": 262, "boss": "taketsu" },
    "exit": { "x": 298, "next": "act2" }
  }
}
```

---

## 11. Milestones, Tasks & Acceptance Criteria

> Each milestone = **one AI session**. Commit to git at the end. Do not start the next until all acceptance tests pass.

| # | Milestone | Deliverables | Acceptance test (must all pass) | Effort* |
|---|---|---|---|---|
| **M0** | Setup | Godot project, folder structure, `AGENTS.md`, `TASKS.md`, `DataLoader`, empty autoloads | Project opens, runs, loads `player.json` without errors | 0.5 d |
| **M1** | Player movement | Run, jump (variable), double jump, coyote/buffer, wall cling/jump, dash, gravity from data | Test room: all gaps in §4.1 table clearable/not as stated; no wall-stick bug; works at 60 and 144 FPS | 2–3 d |
| **M2** | Death & lanterns | Death sequence, lantern light/save, instant respawn, kill-Y, CheckpointSnapshot | Die in spikes → reform in < 0.8 s at last lantern; killed enemies stay dead; save file written | 1–2 d |
| **M3** | Combat | HP/SP, 3-hit combo, shuriken, deflect, veil, hurt/i-frames, hitstop, damage formulas | Unit tests for formulas pass; dummy takes exact damage values in §4.3; Deflect window = 0.2 s ± 1 frame | 3 d |
| **M4** | Enemy framework + enemies | Base AI, Scout, Archer, Shieldbearer, Shadow Guard, Forge Guard/Worker, Monk Scout | Each enemy beatable by its documented counter; each telegraph ≥ spec; Shieldbearer blocks front, takes damage from back/above | 4–5 d |
| **M5** | Hazards | All 17 hazards in §6 (except grab-chains) | Each hazard test scene: telegraph visible, damage/kill correct, Ash Veil rule (D-07) works | 3–4 d |
| **M6** | Level loader | ASCII + JSON loader, stable entity IDs, camera bounds | Load a 100-tile test level; spawn all legend characters; IDs stable across loads | 2 d |
| **M7** | **Act 1 greybox** | Full Act 1 from §8.1 with placeholder art | Start → exit playable; every beat present; all 3 lanterns work; no soft-locks | 3–4 d |
| **M8** | Boss framework + Taketsu | Phases, arena lock, HP bar, finisher, reset-on-death | Taketsu beatable in 2.5 min by a new player; resets properly; phase change fires once | 3 d |
| **M9** | **Act 2 greybox** + Gorai | §8.2, Ash Veil unlock, conveyors, geysers, lava | Playable end-to-end; both shards reachable; Wind Feather not required | 4 d |
| **M10** | **Act 3 greybox** + Renkai | §8.3, wind, ice, saw blades, Eclipse/Tempest unlock | Playable; wind and ice feel fair (playtest); shard #4 reachable | 4 d |
| **M11** | **Act 4 greybox** + Kageyama | §8.4, 3-phase boss | Beatable; Abyssal Eclipse is avoidable via Veil or pillar; ending trigger works | 4 d |
| **M12** | Progression & UI | Upgrades at lanterns, charm slots, shards, HUD, pause/menu | 16 upgrade steps affordable on a normal run; shard bonus applies; charms persist across saves | 3 d |
| **M13** | Story layer | Whispers, cutscenes C0–C6 (stills + text), ending | All whispers fire once; cutscenes skippable; ending reachable | 2–3 d |
| **M14** | Art/audio/polish | Replace placeholders, SFX, music, VFX, juice | 60 FPS holds; readable at 1080p; no gameplay values changed | open |

\*Effort for one developer working with an AI agent; adjust for team size.

**Cut order if time runs out (first to cut → last):** Phantom Tempest → charms → shard bonus variant → grab-chains (already cut) → Act 3 saw blades → cutscene stills (use text only).

---

## 12. Working With the AI

### 12.1 `AGENTS.md` (put at repo root)
```markdown
# Kurogane — Rules for the AI
- Engine: Godot 4.x, GDScript only. 2D side-scrolling action-platformer.
- Source of truth: /docs and /data. If code and docs disagree, docs win.
- All gameplay numbers come from /data/*.json. Never hardcode stats or timings.
- Placeholders only: coloured shapes, no art/audio generation until M14.
- One milestone per session. Read TASKS.md, do the first unchecked item only.
- Every feature needs a test scene in /scenes/test/.
- Do not edit files outside the current task's scope.
- Do not invent mechanics. If unclear: add a question to DECISIONS.md and stop.
- Death = instant respawn at last lit Soul Lantern, no loading screen.
- Finish by: updating TASKS.md, listing changed files, running the acceptance test.
```

### 12.2 Kickoff Prompt
```
You are the lead gameplay engineer on "Kurogane: The Unbroken Shadow".
Read AGENTS.md, then docs/<section files I list>.
Task: <milestone ID and name from TASKS.md>.
Constraints: obey the numbers in /data. Do not change other systems.
Deliver: working code, a test scene, and a short note of any assumptions.
Stop when the acceptance test in TASKS.md passes.
```

### 12.3 Bug-Fix Prompt
```
Bug: <one-sentence symptom>. Steps to reproduce: <1–3 steps>.
Expected: <behaviour from docs section X>. Actual: <what happens>.
Find the root cause first, explain it in 2 lines, then fix with the smallest change.
Add a regression test scene.
```

### 12.4 Review Prompt (run after every milestone)
```
Review the last milestone against the acceptance test.
List: (1) hardcoded numbers, (2) missing telegraphs, (3) state-machine leaks,
(4) anything not in the docs. Do not fix, only report.
```

### 12.5 Practical Tips for Free-Tier / Small-Context Models
- Split this report into `/docs/*.md` files (one per section) so each prompt needs ≤ ~3 files.
- Keep each task < 300 lines of new code. Ask for **diffs**, not full rewrites.
- Commit after every passing milestone. If the AI breaks something, `git revert`, don't "fix forward".
- Paste **only** the relevant JSON block, not the whole data folder.

---

## 13. QA & Balance

### 13.1 Test Matrix
| Area | Test |
|---|---|
| Movement | Frame-rate independence (60/120/144 FPS), corner cases (ceiling bonk, wall at jump apex), coyote and buffer |
| Combat | Damage-formula unit tests; Deflect window precision; hitstop doesn't desync timers |
| Death | Rapid repeated deaths; die during dash/Veil/cutscene; die while loading a pickup |
| Checkpoints | Light lantern → die → reload save → state identical |
| Bosses | Phase-change once only; arena exit impossible; reset on death; finisher |
| Levels | Soft-lock check (every platform reachable AND escapable), kill-Y coverage |
| Performance | 6 enemies + projectiles at 60 FPS on integrated GPU |

### 13.2 Difficulty Targets (first-time player, average)
| Section | Deaths |
|---|---|
| Act 1 whole level | 10–20 |
| Act 2 whole level | 15–30 |
| Act 3 whole level | 20–35 |
| Act 4 whole level | 20–40 |
| Mini-boss | 3–8 each |
| Final boss | 8–15 |

If playtests exceed these by > 50 %, lengthen telegraphs by 0.1 s or add a lantern; **don't** reduce damage first.

### 13.3 Balance Sanity Checks
- Scout dies in 2 slashes (40 dmg at ATK 20). ✔
- Shieldbearer (HP 120, DEF 15 → 30 % mitigation): a full combo at ATK 20 = 75 × 0.7 ≈ 52 → **~3 combos** from behind.
- Kageyama (HP 1200, 30 % mitigation): a full combo at ATK 55 = 206 × 0.7 ≈ 144 → **~9 combos**; Eclipse Sever (120, piercing) = ~10 % of his HP.
- One Archer arrow at base DEF 5 deals 20 (25 − 5) plus 15 poison (5/s × 3 s) = **35 HP total**, a third of base HP. Deflect and Shuriken must clearly beat tanking.

---

## 14. Art, Audio & UI Direction

### 14.1 Art Pipeline
1. **Greybox** (M7–M11): coloured rectangles, per-entity colour code from §8 palettes.
2. **Blockout art** (M14a): single-frame sprites, final dimensions.
3. **Animated sprites + backgrounds** (M14b).
4. **VFX/lighting pass** (M14c): lantern glow, fog, particles.

**Sprite specs:** player cell 128×128 px (hitbox 45×102 px), enemies 128–192 px, bosses 256–384 px. Animate at 12 fps (idle 8 fps). The level map images are **mood references**, not tile art.

**Player animations (minimum):** idle, run, jump, fall, double-jump, wall-cling, wall-jump, dash, slash 1–3, air-slash, shuriken, deflect, ash-veil, eclipse, tempest, hurt, death, revive.

### 14.2 Palettes (from the map art)
| Act | Dominant colours |
|---|---|
| 1 | Teal fog, moonlight, bamboo green, **crimson lantern** accent |
| 2 | Black iron, molten orange, steam grey, brass |
| 3 | Steel blue, snow white, gold bells, red lantern accent |
| 4 | Black-violet, crimson veins, storm grey |

**UI rule:** the **crimson lantern red is reserved** for lanterns, red (unblockable) telegraphs and danger. Don't use it for decoration.

### 14.3 Audio (minimum list)
- **SFX:** footsteps (per surface), jump, double-jump, slash ×3, hit, deflect (sharp chime), dash whoosh, shuriken throw/hit, Veil shimmer, Eclipse thunder, lantern light, death ash, respawn chime, UI.
- **Music:** menu, Act 1 (sparse, mist), Act 2 (industrial, rhythmic), Act 3 (wind, bells), Act 4 (dark choir), boss theme ×2, ending.
- **Audio cue discipline:** each enemy telegraph has a **unique audio cue** so players can react without seeing the enemy.

---

## 15. Risks & Open Questions

### 15.1 Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Movement feel is wrong | Whole game feels bad | M1 is gated by playtest; tune only in `player.json` |
| AI "drifts" between sessions | Inconsistent code | `AGENTS.md`, one milestone per session, review prompt |
| Level soft-locks | Players stuck | Rule: every area must have an escape; death always respawns (soft-lock = just die) |
| Art scope | Delay | Greybox first; cut cutscene stills before cutting gameplay |
| Free-tier AI limits | Slow progress | Small diffs, split docs, commit often |
| Shieldbearer / Shadow Guard frustration | Rage-quit | Always solo first appearance; clear telegraphs; safe pockets |

### 15.2 Open Questions (decide before the milestone named)
| # | Question | Needed by |
|---|---|---|
| Q1 | Final names for mini-bosses (Taketsu, Gorai, Renkai are proposals). | M13 |
| Q2 | Are chain-grab mechanics wanted in v2? (D-15). | Post-v1 |
| Q3 | Visual style: hand-painted (like maps) or pixel art? Affects sprite specs in §14. | M14 |
| Q4 | Will there be a New Game+ (where "max stats" are reachable)? | M12 |
| Q5 | Should the shard-bonus ending variant (§3.7) be included? | M13 |
| Q6 | Mobile (touch) port planned? If yes, add touch layout before M12. | M12 |

---

## Appendix A — Glossary
- **Soul Lantern:** checkpoint + upgrade station.
- **Soul Embers:** currency dropped by enemies/urns.
- **Obsidian Shard:** hidden collectible (+5 Max HP; 4 total).
- **Cursed Charm:** passive equippable relic (2 slots).
- **Telegraph:** the visual/audio warning before an attack or hazard.
- **Red attack:** unblockable; avoid with Veil, dash or jump.
- **Greybox:** a playable level made with placeholder shapes.
- **Snapshot:** data saved when a lantern is lit.

## Appendix B — GDD v1.0 → v1.1 Changes (quick audit)
| GDD item | Change |
|---|---|
| Single level, 4 zones | 4 levels, maps = Acts 1–3, Act 4 = Spire |
| 3 Obsidian Shards | 4 shards, +25 HP total |
| Enemies list (5) | 7 enemy types (+ Forge Guard, Forge Worker, Monk Scout) |
| Traps list (4) | 17 hazards (lava, wind, ice, maces, axes, etc.) |
| Boss: Kageyama only | + 3 mini/bosses: Taketsu, Gorai, Renkai |
| "Zone" checkpoints | 3 lanterns per Act 1–3, 2 in Act 4 |
| DEF flat for all | Player flat, enemy % mitigation |

*End of report.*
