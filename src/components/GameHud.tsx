import { Map, Pause, Volume2, VolumeX } from 'lucide-react';
import { formatDuration } from '../game/config';
import type { HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  showTouchControls: boolean;
  onOpenMap: () => void;
  onOpenPause: () => void;
  onToggleMute: () => void;
  onOpenSanctuary: () => void;
  onTouchMove: (dir: 'left' | 'right', pressed: boolean) => void;
  onTouchAction: (
    action: 'jump' | 'jumpRelease' | 'attack' | 'dash' | 'shuriken' | 'deflect'
  ) => void;
}

export function GameHud({
  hud,
  muted,
  showTouchControls,
  onOpenMap,
  onOpenPause,
  onToggleMute,
  onOpenSanctuary,
  onTouchMove,
  onTouchAction,
}: GameHudProps) {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const spPct = Math.max(0, Math.min(100, (hud.sp / Math.max(1, hud.maxSp)) * 100));
  const bossPct = Math.max(
    0,
    Math.min(100, (hud.boss.hp / Math.max(1, hud.boss.maxHp)) * 100)
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Row: Left Meters & Right Score/Controls */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: HP, SP, Zone */}
        <div className="w-56 space-y-2 sm:w-64">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#eaf2f1]">
                HP{hud.poisonTimer > 0 ? ' · Poisoned' : ''}
              </span>
              <span className="font-mono-tabular text-[#cfe0de]">
                {hud.hp} / {hud.maxHp}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-sm bg-[#081012]/90 ring-1 ring-[#274144]">
              <div
                className="h-full bg-[#d6312d] transition-[width] duration-100"
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#93aba9]">SP</span>
              <span className="font-mono-tabular text-[#93aba9]">
                {hud.sp} / {hud.maxSp}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#081012]/90 ring-1 ring-[#274144]">
              <div
                className="h-full bg-[#38bdf8] transition-[width] duration-100"
                style={{ width: `${spPct}%` }}
              />
            </div>
          </div>

          <p className="truncate text-[11px] font-medium text-[#93aba9]">
            {hud.currentZone}
          </p>
        </div>

        {/* Top-Right: Embers, Shards, Score, Time, Utility Icons */}
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-3 text-xs text-[#cfe0de]">
            <span className="font-mono-tabular font-semibold text-[#f59e0b]">
              {hud.embers} Embers
            </span>
            <span aria-hidden="true" className="text-[#4a6668]">
              ·
            </span>
            <span className="font-mono-tabular">
              Shards {hud.shards}/{hud.totalShardsInAct}
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#4a6668]">
              ·
            </span>
            <span className="hidden sm:inline font-mono-tabular">
              Score {hud.score.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-[11px] text-[#93aba9] font-mono-tabular">
              <span>{formatDuration(hud.elapsedSec)}</span>
              <span aria-hidden="true">·</span>
              <span>Deaths {hud.deaths}</span>
              {hud.comboCount >= 2 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#38bdf8] font-semibold">
                    {hud.comboCount} Hit
                  </span>
                </>
              )}
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenMap}
                title="Tactical Map (M)"
                aria-label="Open tactical map"
                className="flex h-9 w-9 items-center justify-center rounded border border-[#274144] bg-[#0b1517]/85 text-[#cfe0de] hover:bg-[#142629] hover:text-[#eaf2f1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d]"
              >
                <Map className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                title={muted ? 'Unmute Audio' : 'Mute Audio'}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="flex h-9 w-9 items-center justify-center rounded border border-[#274144] bg-[#0b1517]/85 text-[#cfe0de] hover:bg-[#142629] hover:text-[#eaf2f1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d]"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onOpenPause}
                title="Pause (Esc)"
                aria-label="Pause game"
                className="flex h-9 w-9 items-center justify-center rounded border border-[#274144] bg-[#0b1517]/85 text-[#cfe0de] hover:bg-[#142629] hover:text-[#eaf2f1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d]"
              >
                <Pause className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Center-Top Subtle Whisper or Tutorial Prompt */}
      <div className="mx-auto flex max-w-lg flex-col items-center gap-2 text-center">
        {hud.activeWhisper && (
          <div className="rounded border border-[#2b474a] bg-[#091315]/90 px-4 py-2.5">
            <p className="text-[11px] font-medium text-[#d6312d]">
              {hud.activeWhisper.speaker}
            </p>
            <p className="mt-0.5 font-display text-sm text-[#eaf2f1]">
              {hud.activeWhisper.text}
            </p>
          </div>
        )}

        {!hud.activeWhisper && hud.nearLantern && (
          <div className="pointer-events-auto">
            <button
              type="button"
              onClick={onOpenSanctuary}
              className="rounded border border-[#d6312d]/70 bg-[#0b1517]/95 px-4 py-2 text-xs font-semibold text-[#eaf2f1] hover:bg-[#1a1214] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d]"
            >
              Press E · Rest & Upgrade at {hud.nearLantern.label}
            </button>
          </div>
        )}

        {!hud.activeWhisper && !hud.nearLantern && hud.activeHint && !hud.boss.active && (
          <div className="rounded border border-[#22393c]/80 bg-[#081012]/80 px-3.5 py-2">
            <p className="text-xs font-semibold text-[#eaf2f1]">
              {hud.activeHint.title}
            </p>
            <p className="mt-0.5 text-xs text-[#93aba9]">{hud.activeHint.text}</p>
          </div>
        )}
      </div>

      {/* Bottom Row: Ability Cooldowns & Boss Bar */}
      <div className="space-y-3">
        {/* Boss Health Bar (Bottom Center per §4.9) */}
        {hud.boss.active && (
          <div className="mx-auto w-full max-w-xl space-y-1.5">
            <div className="flex items-baseline justify-between text-xs">
              <div>
                <span className="font-display text-sm font-bold text-[#eaf2f1]">
                  {hud.boss.title} {hud.boss.name}
                </span>
                <span className="ml-2 text-[#93aba9]">
                  Phase {hud.boss.phase}
                  {hud.boss.finisherReady ? ' · Kneeling — Strike to Finish!' : ''}
                </span>
              </div>
              <span className="font-mono-tabular text-[#cfe0de]">
                {hud.boss.hp} / {hud.boss.maxHp}
              </span>
            </div>
            <div className="relative h-3 w-full overflow-hidden rounded-sm bg-[#081012]/90 ring-1 ring-[#3d2527]">
              <div
                className="h-full bg-[#d6312d] transition-[width] duration-100"
                style={{ width: `${bossPct}%` }}
              />
              {/* 50% Phase II Tick Mark */}
              <div
                className="absolute inset-y-0 left-1/2 w-0.5 bg-[#eaf2f1]/80"
                aria-hidden="true"
              />
            </div>
          </div>
        )}

        <div className="flex items-end justify-between gap-4">
          {/* Bottom-Left Ability Cooldown Bar */}
          <div className="flex items-center gap-2">
            {[
              { label: 'Slash', key: 'J', cd: 0, max: 1 },
              {
                label: 'Dash',
                key: 'K',
                cd: hud.cooldowns.dash,
                max: hud.cooldowns.dashMax,
              },
              {
                label: 'Shuriken',
                key: 'L',
                cd: hud.cooldowns.shuriken,
                max: hud.cooldowns.shurikenMax,
              },
              {
                label: 'Deflect',
                key: 'U',
                cd: hud.cooldowns.deflect,
                max: hud.cooldowns.deflectMax,
              },
            ].map((ab) => {
              const pct = ab.cd > 0 ? Math.min(100, (ab.cd / ab.max) * 100) : 0;
              return (
                <div
                  key={ab.label}
                  className="relative flex h-12 w-12 flex-col items-center justify-center overflow-hidden rounded border border-[#274144] bg-[#0b1517]/85 text-center"
                >
                  {pct > 0 && (
                    <div
                      className="absolute inset-x-0 bottom-0 bg-[#1e3b3a]/70"
                      style={{ height: `${pct}%` }}
                    />
                  )}
                  <span className="relative font-mono-tabular text-xs font-semibold text-[#eaf2f1]">
                    {ab.key}
                  </span>
                  <span className="relative text-[10px] text-[#93aba9]">
                    {ab.cd > 0.05 ? `${ab.cd.toFixed(1)}s` : ab.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Optional On-Screen Touch / Click Fallback Controls */}
          {showTouchControls && (
            <div className="pointer-events-auto flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onPointerDown={() => onTouchMove('left', true)}
                  onPointerUp={() => onTouchMove('left', false)}
                  onPointerLeave={() => onTouchMove('left', false)}
                  className="flex h-11 w-11 items-center justify-center rounded border border-[#2d4c4e] bg-[#0b1517]/90 text-sm font-semibold text-[#eaf2f1] active:bg-[#1e3b3a]"
                >
                  ←
                </button>
                <button
                  type="button"
                  onPointerDown={() => onTouchMove('right', true)}
                  onPointerUp={() => onTouchMove('right', false)}
                  onPointerLeave={() => onTouchMove('right', false)}
                  className="flex h-11 w-11 items-center justify-center rounded border border-[#2d4c4e] bg-[#0b1517]/90 text-sm font-semibold text-[#eaf2f1] active:bg-[#1e3b3a]"
                >
                  →
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onPointerDown={() => onTouchAction('jump')}
                  onPointerUp={() => onTouchAction('jumpRelease')}
                  className="h-11 rounded border border-[#2d4c4e] bg-[#0b1517]/90 px-3 text-xs font-semibold text-[#eaf2f1] active:bg-[#1e3b3a]"
                >
                  Jump
                </button>
                <button
                  type="button"
                  onPointerDown={() => onTouchAction('attack')}
                  className="h-11 rounded border border-[#d6312d]/70 bg-[#2a1214]/90 px-3 text-xs font-semibold text-[#eaf2f1] active:bg-[#d6312d]"
                >
                  Slash
                </button>
                <button
                  type="button"
                  onPointerDown={() => onTouchAction('dash')}
                  className="h-11 rounded border border-[#2d4c4e] bg-[#0b1517]/90 px-3 text-xs font-semibold text-[#38bdf8] active:bg-[#1e3b3a]"
                >
                  Dash
                </button>
                <button
                  type="button"
                  onPointerDown={() => onTouchAction('deflect')}
                  className="h-11 rounded border border-[#2d4c4e] bg-[#0b1517]/90 px-3 text-xs font-semibold text-[#eaf2f1] active:bg-[#1e3b3a]"
                >
                  Deflect
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
