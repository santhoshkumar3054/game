# Kurogane: The Unbroken Shadow — Version 1.0 (Single-Level Edition)

**Genre:** 2D Side-Scrolling Action-Platformer (Inspired by *Ninja Arashi*)  
**Structure:** One continuous, seamless gauntlet level with Soul Lantern checkpoints  
**Core Loop:** Run, dodge lethal traps, parry/slash enemies, revive instantly at checkpoints, and defeat the final boss.

---

## 1. Master Game Flow (Flowchart)

```mermaid
flowchart TD
    A[Main Menu] --> B[Intro Cutscene: Village Attacked & Sora Kidnapped]
    B --> C[Start Continuous Level: Path to the Obsidian Spire]
    C --> D{Gameplay Loop}
    
    D -->|Run / Jump / Dash| E[Navigate Traps & Platforming]
    D -->|Slash / Shuriken / Parry| F[Fight Enemies]
    D -->|Pass Unlit Lantern| G[Activate Soul Lantern Checkpoint]
    
    E -->|Hit Lethal Trap or 0 HP| H[Kurogane Dissolves into Ash]
    F -->|0 HP| H
    H --> I[Instant Revive at Last Lit Soul Lantern]
    I --> D
    
    G --> J{Reached Rooftop Altar?}
    J -->|No| D
    J -->|Yes| K[Boss Fight: Lord Kageyama]
    
    K -->|0 HP| I
    K -->|Boss Defeated| L[Ending Cutscene: Sora Freed]
    L --> M[Cliffhanger: Kageyama's Warning & Burning Palm Symbol]
    M --> N[End Screen: 'To Be Continued in Version 2']
```

---

## 2. Storyline & Version 2 Mystery

### The Simple Story (Version 1.0)
**Kurogane**, a retired shadow warrior, lives in peace in the mountains with his younger sister, **Sora**. One night, **Lord Kageyama** attacks their home and kidnaps Sora, claiming her blood is the key to the ancient **Shadow Gate**. Struck down and left in the ashes, Kurogane’s buried twin blades awaken a mysterious spirit that binds itself to his soul—refusing to let him die until Sora is safe. Kurogane must sprint through one relentless, trap-filled gauntlet to the top of the **Obsidian Spire** to defeat Kageyama and save her.

### The Mystery Ending (Version 2 Hook)
When Kurogane defeats Kageyama and frees Sora, Kageyama laughs with his dying breath: *"Fool... you think I was trying to open the Shadow Gate? I was trying to keep **him** locked inside."* Suddenly, the spirit inside Kurogane's blades flares, burning the Shadow Gate's symbol onto Kurogane’s palm as a dark voice calls his name from the sky. **The spirit wasn't saving Sora—it was using Kurogane to reach the gate.**

### Storyline Flowchart

```mermaid
flowchart LR
    S1["Peaceful Life: Kurogane & Sora"] --> S2["Attack: Lord Kageyama Kidnaps Sora"]
    S2 --> S3["Defeat: Kurogane Struck Down"]
    S3 --> S4["Awakening: Blade Spirit Binds to Kurogane"]
    S4 --> S5["The Gauntlet: Run, Dodge, Revive at Lanterns"]
    S5 --> S6["Climax: Defeat Kageyama at Obsidian Spire"]
    S6 --> S7["Twist: Kageyama Was Guarding the Gate"]
    S7 --> S8["Cliffhanger: Spirit Symbol Burns on Palm (V2 Setup)"]
```

---

## 3. Single-Level Design: "The Path to the Obsidian Spire"

Instead of separate stages, Version 1.0 is **one seamless, continuous level** divided into 4 connected zones. Players flow directly from the burning ruins up into the fortress rooftop without loading screens, anchored by **Soul Lantern** checkpoints.

```mermaid
flowchart TD
    Z1["Zone 1: Burning Outskirts<br/>(Tutorial: Run, Jump, Basic Slash)"] --> L1((Soul Lantern 1))
    L1 --> Z2["Zone 2: Bamboo Graveyard<br/>(Spikes, Mist Archers, Wraith Dash Gaps)"]
    Z2 --> L2((Soul Lantern 2))
    L2 --> Z3["Zone 3: Obsidian Spire Ascent<br/>(Wall-Jumps, Crushing Pistons, Shieldbearers & Shadow Guard)"]
    Z3 --> L3((Soul Lantern 3 - Pre-Boss))
    L3 --> Z4["Zone 4: Rooftop Altar<br/>(Final Boss: Lord Kageyama)"]
```

