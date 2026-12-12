import { useCallback, useEffect, useRef, useState } from 'react';
import { CutsceneOverlay } from './components/CutsceneOverlay';
import { GameHud } from './components/GameHud';
import {
  PauseModal,
  RankSummaryModal,
  SanctuaryModal,
  TacticalMapModal,
} from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { soundEngine } from './game/audio';
import { KuroganeEngine } from './game/engine';
import { ACT1_BAMBOO_GRAVEYARD } from './game/levels/act1';
import { renderGameCanvas } from './game/renderer';
import {
  clearCheckpoint,
  loadActRecords,
  loadCheckpoint,
  loadSettings,
  recordActCompletion,
  saveSettings,
} from './game/storage';
import type {
  ActRecord,
  AppScreen,
  CharmId,
  CheckpointSnapshot,
  HudSnapshot,
  LanternDef,
  ScoreBreakdown,
  StatKey,
  UserSettings,
} from './game/types';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('TITLE');
  const [settings, setSettings] = useState<UserSettings>(() => {
    const loaded = loadSettings();
    soundEngine.setMuted(loaded.muted);
    return loaded;
  });
  const [savedCheckpoint, setSavedCheckpoint] = useState<CheckpointSnapshot | null>(() =>
    loadCheckpoint()
  );
  const [records, setRecords] = useState<Record<string, ActRecord>>(() =>
    loadActRecords()
  );
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [activeLantern, setActiveLantern] = useState<LanternDef | null>(null);
  const [sanctuarySnap, setSanctuarySnap] = useState<CheckpointSnapshot | null>(null);
  const [summary, setSummary] = useState<ScoreBreakdown | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<KuroganeEngine | null>(null);
  const screenRef = useRef<AppScreen>(screen);
  screenRef.current = screen;

  const updateSettings = useCallback((next: UserSettings) => {
    setSettings(next);
    saveSettings(next);
    soundEngine.setMuted(next.muted);
    engineRef.current?.updateSettings(next);
  }, []);

  const toggleMute = useCallback(() => {
    setSettings((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveSettings(next);
      soundEngine.setMuted(next.muted);
      engineRef.current?.updateSettings(next);
      return next;
    });
  }, []);

  const bootEngine = useCallback(
    (snapshotToLoad: CheckpointSnapshot | null) => {
      const prevBest = loadActRecords().act1?.bestScore ?? 0;
      const engine = new KuroganeEngine(
        {
          onHudUpdate: (nextHud) => setHud(nextHud),
          onOpenSanctuary: (lantern) => {
            engine.clearInputs();
            setActiveLantern(lantern);
            setSanctuarySnap(JSON.parse(JSON.stringify(engine.snapshot)));
            setScreen('SANCTUARY');
          },
          onActComplete: (breakdown) => {
            engine.clearInputs();
            const updatedRecords = recordActCompletion('act1', breakdown);
            setRecords(updatedRecords);
            clearCheckpoint();
            setSavedCheckpoint(null);
            setSummary(breakdown);
            setScreen('SUMMARY');
          },
          onSnapshotSaved: (snap) => {
            setSavedCheckpoint(snap);
          },
        },
        settings,
        snapshotToLoad,
        prevBest
      );
      engineRef.current = engine;
    },
    [settings]
  );

  const handleStartNewAct1 = useCallback(() => {
    clearCheckpoint();
    setSavedCheckpoint(null);
    bootEngine(null);
    setScreen('CUTSCENE');
  }, [bootEngine]);

  const handleContinueAct1 = useCallback(() => {
    const snap = loadCheckpoint();
    bootEngine(snap);
    setScreen('PLAYING');
  }, [bootEngine]);

  const handleRestartAct1 = useCallback(() => {
    clearCheckpoint();
    setSavedCheckpoint(null);
    bootEngine(null);
    setScreen('PLAYING');
  }, [bootEngine]);

  const handleExitToTitle = useCallback(() => {
    engineRef.current?.clearInputs();
    setSavedCheckpoint(loadCheckpoint());
    setRecords(loadActRecords());
    setScreen('TITLE');
  }, []);

  // Main 120Hz fixed-timestep game loop + 60 FPS canvas render
  useEffect(() => {
    if (screen === 'TITLE' || screen === 'CUTSCENE') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    const FIXED_DT = 1 / 120;

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const engine = engineRef.current;
      if (engine) {
        if (screenRef.current === 'PLAYING') {
          accumulator += dt;
          while (accumulator >= FIXED_DT) {
            engine.step(FIXED_DT);
            accumulator -= FIXED_DT;
          }
        } else {
          accumulator = 0;
        }
        renderGameCanvas(ctx, engine, window.innerWidth, window.innerHeight);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [screen]);

  // Global keyboard bindings for gameplay & modal toggles
  useEffect(() => {
    if (screen === 'TITLE' || screen === 'CUTSCENE' || screen === 'SUMMARY') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        [
          'Space',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
        ].includes(e.code)
      ) {
        e.preventDefault();
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        if (screenRef.current === 'PLAYING') {
          engineRef.current?.clearInputs();
          setScreen('PAUSED');
        } else if (
          screenRef.current === 'PAUSED' ||
          screenRef.current === 'SANCTUARY' ||
          screenRef.current === 'MAP'
        ) {
          setScreen('PLAYING');
        }
        return;
      }

      if (e.code === 'KeyM') {
        e.preventDefault();
        if (screenRef.current === 'PLAYING') {
          engineRef.current?.clearInputs();
          setScreen('MAP');
        } else if (screenRef.current === 'MAP') {
          setScreen('PLAYING');
        }
        return;
      }

      if (screenRef.current === 'PLAYING') {
        engineRef.current?.handleKeyDown(e.code);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engineRef.current?.handleKeyUp(e.code);
    };

    const onBlur = () => {
      engineRef.current?.clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [screen]);

  const handleUpgradeStat = (stat: StatKey) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.upgradeStat(stat)) {
      setSanctuarySnap(JSON.parse(JSON.stringify(engine.snapshot)));
    }
  };

  const handleToggleCharm = (charmId: CharmId) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.toggleCharm(charmId)) {
      setSanctuarySnap(JSON.parse(JSON.stringify(engine.snapshot)));
    }
  };

  const handleOpenSanctuaryClick = () => {
    const engine = engineRef.current;
    if (!engine || !hud?.nearLantern) return;
    engine.clearInputs();
    setActiveLantern(hud.nearLantern);
    setSanctuarySnap(JSON.parse(JSON.stringify(engine.snapshot)));
    setScreen('SANCTUARY');
  };

  if (screen === 'TITLE') {
    return (
      <TitleScreen
        checkpoint={savedCheckpoint}
        act1Record={records.act1 ?? null}
        muted={settings.muted}
        onToggleMute={toggleMute}
        onStartNewAct1={handleStartNewAct1}
        onContinueAct1={handleContinueAct1}
      />
    );
  }

  if (screen === 'CUTSCENE') {
    return <CutsceneOverlay onFinish={() => setScreen('PLAYING')} />;
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#071012] select-none">
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="Kurogane Act 1 Bamboo Graveyard game viewport"
      />

      {hud && screen === 'PLAYING' && (
        <GameHud
          hud={hud}
          muted={settings.muted}
          showTouchControls={settings.showTouchControls}
          onOpenMap={() => {
            engineRef.current?.clearInputs();
            setScreen('MAP');
          }}
          onOpenPause={() => {
            engineRef.current?.clearInputs();
            setScreen('PAUSED');
          }}
          onToggleMute={toggleMute}
          onOpenSanctuary={handleOpenSanctuaryClick}
          onTouchMove={(dir, pressed) =>
            engineRef.current?.setVirtualMove(dir, pressed)
          }
          onTouchAction={(action) =>
            engineRef.current?.triggerVirtualAction(action)
          }
        />
      )}

      {screen === 'SANCTUARY' && activeLantern && sanctuarySnap && (
        <SanctuaryModal
          lantern={activeLantern}
          snapshot={sanctuarySnap}
          onUpgrade={handleUpgradeStat}
          onToggleCharm={handleToggleCharm}
          onClose={() => setScreen('PLAYING')}
        />
      )}

      {screen === 'MAP' && hud && (
        <TacticalMapModal
          mapImage={ACT1_BAMBOO_GRAVEYARD.mapImage}
          playerX={hud.playerX}
          levelWidth={hud.levelWidth}
          currentZone={hud.currentZone}
          litLanternCount={engineRef.current?.snapshot.litLanternIds.length ?? 0}
          shardsCollected={hud.shards}
          chestFound={
            engineRef.current?.snapshot.collectedPickups.includes('chest_a1') ??
            false
          }
          onClose={() => setScreen('PLAYING')}
        />
      )}

      {screen === 'PAUSED' && (
        <PauseModal
          settings={settings}
          onUpdateSettings={updateSettings}
          onResume={() => setScreen('PLAYING')}
          onRespawnLantern={() => {
            engineRef.current?.respawnAtLastLanternNow();
            setScreen('PLAYING');
          }}
          onRestartAct={handleRestartAct1}
          onExitToTitle={handleExitToTitle}
        />
      )}

      {screen === 'SUMMARY' && summary && (
        <RankSummaryModal
          breakdown={summary}
          record={records.act1 ?? null}
          onPlayAgain={handleRestartAct1}
          onBackToChapters={handleExitToTitle}
        />
      )}
    </div>
  );
}
