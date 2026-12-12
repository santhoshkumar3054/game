import { useState } from 'react';
import { X, Flame, Shield, Sparkles, RotateCcw, Home, Play } from 'lucide-react';
import {
  CHARMS_CATALOG,
  PLAYER_CONFIG,
  computePlayerStats,
  formatDuration,
  getUpgradeCost,
} from '../game/config';
import type {
  ActRecord,
  CharmId,
  CheckpointSnapshot,
  LanternDef,
  ScoreBreakdown,
  StatKey,
  UserSettings,
} from '../game/types';

/* -------------------------------------------------------------------------- */
/* 1. Soul Lantern Sanctuary Modal (Upgrades & 2 Charm Slots)                 */
/* -------------------------------------------------------------------------- */

interface SanctuaryModalProps {
  lantern: LanternDef;
  snapshot: CheckpointSnapshot;
  onUpgrade: (stat: StatKey) => void;
  onToggleCharm: (charmId: CharmId) => void;
  onClose: () => void;
}

export function SanctuaryModal({
  lantern,
  snapshot,
  onUpgrade,
  onToggleCharm,
  onClose,
}: SanctuaryModalProps) {
  const stats = computePlayerStats(snapshot.upgradeSteps, snapshot.shardsCollected);
  const nextCost = getUpgradeCost(snapshot.upgradeSteps);

  const statRows: Array<{
    key: StatKey;
    label: string;
    current: string;
    delta: string;
    step: number;
  }> = [
    {
      key: 'hp',
      label: 'Health (HP)',
      current: `${stats.maxHp}`,
      delta: '+15 Max HP',
      step: snapshot.upgradeSteps.hp,
    },
    {
      key: 'atk',
      label: 'Attack (ATK)',
      current: `${stats.atk}`,
      delta: '+3–4 Blade DMG',
      step: snapshot.upgradeSteps.atk,
    },
    {
      key: 'def',
      label: 'Defense (DEF)',
      current: `${stats.def}`,
      delta: '+2 Flat Mitigation',
      step: snapshot.upgradeSteps.def,
    },
    {
      key: 'sp',
      label: 'Spirit (SP)',
      current: `${stats.maxSp}`,
      delta: '+10 Max SP',
      step: snapshot.upgradeSteps.sp,
    },
    {
      key: 'agi',
      label: 'Agility (AGI)',
      current: `${stats.agi}`,
      delta: 'Faster Run, Jump & Dash CD',
      step: snapshot.upgradeSteps.agi,
    },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#050b0c]/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded border border-[#2b474a] bg-[#0c1719] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#22393c] pb-4">
          <div>
            <p className="text-xs font-medium text-[#d6312d]">{lantern.zone}</p>
            <h2 className="font-display text-xl font-bold text-[#eaf2f1]">
              {lantern.label} Sanctuary
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[11px] text-[#93aba9]">Available Embers</p>
              <p className="font-mono-tabular text-base font-semibold text-[#f59e0b]">
                {snapshot.embers}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sanctuary"
              className="rounded p-1.5 text-[#93aba9] hover:bg-[#172c2e] hover:text-[#eaf2f1]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Stat Upgrades */}
        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#93aba9]">
            <span className="font-semibold text-[#eaf2f1]">Soul Upgrades</span>
            <span className="font-mono-tabular">
              Next Upgrade Cost: {nextCost} Embers
            </span>
          </div>

          <div className="divide-y divide-[#1b3033] border-y border-[#1b3033]">
            {statRows.map((row) => {
              const maxed = row.step >= PLAYER_CONFIG.maxSteps;
              const canAfford = !maxed && snapshot.embers >= nextCost;
              return (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-sm font-semibold text-[#eaf2f1]">
                        {row.label}
                      </span>
                      <span className="font-mono-tabular text-xs text-[#38bdf8]">
                        {row.current}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#93aba9]">
                        Lv {row.step}/{PLAYER_CONFIG.maxSteps}
                      </span>
                    </div>
                    <p className="text-xs text-[#93aba9]">{row.delta}</p>
                  </div>

                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onUpgrade(row.key)}
                    className={`rounded px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d] ${
                      maxed
                        ? 'bg-[#122224] text-[#6d8789] cursor-default'
                        : canAfford
                          ? 'bg-[#d6312d] text-[#eaf2f1] hover:bg-[#be2824]'
                          : 'bg-[#122224] text-[#6d8789] cursor-not-allowed'
                    }`}
                  >
                    {maxed ? 'Maxed' : `Upgrade (${nextCost})`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cursed Charms (2 Slots per D-16) */}
        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#eaf2f1]">
              Cursed Charms ({snapshot.equippedCharms.length}/2 Equipped)
            </span>
            <span className="text-[#93aba9]">
              Shards Collected: {snapshot.shardsCollected}/1 in Act 1
            </span>
          </div>

          {snapshot.unlockedCharms.length === 0 ? (
            <p className="rounded border border-[#1b3033] bg-[#081012] p-3.5 text-xs text-[#93aba9]">
              No charms discovered yet. Explore the elevated alcove in Route 4: Burial
              Mounds to uncover the Vampire Fang secret chest.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {snapshot.unlockedCharms.map((cid) => {
                const charm = CHARMS_CATALOG[cid];
                if (!charm) return null;
                const equipped = snapshot.equippedCharms.includes(cid);
                return (
                  <div
                    key={cid}
                    className="flex items-center justify-between gap-3 rounded border border-[#274144] bg-[#081012] p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#eaf2f1]">
                        {charm.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#93aba9]">
                        {charm.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleCharm(cid)}
                      className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        equipped
                          ? 'bg-[#1e3b3a] text-[#eaf2f1] hover:bg-[#274c4b]'
                          : 'bg-[#122224] text-[#cfe0de] hover:bg-[#1a3134]'
                      }`}
                    >
                      {equipped ? 'Equipped' : 'Equip'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded bg-[#1a3335] px-5 py-2 text-xs font-semibold text-[#eaf2f1] hover:bg-[#244447] transition-colors"
          >
            Return to Path
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Tactical Map Modal (Attached Bamboo Graveyard Illustration + Progress)  */
/* -------------------------------------------------------------------------- */

interface TacticalMapModalProps {
  mapImage: string;
  playerX: number;
  levelWidth: number;
  currentZone: string;
  litLanternCount: number;
  shardsCollected: number;
  chestFound: boolean;
  onClose: () => void;
}

export function TacticalMapModal({
  mapImage,
  playerX,
  levelWidth,
  currentZone,
  litLanternCount,
  shardsCollected,
  chestFound,
  onClose,
}: TacticalMapModalProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const progressPct = Math.max(
    4,
    Math.min(96, (playerX / Math.max(1, levelWidth)) * 100)
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#050b0c]/85 p-4 backdrop-blur-xs">
      <div className="w-full max-w-4xl rounded border border-[#2b474a] bg-[#0c1719] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#eaf2f1]">
              Act 1 Tactical Map — Bamboo Graveyard
            </h2>
            <p className="text-xs text-[#93aba9]">
              Current Location: {currentZone} · Lanterns {litLanternCount}/3 · Shard{' '}
              {shardsCollected}/1 · Secret Chest {chestFound ? 'Found' : 'Hidden'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tactical map"
            className="rounded p-1.5 text-[#93aba9] hover:bg-[#172c2e] hover:text-[#eaf2f1]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative overflow-hidden rounded border border-[#233b3e] bg-[#071012] aspect-video">
          {!imgFailed ? (
            <img
              src={mapImage}
              alt="Level 1 Bamboo Graveyard tactical map"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-[#93aba9]">
              Bamboo Graveyard Layout: Route 1 → Pit of Whispers → Broken Bridge → Burial
              Mounds → Taketsu
            </div>
          )}

          {/* Horizontal Progress Indicator Track */}
          <div className="absolute inset-x-4 bottom-3 rounded bg-[#071012]/90 px-4 py-2.5 border border-[#274144]">
            <div className="mb-1.5 flex justify-between text-[11px] text-[#93aba9] font-mono-tabular">
              <span>Burning Home</span>
              <span>Pit of Whispers</span>
              <span>Broken Bridge</span>
              <span>Burial Mounds</span>
              <span>Graveyard Gate</span>
            </div>
            <div className="relative h-2 w-full rounded-full bg-[#172b2d]">
              <div
                className="h-full rounded-full bg-[#d6312d]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded bg-[#1a3335] px-5 py-2 text-xs font-semibold text-[#eaf2f1] hover:bg-[#244447]"
          >
            Resume (M)
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Pause & Settings Modal                                                  */
/* -------------------------------------------------------------------------- */

interface PauseModalProps {
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
  onResume: () => void;
  onRespawnLantern: () => void;
  onRestartAct: () => void;
  onExitToTitle: () => void;
}

export function PauseModal({
  settings,
  onUpdateSettings,
  onResume,
  onRespawnLantern,
  onRestartAct,
  onExitToTitle,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#050b0c]/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded border border-[#2b474a] bg-[#0c1719] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-[#22393c] pb-3">
          <h2 className="font-display text-xl font-bold text-[#eaf2f1]">Paused</h2>
          <button
            type="button"
            onClick={onResume}
            aria-label="Resume game"
            className="rounded p-1.5 text-[#93aba9] hover:bg-[#172c2e] hover:text-[#eaf2f1]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Settings Toggles */}
        <div className="space-y-3 text-sm">
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-[#cfe0de]">Sound Effects</span>
            <input
              type="checkbox"
              checked={!settings.muted}
              onChange={(e) =>
                onUpdateSettings({ ...settings, muted: !e.target.checked })
              }
              className="h-4 w-4 accent-[#d6312d]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-[#cfe0de]">Combat Screen Shake</span>
            <input
              type="checkbox"
              checked={settings.screenShake}
              onChange={(e) =>
                onUpdateSettings({ ...settings, screenShake: e.target.checked })
              }
              className="h-4 w-4 accent-[#d6312d]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-[#cfe0de]">On-Screen Touch / Click Controls</span>
            <input
              type="checkbox"
              checked={settings.showTouchControls}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  showTouchControls: e.target.checked,
                })
              }
              className="h-4 w-4 accent-[#d6312d]"
            />
          </label>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 border-t border-[#22393c] pt-4">
          <button
            type="button"
            onClick={onResume}
            className="flex w-full items-center justify-center gap-2 rounded bg-[#d6312d] px-4 py-2.5 text-sm font-semibold text-[#eaf2f1] hover:bg-[#be2824]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Resume</span>
          </button>
          <button
            type="button"
            onClick={onRespawnLantern}
            className="flex w-full items-center justify-center gap-2 rounded border border-[#274144] bg-[#102022] px-4 py-2.5 text-xs font-semibold text-[#eaf2f1] hover:bg-[#172e31]"
          >
            <Flame className="h-4 w-4 text-[#d6312d]" />
            <span>Return to Last Soul Lantern</span>
          </button>
          <button
            type="button"
            onClick={onRestartAct}
            className="flex w-full items-center justify-center gap-2 rounded border border-[#274144] bg-[#102022] px-4 py-2.5 text-xs font-semibold text-[#eaf2f1] hover:bg-[#172e31]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restart Act 1</span>
          </button>
          <button
            type="button"
            onClick={onExitToTitle}
            className="flex w-full items-center justify-center gap-2 rounded px-4 py-2 text-xs font-medium text-[#93aba9] hover:text-[#eaf2f1]"
          >
            <Home className="h-4 w-4" />
            <span>Exit to Chapters</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Act 1 Completion — Shadow Rank & Score Summary Modal                    */
/* -------------------------------------------------------------------------- */

interface RankSummaryModalProps {
  breakdown: ScoreBreakdown;
  record: ActRecord | null;
  onPlayAgain: () => void;
  onBackToChapters: () => void;
}

export function RankSummaryModal({
  breakdown,
  record,
  onPlayAgain,
  onBackToChapters,
}: RankSummaryModalProps) {
  const rankColor =
    breakdown.rank === 'S'
      ? 'text-[#f59e0b]'
      : breakdown.rank === 'A'
        ? 'text-[#38bdf8]'
        : breakdown.rank === 'B'
          ? 'text-[#eaf2f1]'
          : 'text-[#93aba9]';

  const scoreLines = [
    {
      label: `Enemies Defeated (${breakdown.enemiesDefeated})`,
      value: breakdown.enemiesScore,
    },
    {
      label: `Steel Deflects (${breakdown.deflectCount} × 150)`,
      value: breakdown.deflectsScore,
    },
    {
      label: 'Vanguard Lieutenant Taketsu Defeated',
      value: breakdown.bossScore,
    },
    {
      label: `Soul Embers Collected (${breakdown.totalEmbersCollected} × 2)`,
      value: breakdown.embersScore,
    },
    {
      label: `Secrets (Shard ${breakdown.shardsFound}/1 · Chest ${breakdown.chestFound ? '1/1' : '0/1'})`,
      value: breakdown.secretsScore,
    },
    {
      label: `Speed Bonus (${formatDuration(breakdown.elapsedSec)})`,
      value: breakdown.speedBonus,
    },
    {
      label: `Survival Bonus (${breakdown.deaths} Deaths)`,
      value: breakdown.survivalBonus,
    },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#050b0c]/90 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded border border-[#2b474a] bg-[#0c1719] p-6 shadow-2xl space-y-6">
        <div className="flex flex-col gap-4 border-b border-[#22393c] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#d6312d]">
              Act 1 Complete · Graveyard Gate Cleared
            </p>
            <h2 className="font-display text-2xl font-bold text-[#eaf2f1]">
              Bamboo Graveyard
            </h2>
            <p className="mt-1 text-xs italic text-[#93aba9]">
              "The Lord said you'd come. He said you'd never reach the Spire." — Taketsu
            </p>
          </div>

          <div className="flex items-center gap-4 border-t border-[#1e3437] pt-3 sm:border-t-0 sm:pt-0">
            <div className="text-right">
              <p className="text-[11px] text-[#93aba9]">Shadow Rank</p>
              <p className="font-mono-tabular text-xs text-[#cfe0de]">
                {breakdown.isNewBest ? 'New Personal Best' : `Best: Rank ${record?.bestRank ?? breakdown.rank}`}
              </p>
            </div>
            <div
              className={`font-display text-6xl font-bold leading-none ${rankColor}`}
            >
              {breakdown.rank}
            </div>
          </div>
        </div>

        {/* Itemized Score Table */}
        <div className="space-y-2 text-sm">
          {scoreLines.map((line) => (
            <div
              key={line.label}
              className="flex items-center justify-between border-b border-[#162729] py-1.5 text-xs"
            >
              <span className="text-[#b9cecc]">{line.label}</span>
              <span className="font-mono-tabular font-semibold text-[#eaf2f1]">
                +{line.value.toLocaleString()}
              </span>
            </div>
          ))}

          <div className="flex items-baseline justify-between pt-3">
            <span className="font-display text-base font-bold text-[#eaf2f1]">
              Total Act Score
            </span>
            <span className="font-mono-tabular text-2xl font-bold text-[#f59e0b]">
              {breakdown.totalScore.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Next Chapter Teaser */}
        <div className="flex items-start gap-3 rounded border border-[#22393c] bg-[#081012] p-3.5 text-xs text-[#93aba9]">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#f59e0b]" />
          <p>
            <span className="font-semibold text-[#eaf2f1]">
              Ready for Act 2: Sunken Forge?
            </span>{' '}
            Your Act 1 rank and score are saved. Once you finish testing Bamboo Graveyard,
            say the word to unlock Sunken Forge, Ash Veil, and Forge Warden Gorai.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onBackToChapters}
            className="inline-flex items-center gap-2 rounded border border-[#274144] bg-[#102022] px-4 py-2.5 text-xs font-semibold text-[#eaf2f1] hover:bg-[#172e31]"
          >
            <Shield className="h-4 w-4" />
            <span>Chapters & Roadmap</span>
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 rounded bg-[#d6312d] px-5 py-2.5 text-xs font-semibold text-[#eaf2f1] hover:bg-[#be2824]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
