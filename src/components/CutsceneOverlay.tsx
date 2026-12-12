import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { CUTSCENE_C0 } from '../game/config';
import type { CutsceneSlide } from '../game/types';

interface CutsceneOverlayProps {
  onFinish: () => void;
}

function CutsceneArtwork({ scene }: { scene: CutsceneSlide['scene'] }) {
  if (scene === 'village') {
    return (
      <svg
        viewBox="0 0 800 360"
        className="h-full w-full"
        role="img"
        aria-label="Peaceful mountain home under moonlight"
      >
        <defs>
          <linearGradient id="v-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#071012" />
            <stop offset="100%" stopColor="#1e3b3a" />
          </linearGradient>
        </defs>
        <rect width="800" height="360" fill="url(#v-sky)" />
        <circle cx="580" cy="90" r="42" fill="#eaf2f1" opacity="0.9" />
        <circle cx="580" cy="90" r="95" fill="#eaf2f1" opacity="0.09" />
        <path d="M0 360 L0 250 L180 180 L360 230 L560 155 L800 220 L800 360 Z" fill="#0d1e20" />
        <path d="M0 360 L0 295 Q280 265 540 288 T800 278 L800 360 Z" fill="#070e10" />
        {/* Mountain cottage silhouette */}
        <path d="M240 285 L240 230 L325 190 L410 230 L410 285 Z" fill="#05090a" />
        <rect x="308" y="242" width="34" height="24" fill="#f59e0b" opacity="0.7" />
        {/* Bamboo stalks */}
        <line x1="90" y1="360" x2="105" y2="0" stroke="#081214" strokeWidth="10" />
        <line x1="125" y1="360" x2="118" y2="0" stroke="#0a181a" strokeWidth="7" />
        <line x1="690" y1="360" x2="675" y2="0" stroke="#081214" strokeWidth="11" />
      </svg>
    );
  }

  if (scene === 'attack') {
    return (
      <svg
        viewBox="0 0 800 360"
        className="h-full w-full"
        role="img"
        aria-label="Iron Legion raid and burning cottage"
      >
        <defs>
          <linearGradient id="a-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#12080a" />
            <stop offset="65%" stopColor="#3b1514" />
            <stop offset="100%" stopColor="#7a2418" />
          </linearGradient>
        </defs>
        <rect width="800" height="360" fill="url(#a-sky)" />
        {/* Flames */}
        <path d="M180 295 Q230 175 290 250 Q330 140 390 295 Z" fill="#f59e0b" opacity="0.65" />
        <path d="M220 295 Q265 195 315 265 Q350 185 375 295 Z" fill="#d6312d" opacity="0.78" />
        <path d="M0 360 L0 280 L800 280 L800 360 Z" fill="#080c0d" />
        {/* Iron Legion spears */}
        <line x1="510" y1="280" x2="480" y2="120" stroke="#0b0f11" strokeWidth="5" />
        <line x1="560" y1="280" x2="545" y2="115" stroke="#0b0f11" strokeWidth="5" />
        <line x1="620" y1="280" x2="635" y2="125" stroke="#0b0f11" strokeWidth="5" />
        {/* Kageyama imposing silhouette */}
        <path d="M555 280 L570 175 L615 175 L635 280 Z" fill="#050809" />
        <circle cx="592" cy="158" r="18" fill="#050809" />
        <rect x="583" y="155" width="12" height="3" fill="#d6312d" />
      </svg>
    );
  }

  if (scene === 'fallen') {
    return (
      <svg
        viewBox="0 0 800 360"
        className="h-full w-full"
        role="img"
        aria-label="Kurogane fallen in ash as twin blades awaken"
      >
        <defs>
          <radialGradient id="f-glow" cx="50%" cy="68%" r="42%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#1e3b3a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#070e10" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="360" fill="#070e10" />
        <rect width="800" height="360" fill="url(#f-glow)" />
        <path d="M0 360 L0 265 Q400 245 800 268 L800 360 Z" fill="#05090a" />
        {/* Crossed glowing twin blades emerging from earth */}
        <line x1="355" y1="275" x2="445" y2="135" stroke="#eaf2f1" strokeWidth="5" />
        <line x1="445" y1="275" x2="355" y2="135" stroke="#38bdf8" strokeWidth="5" />
        <circle cx="400" cy="205" r="24" fill="#38bdf8" opacity="0.22" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 360"
      className="h-full w-full"
      role="img"
      aria-label="Crimson Soul Lantern ignites in the misty bamboo forest"
    >
      <defs>
        <radialGradient id="w-glow" cx="50%" cy="52%" r="40%">
          <stop offset="0%" stopColor="#d6312d" stopOpacity="0.58" />
          <stop offset="50%" stopColor="#d6312d" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#071012" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="360" fill="#091517" />
      <rect width="800" height="360" fill="url(#w-glow)" />
      {/* Crimson Soul Lantern */}
      <rect x="382" y="160" width="36" height="44" fill="#d6312d" />
      <rect x="392" y="170" width="16" height="24" fill="#ffaba0" />
      <path d="M358 160 L400 132 L442 160 Z" fill="#0c1719" />
      <rect x="388" y="204" width="24" height="80" fill="#0c1719" />
      <path d="M0 360 L0 280 L800 280 L800 360 Z" fill="#05090a" />
      {/* Kurogane standing with crimson scarf */}
      <path d="M278 280 L288 205 L312 205 L322 280 Z" fill="#05090a" />
      <circle cx="300" cy="190" r="14" fill="#05090a" />
      <rect x="303" y="187" width="8" height="3" fill="#eaf2f1" />
      <path d="M292 204 Q245 215 210 202" stroke="#d6312d" strokeWidth="6" fill="none" />
    </svg>
  );
}

export function CutsceneOverlay({ onFinish }: CutsceneOverlayProps) {
  const [index, setIndex] = useState(0);
  const slide = CUTSCENE_C0[index];
  const isLast = index === CUTSCENE_C0.length - 1;

  const advance = () => {
    if (isLast) {
      onFinish();
    } else {
      setIndex((prev) => prev + 1);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (index >= CUTSCENE_C0.length - 1) onFinish();
        else setIndex((prev) => prev + 1);
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onFinish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, onFinish]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060c0e] p-6">
      <div className="w-full max-w-4xl space-y-6">
        <div className="flex items-center justify-between text-xs text-[#93aba9]">
          <span className="font-mono-tabular">
            Prologue · {index + 1} / {CUTSCENE_C0.length}
          </span>
          <button
            type="button"
            onClick={onFinish}
            className="text-xs font-medium text-[#93aba9] hover:text-[#eaf2f1] transition-colors px-2 py-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6312d]"
          >
            Skip
          </button>
        </div>

        <div className="overflow-hidden rounded border border-[#233b3e] bg-[#081012] aspect-[20/9]">
          <CutsceneArtwork scene={slide.scene} />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="font-display text-xl font-semibold text-[#eaf2f1] sm:text-2xl">
              {slide.caption}
            </p>
            <p className="text-sm text-[#93aba9]">{slide.subline}</p>
          </div>

          <button
            type="button"
            onClick={advance}
            className="inline-flex items-center justify-center gap-2 rounded bg-[#d6312d] px-5 py-2.5 text-sm font-semibold text-[#eaf2f1] hover:bg-[#be2824] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eaf2f1]"
          >
            <span>{isLast ? 'Begin Act 1' : 'Next'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