### Checkpoint System: Soul Lanterns
* **Activation:** Running past an unlit stone lantern lights it with a crimson flame and saves progress.
* **Revive Mechanic:** Upon death, Kurogane turns to ash and **instantly reforms** at the last lit Soul Lantern (zero load time).
* **Lore:** The lanterns anchor the blade spirit, pulling Kurogane back from death.

---

## 4. Hero Stats & Combat Kit (Kurogane)

| Stat | Base Value (Lv. 1) | Max Value (Upgraded) | Function |
| :--- | :---: | :---: | :--- |
| **Health (HP)** | 100 | 250 | Damage Kurogane can take before reviving at a lantern. |
| **Attack (ATK)** | 20 | 55 | Base damage for Twin Blade Slash & Wraith Dash. |
| **Defense (DEF)** | 5 | 25 | Flat damage reduction against non-lethal hits. |
| **Spirit (SP)** | 100 | 200 | Energy for Special Attacks; refills on melee hits/parries. |
| **Agility (AGI)** | 10 | 18 | Boosts run speed, jump height, and lowers dash cooldown. |

### Abilities & Moveset
* **Movement:** Double Jump, Wall-Cling, and Wall-Jump.
* **Basic Attack — Twin Blade Slash:** 3-hit melee combo (`20 / 20 / 35` DMG).
* **Mobility Attack — Wraith Dash:** High-speed horizontal dash that slices through enemies and crosses wide spike pits.
* **Ranged Attack — Obsidian Shuriken:** `12` DMG; interrupts archers and triggers distant switches.
* **Defense — Steel Deflect:** Timed block (`0.2s` window) negates `100%` damage, reflects arrows, and restores `+20 SP`.
* **Defense — Ash Veil (`15 SP`):** `1.5s` of invisibility and invulnerability frames to phase through attacks or traps.
* **Special 1 — Eclipse Sever (`50 SP`):** Screen-wide crimson lightning dash dealing `120` armor-piercing DMG.
* **Special 2 — Phantom Tempest (`40 SP`):** Mid-air leap raining 8 explosive shurikens (`25` AoE DMG each).

---

## 5. Enemy & Boss Stats

| Enemy | HP | ATK | DEF | Zone | Behavior & Counter |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Iron Legion Scout** | 40 | 20 | 0 | Zone 1–2 | Fast melee rusher. *Counter:* 2 slashes or 1 Wraith Dash. |
| **Mist Archer** | 30 | 25 | 0 | Zone 2–3 | Fires poison arrows (`+5 DMG/sec` for 3s). *Counter:* Shuriken or Deflect. |
| **Ironclad Shieldbearer** | 120 | 35 | 15 (Front: 100%) | Zone 3 | Blocks frontal hits. *Counter:* Jump over and strike from behind. |
| **Shadow Guard (Elite)** | 160 | 45 | 10 | Zone 3 | Teleports behind Kurogane for a 2-hit slash. *Counter:* Parry or Ash Veil. |
| **Lord Kageyama (Boss)** | 1,200 | 55–80 | 15 | Zone 4 | 3-phase fight: teleports, shadow clones, and sweeping dark waves. |

---

## 6. Traps & Treasures

### Deadly Traps
| Trap | Effect / Damage | Counter |
| :--- | :--- | :--- |
| **Concealed Spike Pits** | Instant Kill (Bypasses HP/DEF) | Jump / Wraith Dash |
| **Crushing Iron Pistons** | Instant Kill directly beneath (`30` shockwave DMG) | Time sprints between slams |
| **Tripwire Poison Darts** | `25` DMG + `5` poison DMG/sec (3s) | Jump over tripwire or Ash Veil |
| **Abyssal Beams** | `60` shadow DMG/sec (Ignores DEF) | Wall-jump over or Ash Veil |

### Treasures & Collectibles
* **Soul Embers:** Dropped by enemies/urns; spent at Soul Lanterns to upgrade HP, ATK, DEF, and AGI.
* **Obsidian Shards (3 hidden in the level):** Collecting all 3 permanently adds `+25 Max HP`.
* **Cursed Charms (Hidden Chests):** Passive relics (e.g., *Vampire Fang*: `+10 HP` per kill; *Wind Feather*: adds a 3rd mid-air jump).