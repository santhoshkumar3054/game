import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Map, Volume2, VolumeX, Lock } from 'lucide-react';
import { ACTS_ROADMAP, formatDuration } from '../game/config';
import { renderAmbientTitleScene } from '../game/renderer';
import type { ActRecord, CheckpointSnapshot } from '../game/types';

interface TitleScreenProps {
  checkpoint: CheckpointSnapshot | null;
  act1Record: ActRecord | null;
  muted: boolean;
  onToggleMute: () => void;
  onStartNewAct1: () => void;
  onContinueAct1: () => void;
}

export function TitleScreen({
  checkpoint,
  act1Record,
  muted,
  onToggleMute,
  onStartNewAct1,
  onContinueAct1,
}: TitleScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedActIndex, setSelectedActIndex] = useState(0);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const loop = (now: number) => {
      const elapsed = (now - start) / 1000;
      renderAmbientTitleScene(ctx, window.innerWidth, window.innerHeight, elapsed);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const selectedAct = ACTS_ROADMAP[selectedActIndex];
  const hasSavedRun = Boolean(checkpoint && checkpoint.litLanternIds.length > 0);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#071012] text-[#eaf2f1]">
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Contrast scrim for crisp readability */}
      <div
        className="pointer-events-none fixed inset-0 bg-gradient-to-r from-[#071012]/90 via-[#071012]/65 to-[#071012]/75"
        aria-hidden="true"
      />

      {/* Clean single-row header */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-5">
        <span className="font-display text-base font-bold tracking-wider text-[#eaf2f1] whitespace-nowrap shrink-0">
          Kurogane
        </span>

        <div className="flex items-center gap-6 text-xs text-[#93aba9]">
          <span className="hidden sm:inline whitespace-nowrap">
            Act 1 Playable · Acts 2–4 Roadmap
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            className="flex items-center gap-2 text-xs font-medium text-[#cfe0de] hover:text-[#eaf2f1] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d] rounded px-2 py-1"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{muted ? 'Muted' : 'Audio On'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Split */}
      <main className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 pt-4 pb-12 lg:grid-cols-12 lg:items-start">
        {/* Left Hero Column */}
        <section className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium tracking-widest text-[#93aba9]">
              Act 1 · Bamboo Graveyard
            </p>
            <h1 className="font-display text-balance-title text-4xl font-bold leading-tight tracking-wide text-[#eaf2f1] sm:text-5xl">
              Kurogane: The Unbroken Shadow
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#b9cecc]">
              Lord Kageyama has taken Sora to the Obsidian Spire. Bound to a blade spirit
              that refuses to let you die, cut through four deadly routes, kindle crimson
              Soul Lanterns, and defeat Vanguard Lieutenant Taketsu at the Graveyard Gate.
            </p>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            {hasSavedRun ? (
              <>
                <button
                  type="button"
                  onClick={onContinueAct1}
                  className="inline-flex items-center gap-2.5 rounded bg-[#d6312d] px-6 py-3 text-sm font-semibold text-[#eaf2f1] transition-colors hover:bg-[#be2824] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eaf2f1]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Continue Act 1</span>
                </button>
                <button
                  type="button"
                  onClick={onStartNewAct1}
                  className="inline-flex items-center gap-2 rounded border border-[#2d4c4e] bg-[#0f1c1e]/85 px-5 py-3 text-sm font-medium text-[#eaf2f1] transition-colors hover:bg-[#16292c] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>New Run</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onStartNewAct1}
                className="inline-flex items-center gap-2.5 rounded bg-[#d6312d] px-7 py-3.5 text-sm font-semibold text-[#eaf2f1] transition-colors hover:bg-[#be2824] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eaf2f1]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Act 1</span>
              </button>
            )}
          </div>

          {/* Saved Checkpoint / Personal Best Metadata (Unboxed, Tabular) */}
          <div className="space-y-2 border-t border-[#233b3e]/80 pt-5 text-sm">
            {hasSavedRun && checkpoint && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#93aba9]">
                <span className="font-medium text-[#eaf2f1]">Active Checkpoint</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {checkpoint.litLanternIds.length}/3 Lanterns
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-[#f59e0b]">
                  {checkpoint.embers} Embers
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {formatDuration(checkpoint.elapsedSec)}
                </span>
              </div>
            )}

            {act1Record ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#93aba9]">
                <span className="font-medium text-[#eaf2f1]">Act 1 Personal Best</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular font-semibold text-[#f59e0b]">
                  Rank {act1Record.bestRank}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {act1Record.bestScore.toLocaleString()} pts
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  Best {formatDuration(act1Record.fastestSec)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {act1Record.fewestDeaths} deaths
                </span>
              </div>
            ) : (
              <p className="text-xs text-[#93aba9]">
                Shadow Rank S requires 4,500+ points and 2 or fewer deaths across all four
                routes and Taketsu.
              </p>
            )}
          </div>

          {/* Keyboard Controls Grid */}
          <div className="border-t border-[#233b3e]/80 pt-5">
            <h2 className="mb-3 text-sm font-semibold text-[#eaf2f1]">Controls</h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-3">
              {[
                ['A / D or Arrows', 'Move'],
                ['Space / W', 'Jump · Double Jump · Wall-Jump'],
                ['J', 'Twin Blade 3-Hit Slash'],
                ['K / Shift', 'Wraith Dash (slices enemies)'],
                ['L', 'Obsidian Shuriken'],
                ['U', 'Steel Deflect (parry +20 SP)'],
                ['E', 'Upgrade at Soul Lantern'],
                ['M', 'Tactical Map'],
                ['Esc', 'Pause & Settings'],
              ].map(([key, action]) => (
                <div key={key} className="flex flex-col gap-0.5">
                  <span className="font-mono-tabular font-semibold text-[#eaf2f1]">
                    {key}
                  </span>
                  <span className="text-[#93aba9]">{action}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column: Chapters & Attached Level Map Preview */}
        <section className="lg:col-span-6 rounded border border-[#233b3e] bg-[#0c1719]/90 p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Map className="h-4 w-4 text-[#93aba9]" />
              <h2 className="text-sm font-semibold text-[#eaf2f1]">
                Chapters & Level Maps
              </h2>
            </div>
            <span className="text-xs text-[#93aba9]">Act 1 Live · Acts 2–4 Next</span>
          </div>

          {/* Interactive Act Selector Tabs */}
          <div className="mb-4 grid grid-cols-4 gap-1.5 rounded bg-[#081012] p-1">
            {ACTS_ROADMAP.map((act, idx) => {
              const active = idx === selectedActIndex;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setSelectedActIndex(idx)}
                  className={`flex items-center justify-center gap-1.5 rounded px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d] ${
                    active
                      ? 'bg-[#172c2e] text-[#eaf2f1]'
                      : 'text-[#88a3a1] hover:text-[#eaf2f1]'
                  }`}
                >
                  <span>Act {act.actNumber}</span>
                  {act.status === 'upcoming' && <Lock className="h-3 w-3 opacity-70" />}
                </button>
              );
            })}
          </div>

          {/* Map Illustration Slot */}
          <div className="relative mb-4 aspect-video w-full overflow-hidden rounded border border-[#22393c] bg-[#071012]">
            {selectedAct.mapImage && !imgError[selectedAct.id] ? (
              <img
                src={selectedAct.mapImage}
                alt={`Level ${selectedAct.actNumber}: ${selectedAct.name} map design`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgError((prev) => ({ ...prev, [selectedAct.id]: true }))
                }
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0d0a14] via-[#271742] to-[#3d1120] p-6 text-center">
                <p className="font-display text-lg font-semibold text-[#eaf2f1]">
                  Act 4: Obsidian Spire
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#c7b9d8]">
                  Vertical fortress ascent with crushing pistons, abyssal beams, and
                  Lord Kageyama at the rooftop altar.
                </p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071012]/90 via-[#071012]/40 to-transparent px-4 py-3">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-base font-bold text-[#eaf2f1]">
                  Act {selectedAct.actNumber}: {selectedAct.name}
                </h3>
                <span className="text-xs text-[#cfe0de] whitespace-nowrap">
                  {selectedAct.status === 'playable' ? 'Playable Now' : 'Next Milestone'}
                </span>
              </div>
            </div>
          </div>

          {/* Selected Act Details */}
          <div className="space-y-2.5 text-xs">
            <p className="leading-relaxed text-[#b9cecc]">{selectedAct.summary}</p>
            <div className="flex flex-wrap items-center gap-2 text-[#93aba9]">
              <span className="font-medium text-[#eaf2f1]">Boss: {selectedAct.boss}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedAct.mechanics}</span>
            </div>

            {selectedAct.status === 'playable' ? (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={hasSavedRun ? onContinueAct1 : onStartNewAct1}
                  className="w-full rounded bg-[#183133] px-4 py-2.5 text-xs font-semibold text-[#eaf2f1] transition-colors hover:bg-[#214245] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d]"
                >
                  {hasSavedRun
                    ? 'Resume Bamboo Graveyard'
                    : 'Enter Bamboo Graveyard'}
                </button>
              </div>
            ) : (
              <p className="pt-2 text-xs text-[#88a3a1]">
                Built on the same modular level engine—ready to unlock after you test and
                complete Act 1.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
