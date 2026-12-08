import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  HelpCircle,
  LayoutGrid,
  Music,
  Palette,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ComoJugarSection, SkinsSection, TemarioSection } from './components/MenuSections';
import { MUSIC_TRACKS, seminaryAudio, type MusicTrackId } from './game/audio';
import { LEVELS } from './game/levels';
import { SeminaryRunnerEngine } from './game/SeminaryRunnerEngine';
import {
  DEFAULT_DESIDIA_SKIN_ID,
  DEFAULT_OBJECT_SKIN_ID,
  DEFAULT_SEMINARISTA_SKIN_ID,
} from './game/skins';
import type { HudSnapshot, MenuSection } from './game/types';
import { WISDOM_ENTRIES } from './game/wisdomQuotes';

const INITIAL_HUD: HudSnapshot = {
  phase: 'menu',
  levelId: LEVELS[0].id,
  levelTitle: LEVELS[0].title,
  targetDistance: LEVELS[0].targetDistance,
  score: 0,
  bestScore: 0,
  distanceMeters: 0,
  medals: 0,
  totalMedals: 0,
  completedLevels: [],
  seminaristaSkinId: DEFAULT_SEMINARISTA_SKIN_ID,
  desidiaSkinId: DEFAULT_DESIDIA_SKIN_ID,
  objectSkinId: DEFAULT_OBJECT_SKIN_ID,
  speedKmh: 38,
  multiplier: 1,
  maxMultiplier: 1,
  multiplierProgress: 0,
  chaseDanger: 0.4,
  caughtReason: '',
  activePowerups: { shield: 0, magnet: 0, boots: 0, turbo: 0 },
  quiz: null,
  quizCorrectCount: 0,
  quizTotalCount: 0,
  ordinationAct: 0,
  webglError: null,
};

const ORDINATION_ACT_LABELS: Record<number, string> = {
  1: 'Acto I · Imposición de manos y oración consagratoria',
  2: 'Acto II · Imposición de la casulla sacerdotal',
  3: 'Acto III · Entrega del cáliz y primera bendición',
  4: 'Acto IV · ¡Júbilo y celebración en toda la Iglesia!',
};

const MENU_TABS: Array<{ id: MenuSection; label: string }> = [
  { id: 'niveles', label: 'Niveles' },
  { id: 'temario', label: 'Temario' },
  { id: 'skins', label: 'Skins' },
  { id: 'como_jugar', label: 'Cómo jugar' },
];

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SeminaryRunnerEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [menuSection, setMenuSection] = useState<MenuSection>('niveles');
  const [muted, setMuted] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<MusicTrackId>(() =>
    seminaryAudio.getSelectedTrack(),
  );
  const [musicMenuOpen, setMusicMenuOpen] = useState(false);
  const [victorySummaryHidden, setVictorySummaryHidden] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(() =>
    Math.floor(Math.random() * WISDOM_ENTRIES.length),
  );
  const [quoteVisible, setQuoteVisible] = useState(true);
  const quoteSwapTimeoutRef = useRef<number | null>(null);
  const musicDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new SeminaryRunnerEngine(container, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    seminaryAudio.startMenuMusic();

    const unlockOnGesture = () => {
      seminaryAudio.unlockMenuMusicIfNeeded();
    };
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      if (quoteSwapTimeoutRef.current !== null) {
        clearTimeout(quoteSwapTimeoutRef.current);
      }
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const advanceQuote = () => {
    if (quoteSwapTimeoutRef.current !== null) {
      clearTimeout(quoteSwapTimeoutRef.current);
    }
    setQuoteVisible(false);
    quoteSwapTimeoutRef.current = window.setTimeout(() => {
      setQuoteIndex((prev) => (prev + 1) % WISDOM_ENTRIES.length);
      setQuoteVisible(true);
    }, 150);
  };

  useEffect(() => {
    if (hud.phase !== 'menu') return;
    const timer = window.setInterval(() => {
      advanceQuote();
    }, 8500);
    return () => window.clearInterval(timer);
  }, [hud.phase, quoteIndex]);

  useEffect(() => {
    if (hud.phase === 'victory' && hud.levelId === 10) {
      setVictorySummaryHidden(true);
    }
  }, [hud.phase, hud.levelId]);

  useEffect(() => {
    if (!musicMenuOpen) return;
    const handleOutsideClick = (e: PointerEvent) => {
      if (musicDropdownRef.current && !musicDropdownRef.current.contains(e.target as Node)) {
        setMusicMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMusicMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('pointerdown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [musicMenuOpen]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    seminaryAudio.setMuted(next);
    if (!next) {
      if (hud.phase === 'menu') {
        seminaryAudio.startMenuMusic();
      } else if (hud.phase === 'playing') {
        seminaryAudio.startMusic();
      }
    }
  };

  const handleSelectTrack = (trackId: MusicTrackId) => {
    setSelectedTrack(trackId);
    seminaryAudio.setTrack(trackId);
    seminaryAudio.unlockMenuMusicIfNeeded();
    if (muted) {
      setMuted(false);
      seminaryAudio.setMuted(false);
    }
    if (hud.phase === 'menu') {
      seminaryAudio.startMenuMusic();
    } else if (hud.phase === 'playing') {
      seminaryAudio.startMusic();
    }
    setMusicMenuOpen(false);
  };

  const handleSelectLevel = (levelId: number) => {
    seminaryAudio.unlockMenuMusicIfNeeded();
    engineRef.current?.selectLevel(levelId);
  };

  const handleSelectMenuSection = (section: MenuSection) => {
    seminaryAudio.unlockMenuMusicIfNeeded();
    setMenuSection(section);
    engineRef.current?.setMenuSection(section);
  };

  const handleSelectSeminaristaSkin = (skinId: string) => {
    seminaryAudio.unlockMenuMusicIfNeeded();
    engineRef.current?.selectSeminaristaSkin(skinId);
  };

  const handleSelectDesidiaSkin = (skinId: string) => {
    seminaryAudio.unlockMenuMusicIfNeeded();
    engineRef.current?.selectDesidiaSkin(skinId);
  };

  const handleSelectObjectSkin = (skinId: string) => {
    seminaryAudio.unlockMenuMusicIfNeeded();
    engineRef.current?.selectObjectSkin(skinId);
  };

  const handleStart = (levelId?: number) => {
    setVictorySummaryHidden(false);
    setMusicMenuOpen(false);
    engineRef.current?.startGame(levelId ?? hud.levelId);
  };

  const handleReturnMenu = () => {
    setVictorySummaryHidden(false);
    setMusicMenuOpen(false);
    engineRef.current?.returnToMenu();
    engineRef.current?.setMenuSection(menuSection);
  };

  const handleTogglePause = () => {
    setMusicMenuOpen(false);
    engineRef.current?.togglePause();
  };

  const selectedLevel = LEVELS.find((l) => l.id === hud.levelId) ?? LEVELS[0];
  const currentTrackObj = MUSIC_TRACKS.find((t) => t.id === selectedTrack) ?? MUSIC_TRACKS[0];
  const currentQuote = WISDOM_ENTRIES[quoteIndex % WISDOM_ENTRIES.length];
  const distanceProgress = Math.min(1, hud.distanceMeters / Math.max(1, hud.targetDistance));

  const hasActivePowerups =
    hud.activePowerups.shield > 0 ||
    hud.activePowerups.magnet > 0 ||
    hud.activePowerups.boots > 0 ||
    hud.activePowerups.turbo > 0;

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#1b1410] select-none">
      {/* Dedicated isolated WebGL mount container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* WebGL Error Fallback */}
      {hud.webglError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#1b1410] p-6">
          <div className="max-w-md border border-amber-800/40 bg-[#251b15] p-6 text-center">
            <h2 className="font-display text-2xl font-bold text-amber-100">
              Gráficos 3D no disponibles
            </h2>
            <p className="mt-2 text-sm text-stone-300">{hud.webglError}</p>
          </div>
        </div>
      )}

      {/* Active HUD Layer */}
      <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          {hud.phase !== 'menu' ? (
            <div className="flex flex-wrap items-center gap-5 bg-[#1a130e]/85 border border-amber-200/15 px-4 py-2.5">
              <div className="min-w-[165px]">
                <div className="flex items-center justify-between gap-3 text-[11px] font-medium text-amber-300">
                  <span className="truncate max-w-[155px]">
                    {String(hud.levelId).padStart(2, '0')}. {hud.levelTitle}
                  </span>
                  <span className="font-mono-tabular text-stone-200 whitespace-nowrap">
                    {hud.distanceMeters.toLocaleString('es-ES')}/
                    {hud.targetDistance.toLocaleString('es-ES')} m
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-stone-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-transform duration-150 origin-left"
                    style={{ transform: `scaleX(${Math.max(0.03, distanceProgress)})` }}
                  />
                </div>
              </div>

              <div className="h-8 w-px bg-amber-100/15" />

              <div>
                <div className="text-[11px] font-medium tracking-wide text-amber-200/70">
                  Puntuación
                </div>
                <div className="font-mono-tabular text-lg sm:text-xl font-bold text-amber-50">
                  {hud.score.toLocaleString('es-ES')}
                </div>
              </div>

              <div className="h-8 w-px bg-amber-100/15" />

              <div>
                <div className="text-[11px] font-medium tracking-wide text-amber-200/70">
                  Medallas
                </div>
                <div className="font-mono-tabular text-lg sm:text-xl font-bold text-amber-400">
                  {hud.medals}
                </div>
              </div>

              <div className="h-8 w-px bg-amber-100/15" />

              <div className="min-w-[60px]">
                <div className="text-[11px] font-medium tracking-wide text-amber-200/70">
                  Racha
                </div>
                <div className="font-mono-tabular text-lg sm:text-xl font-bold text-amber-300">
                  x{hud.multiplier}
                </div>
                <div className="mt-1 h-1 w-full bg-stone-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-transform duration-100 origin-left"
                    style={{ transform: `scaleX(${hud.multiplierProgress})` }}
                  />
                </div>
              </div>

              <div className="hidden lg:block h-8 w-px bg-amber-100/15" />

              <div className="hidden lg:block min-w-[170px]">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-amber-200/75 whitespace-nowrap">
                  <span>Desidia Espiritual</span>
                  <span className="font-mono-tabular">
                    {hud.chaseDanger > 0.68 ? 'Muy cerca' : 'Detrás'}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-stone-800 overflow-hidden">
                  <div
                    className={`h-full transition-transform duration-150 origin-left ${
                      hud.chaseDanger > 0.68 ? 'bg-red-500' : 'bg-amber-500'
                    }`}
                    style={{ transform: `scaleX(${Math.max(0.12, hud.chaseDanger)})` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#1a130e]/85 border border-amber-200/15 px-4 py-2 text-xs text-stone-300">
              <span>Niveles completados: </span>
              <span className="font-mono-tabular font-semibold text-amber-300">
                {hud.completedLevels.length}/10
              </span>
              <span className="mx-2 text-stone-500" aria-hidden="true">
                ·
              </span>
              <span>Récord: </span>
              <span className="font-mono-tabular font-semibold text-amber-300">
                {hud.bestScore.toLocaleString('es-ES')}
              </span>
              <span className="mx-2 text-stone-500" aria-hidden="true">
                ·
              </span>
              <span>Medallas: </span>
              <span className="font-mono-tabular font-semibold text-amber-300">
                {hud.totalMedals}
              </span>
            </div>
          )}

          {/* Action Controls */}
          <div className="pointer-events-auto flex items-center gap-2 shrink-0">
            <div ref={musicDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  seminaryAudio.unlockMenuMusicIfNeeded();
                  setMusicMenuOpen((prev) => !prev);
                }}
                aria-expanded={musicMenuOpen}
                aria-label="Cambiar canción"
                className="flex h-10 items-center gap-2 border border-amber-200/20 bg-[#1a130e]/90 px-3 text-xs font-semibold text-amber-100 hover:bg-[#2b2018] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              >
                <Music className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span className="hidden sm:inline">{currentTrackObj.name}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-stone-400 transition-transform ${
                    musicMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {musicMenuOpen && (
                <div
                  role="menu"
                  aria-label="Seleccionar canción"
                  className="absolute right-0 mt-1.5 z-40 w-64 sm:w-72 border border-amber-200/25 bg-[#1a130e] p-1.5 shadow-2xl"
                >
                  <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300/85 border-b border-amber-200/10">
                    Canción y ambiente sonoro
                  </div>
                  <div className="mt-1 flex flex-col gap-0.5">
                    {MUSIC_TRACKS.map((track) => {
                      const active = track.id === selectedTrack;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => handleSelectTrack(track.id)}
                          className={`flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-500/20 text-amber-100 border border-amber-400/50'
                              : 'text-stone-200 hover:bg-[#2a1f17] border border-transparent'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{track.name}</div>
                            <div className="text-[11px] text-stone-400 truncate">{track.mood}</div>
                          </div>
                          {active && <Check className="h-3.5 w-3.5 text-amber-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
              className="flex h-10 w-10 items-center justify-center border border-amber-200/20 bg-[#1a130e]/90 text-amber-100 hover:bg-[#2b2018] transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            {(hud.phase === 'playing' || hud.phase === 'paused') && (
              <button
                type="button"
                onClick={handleTogglePause}
                aria-label={hud.phase === 'paused' ? 'Continuar' : 'Pausa'}
                className="flex h-10 items-center gap-2 border border-amber-200/20 bg-[#1a130e]/90 px-3.5 text-xs font-semibold text-amber-100 hover:bg-[#2b2018] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              >
                {hud.phase === 'paused' ? (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Continuar</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pausa</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Compact Power-up Timers tucked top-left under HUD bar */}
        <div className="flex flex-col items-start gap-2">
          {hud.phase === 'playing' && hasActivePowerups && (
            <div className="flex flex-wrap items-center gap-4 bg-[#1a130e]/85 border border-amber-200/20 px-4 py-1.5 text-xs text-amber-100">
              {hud.activePowerups.turbo > 0 && (
                <span>
                  Impulso Dorado:{' '}
                  <strong className="font-mono-tabular text-amber-400">
                    {hud.activePowerups.turbo.toFixed(1)}s
                  </strong>
                </span>
              )}
              {hud.activePowerups.shield > 0 && (
                <span>
                  Incensario:{' '}
                  <strong className="font-mono-tabular text-amber-300">
                    {Math.ceil(hud.activePowerups.shield)}s
                  </strong>
                </span>
              )}
              {hud.activePowerups.magnet > 0 && (
                <span>
                  Rosario Imán:{' '}
                  <strong className="font-mono-tabular text-red-300">
                    {Math.ceil(hud.activePowerups.magnet)}s
                  </strong>
                </span>
              )}
              {hud.activePowerups.boots > 0 && (
                <span>
                  Salto Angelical:{' '}
                  <strong className="font-mono-tabular text-sky-300">
                    {Math.ceil(hud.activePowerups.boots)}s
                  </strong>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Helper & Mobile Touch Controls */}
        <div className="flex flex-col items-center gap-3">
          {hud.phase === 'playing' && (
            <>
              <div className="pointer-events-auto flex md:hidden items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => engineRef.current?.moveLeft()}
                  aria-label="Mover a la izquierda"
                  className="flex h-12 w-12 items-center justify-center border border-amber-200/25 bg-[#1a130e]/85 text-amber-100 active:bg-amber-600 active:text-stone-950"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.jump()}
                  aria-label="Saltar"
                  className="flex h-12 w-12 items-center justify-center border border-amber-200/25 bg-[#1a130e]/85 text-amber-100 active:bg-amber-600 active:text-stone-950"
                >
                  <ArrowUp className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.slide()}
                  aria-label="Agacharse"
                  className="flex h-12 w-12 items-center justify-center border border-amber-200/25 bg-[#1a130e]/85 text-amber-100 active:bg-amber-600 active:text-stone-950"
                >
                  <ArrowDown className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.moveRight()}
                  aria-label="Mover a la derecha"
                  className="flex h-12 w-12 items-center justify-center border border-amber-200/25 bg-[#1a130e]/85 text-amber-100 active:bg-amber-600 active:text-stone-950"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>

              <div className="hidden md:flex items-center gap-3 bg-[#1a130e]/80 border border-amber-200/15 px-4 py-1.5 text-xs text-stone-300">
                <span>A / D o Flechas: Carril</span>
                <span aria-hidden="true">·</span>
                <span>W / Espacio: Saltar</span>
                <span aria-hidden="true">·</span>
                <span>S / Abajo: Deslizarse</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Start Menu Overlay (Niveles, Temario, Skins, Cómo jugar) */}
      {hud.phase === 'menu' && (
        <div
          className={`absolute inset-0 z-20 flex justify-center p-4 pointer-events-none ${
            menuSection === 'skins' ? 'items-end pb-4' : 'items-center pt-16'
          }`}
        >
          <div
            className={`pointer-events-auto w-full max-w-5xl overflow-y-auto border border-amber-200/25 bg-[#1a130e]/92 shadow-2xl ${
              menuSection === 'skins' ? 'max-h-[47vh] p-4 sm:p-5' : 'max-h-[86vh] p-5 sm:p-7'
            }`}
          >
            {/* Header + Section Navigation */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-amber-200/15 pb-3.5">
              <div className="min-w-0">
                <p className="text-xs font-medium tracking-wide text-amber-400">
                  Recorrido de Formación del Seminario
                </p>
                <h1
                  className={`font-display mt-0.5 font-extrabold tracking-tight text-amber-50 ${
                    menuSection === 'skins' ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-4xl'
                  }`}
                >
                  El camino de la vocación
                </h1>
              </div>

              <nav
                aria-label="Secciones del menú"
                className="flex flex-wrap items-center gap-1.5 border border-amber-200/15 bg-[#120d0a] p-1 shrink-0"
              >
                {MENU_TABS.map((tab) => {
                  const active = menuSection === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectMenuSection(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-stone-950'
                          : 'text-stone-300 hover:bg-[#241a13] hover:text-amber-100'
                      }`}
                    >
                      {tab.id === 'niveles' && <LayoutGrid className="h-3.5 w-3.5" />}
                      {tab.id === 'temario' && <BookOpen className="h-3.5 w-3.5" />}
                      {tab.id === 'skins' && <Palette className="h-3.5 w-3.5" />}
                      {tab.id === 'como_jugar' && <HelpCircle className="h-3.5 w-3.5" />}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {menuSection === 'niveles' && (
              <>
                {/* Rotating Saint Quotes & Seminary Advice */}
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-amber-200/15 bg-[#221912] px-4 py-3">
                  <div
                    className="min-w-0 flex-1 transition-[opacity,transform] duration-150 ease-out"
                    style={{
                      opacity: quoteVisible ? 1 : 0,
                      transform: quoteVisible ? 'translateY(0px)' : 'translateY(3px)',
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-amber-300/90">
                      <span>
                        {currentQuote.kind === 'santo' ? 'Frase de santo' : 'Consejo espiritual'}
                      </span>
                      <span aria-hidden="true" className="text-stone-500">
                        ·
                      </span>
                      <span className="text-stone-300">{currentQuote.author}</span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm italic leading-relaxed text-amber-50/95">
                      {currentQuote.text}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      seminaryAudio.unlockMenuMusicIfNeeded();
                      advanceQuote();
                    }}
                    className="inline-flex items-center justify-center gap-2 self-start sm:self-center border border-amber-200/20 bg-[#2c2017] hover:bg-[#38291d] px-3.5 py-2 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Siguiente frase</span>
                  </button>
                </div>

                {/* 10 Levels Grid */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  {LEVELS.map((lvl) => {
                    const isSelected = lvl.id === hud.levelId;
                    const isDone = hud.completedLevels.includes(lvl.id);

                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => handleSelectLevel(lvl.id)}
                        className={`flex flex-col justify-between border p-3 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-[#2d2117] text-amber-50'
                            : 'border-amber-200/15 bg-[#221912] text-stone-200 hover:border-amber-300/40 hover:bg-[#291e16]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono-tabular font-bold text-amber-400">
                              {String(lvl.id).padStart(2, '0')}.
                            </span>
                            {isDone && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                                <Check className="h-3.5 w-3.5" />
                                <span>Superado</span>
                              </span>
                            )}
                          </div>
                          <div className="font-display mt-1.5 text-sm font-bold leading-snug text-amber-50">
                            {lvl.title}
                          </div>
                          <div className="mt-1 text-[11px] leading-relaxed text-stone-400">
                            {lvl.subtitle}
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-amber-200/10 flex items-center justify-between text-[11px] text-stone-300">
                          <span>Meta</span>
                          <span className="font-mono-tabular font-semibold text-amber-300">
                            {lvl.targetDistance.toLocaleString('es-ES')} m
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {menuSection === 'temario' && (
              <TemarioSection
                initialLevelId={hud.levelId}
                onStartLevel={(levelId) => handleStart(levelId)}
              />
            )}

            {menuSection === 'skins' && (
              <SkinsSection
                seminaristaSkinId={hud.seminaristaSkinId}
                desidiaSkinId={hud.desidiaSkinId}
                objectSkinId={hud.objectSkinId}
                onSelectSeminaristaSkin={handleSelectSeminaristaSkin}
                onSelectDesidiaSkin={handleSelectDesidiaSkin}
                onSelectObjectSkin={handleSelectObjectSkin}
              />
            )}

            {menuSection === 'como_jugar' && <ComoJugarSection />}

            {/* Selected Level Action Footer */}
            <div
              className={`flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-amber-200/15 ${
                menuSection === 'skins' ? 'mt-3 pt-3' : 'mt-5 pt-4'
              }`}
            >
              <div className="text-center sm:text-left">
                <div className="text-sm font-semibold text-amber-100">
                  Nivel {selectedLevel.id}: {selectedLevel.title}
                </div>
                <div className="text-xs text-stone-400">
                  {selectedLevel.subtitle} · Distancia objetivo:{' '}
                  <span className="font-mono-tabular text-amber-300">
                    {selectedLevel.targetDistance.toLocaleString('es-ES')} m
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleStart(selectedLevel.id)}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 px-7 py-3 text-sm font-bold text-stone-950 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Empezar nivel</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Catechesis Quiz Modal */}
      {hud.phase === 'quiz' && hud.quiz && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg border border-amber-200/30 bg-[#1a130e]/95 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between gap-4 text-xs text-amber-300">
              <span>
                Prueba frente a la Desidia Espiritual · {hud.quiz.question.topic}
              </span>
              <span className="font-mono-tabular font-bold text-amber-200">
                {Math.ceil(hud.quiz.timeLeft)} s
              </span>
            </div>

            <div className="mt-2 h-1.5 w-full bg-stone-800 overflow-hidden">
              <div
                className={`h-full transition-transform duration-100 origin-left ${
                  hud.quiz.timeLeft <= 3 ? 'bg-red-500' : 'bg-amber-400'
                }`}
                style={{
                  transform: `scaleX(${Math.max(0, hud.quiz.timeLeft / hud.quiz.maxTime)})`,
                }}
              />
            </div>

            <h2 className="font-display mt-5 text-xl sm:text-2xl font-bold leading-snug text-amber-50 text-balance">
              {hud.quiz.question.question}
            </h2>

            <div className="mt-5 flex flex-col gap-2.5">
              {hud.quiz.question.options.map((option, idx) => {
                const quiz = hud.quiz!;
                const isResolved = quiz.outcome !== 'pending';
                const isCorrectOption = idx === quiz.question.correctIndex;
                const isSelected = idx === quiz.selectedIndex;

                let btnStyle =
                  'border-amber-200/20 bg-[#251b14] text-stone-100 hover:bg-[#32241b] hover:border-amber-400/50';
                if (isResolved) {
                  if (isCorrectOption) {
                    btnStyle = 'border-emerald-400 bg-emerald-950/90 text-emerald-100';
                  } else if (isSelected && !isCorrectOption) {
                    btnStyle = 'border-red-400 bg-red-950/90 text-red-100';
                  } else {
                    btnStyle = 'border-stone-700 bg-[#1f1712] text-stone-400';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isResolved}
                    onClick={() => engineRef.current?.answerQuiz(idx)}
                    className={`flex w-full items-center gap-3 border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                  >
                    <span className="font-mono-tabular font-bold text-amber-400 shrink-0">
                      {idx + 1}.
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>

            {hud.quiz.outcome !== 'pending' ? (
              <div className="mt-4 space-y-1">
                <p
                  className={`text-sm font-semibold ${
                    hud.quiz.outcome === 'correct' ? 'text-emerald-300' : 'text-red-300'
                  }`}
                >
                  {hud.quiz.outcome === 'correct'
                    ? '¡Correcto! +150 puntos, +5 medallas y escudo temporal.'
                    : hud.quiz.outcome === 'timeout'
                      ? 'Se acabó el tiempo. ¡La Desidia Espiritual gana terreno!'
                      : 'Respuesta incorrecta. ¡La Desidia Espiritual se acerca!'}
                </p>
                <p className="text-xs text-stone-400">Fuente: {hud.quiz.question.source}</p>
              </div>
            ) : (
              <p className="mt-4 text-xs text-stone-400">
                Pulsa 1, 2 o 3 en el teclado o elige una opción.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {hud.phase === 'paused' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-amber-200/25 bg-[#1a130e]/95 p-7 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-amber-50">Juego en pausa</h2>
            <p className="mt-2 text-sm text-stone-300">
              Nivel {hud.levelId}: {hud.levelTitle} · La Desidia Espiritual acecha detrás de ti.
            </p>

            <div className="mt-5 border border-amber-200/15 bg-[#221912] p-3 text-left">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                <span>Canción de fondo</span>
                <span className="text-stone-400 normal-case font-normal">
                  {currentTrackObj.name}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {MUSIC_TRACKS.map((track) => {
                  const active = track.id === selectedTrack;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleSelectTrack(track.id)}
                      className={`px-2.5 py-1.5 text-left text-xs font-medium transition-colors truncate cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-stone-950 font-semibold'
                          : 'bg-[#1a130e] text-stone-300 hover:bg-[#2d2118] border border-amber-200/10'
                      }`}
                    >
                      {track.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleTogglePause}
                className="flex w-full items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 px-5 py-3 text-sm font-bold text-stone-950 transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Continuar</span>
              </button>
              <button
                type="button"
                onClick={() => handleStart()}
                className="flex w-full items-center justify-center gap-2 border border-amber-200/25 bg-transparent hover:bg-white/5 px-5 py-3 text-sm font-semibold text-amber-100 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reiniciar nivel</span>
              </button>
              <button
                type="button"
                onClick={handleReturnMenu}
                className="flex w-full items-center justify-center gap-2 border border-amber-200/15 bg-transparent hover:bg-white/5 px-5 py-2.5 text-xs font-semibold text-stone-300 transition-colors cursor-pointer"
              >
                <LayoutGrid className="h-4 w-4" />
                <span>Elegir otro nivel</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level Victory Overlay (bottom-anchored so the upper half reveals the live 3D level victory animation) */}
      {hud.phase === 'victory' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center p-4 sm:pb-6">
          {victorySummaryHidden ? (
            <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 w-full max-w-3xl border border-amber-300/35 bg-[#1a130e]/94 px-4 py-3 shadow-2xl">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-emerald-300">
                  {hud.levelId === 10
                    ? '¡Ordenación Sacerdotal! · Nivel 10 completado'
                    : `Nivel ${hud.levelId} superado · ${hud.levelTitle}`}
                </div>
                <div className="text-[11px] text-amber-200/90">
                  {hud.levelId === 10
                    ? ORDINATION_ACT_LABELS[hud.ordinationAct] ??
                      'Ceremonia solemne en la catedral'
                    : 'Observando la animación del emblema del nivel'}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {hud.levelId === 10 && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.replayVictoryAnimation()}
                    className="inline-flex items-center gap-1.5 border border-amber-300/35 bg-[#2a1f16] hover:bg-[#38291d] px-3 py-2 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Repetir ceremonia</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setVictorySummaryHidden(false)}
                  className="inline-flex items-center gap-1.5 border border-amber-200/25 bg-[#251b14] hover:bg-[#32241b] px-3 py-2 text-xs font-semibold text-amber-100 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Ver resumen</span>
                </button>
                {hud.levelId < LEVELS.length ? (
                  <button
                    type="button"
                    onClick={() => handleStart(hud.levelId + 1)}
                    className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-bold text-stone-950 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Siguiente</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleReturnMenu}
                    className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-bold text-stone-950 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>Niveles</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="pointer-events-auto w-full max-w-2xl max-h-[56vh] overflow-y-auto border border-amber-300/35 bg-[#1a130e]/94 p-5 sm:p-6 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/15 pb-3">
                <div>
                  <p className="text-xs font-medium tracking-wide text-emerald-300">
                    Nivel {hud.levelId} completado · Meta de{' '}
                    <span className="font-mono-tabular">
                      {hud.targetDistance.toLocaleString('es-ES')} m
                    </span>
                  </p>
                  <h2 className="font-display mt-0.5 text-2xl sm:text-3xl font-extrabold text-amber-50">
                    {hud.levelTitle}
                  </h2>
                  {hud.levelId === 10 && hud.ordinationAct > 0 && (
                    <p className="mt-1 text-xs font-medium text-amber-300">
                      {ORDINATION_ACT_LABELS[hud.ordinationAct]}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setVictorySummaryHidden(true)}
                  className="inline-flex items-center gap-1.5 self-start sm:self-center border border-amber-200/20 bg-[#251b14] hover:bg-[#32241b] px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>{hud.levelId === 10 ? 'Ver ceremonia 3D' : 'Ver animación 3D'}</span>
                </button>
              </div>

              <div className="mt-3.5 border border-amber-200/15 bg-[#221912] px-4 py-3 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    Resumen del nivel
                  </span>
                  <span className="text-[11px] text-stone-400">{selectedLevel.subtitle}</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-amber-50/95">
                  {selectedLevel.victorySummary}
                </p>
                <ul className="mt-2.5 space-y-1.5 border-t border-amber-200/10 pt-2.5">
                  {selectedLevel.keyPoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs leading-relaxed text-stone-200"
                    >
                      <Check className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3 border-y border-amber-200/15 py-3 text-center">
                <div>
                  <div className="text-[11px] text-stone-400">Puntuación</div>
                  <div className="font-mono-tabular mt-0.5 text-lg font-bold text-amber-50">
                    {hud.score.toLocaleString('es-ES')}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-stone-400">Distancia</div>
                  <div className="font-mono-tabular mt-0.5 text-lg font-bold text-stone-100">
                    {hud.distanceMeters.toLocaleString('es-ES')} m
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-stone-400">Medallas</div>
                  <div className="font-mono-tabular mt-0.5 text-lg font-bold text-amber-400">
                    +{hud.medals}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-stone-400">Catequesis</div>
                  <div className="font-mono-tabular mt-0.5 text-lg font-bold text-emerald-300">
                    {hud.quizCorrectCount}/{hud.quizTotalCount}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <div className="text-[11px] text-stone-400">Racha máx.</div>
                  <div className="font-mono-tabular mt-0.5 text-lg font-bold text-amber-300">
                    x{hud.maxMultiplier}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row items-center gap-3">
                {hud.levelId < LEVELS.length ? (
                  <button
                    type="button"
                    onClick={() => handleStart(hud.levelId + 1)}
                    className="flex w-full sm:flex-1 items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 px-5 py-2.5 text-sm font-bold text-stone-950 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Siguiente nivel</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setVictorySummaryHidden(true);
                        engineRef.current?.replayVictoryAnimation();
                      }}
                      className="flex w-full sm:flex-1 items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 px-5 py-2.5 text-sm font-bold text-stone-950 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Repetir ceremonia</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStart(hud.levelId)}
                      className="flex w-full sm:w-auto items-center justify-center gap-2 border border-amber-200/25 bg-transparent hover:bg-white/5 px-4 py-2.5 text-sm font-semibold text-amber-100 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Repetir nivel</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleReturnMenu}
                  className="flex w-full sm:w-auto items-center justify-center gap-2 border border-amber-200/25 bg-transparent hover:bg-white/5 px-4 py-2.5 text-sm font-semibold text-amber-100 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span>Niveles</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Game Over Overlay */}
      {hud.phase === 'gameover' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md border border-amber-200/25 bg-[#1a130e]/95 p-7 sm:p-8 text-center shadow-2xl">
            <p className="text-xs font-medium tracking-wide text-red-400">
              Nivel {hud.levelId} · {hud.levelTitle}
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-extrabold text-amber-50">
              ¡Te alcanzó la Desidia Espiritual!
            </h2>
            <p className="mt-2.5 text-sm text-stone-300">{hud.caughtReason}</p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-amber-200/15 py-4">
              <div>
                <div className="text-xs text-stone-400">Puntuación</div>
                <div className="font-mono-tabular mt-1 text-xl font-bold text-amber-50">
                  {hud.score.toLocaleString('es-ES')}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-400">Distancia</div>
                <div className="font-mono-tabular mt-1 text-lg sm:text-xl font-bold text-stone-100">
                  {hud.distanceMeters.toLocaleString('es-ES')}/
                  {hud.targetDistance.toLocaleString('es-ES')} m
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-400">Medallas</div>
                <div className="font-mono-tabular mt-1 text-xl font-bold text-amber-400">
                  +{hud.medals}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-400">Catequesis</div>
                <div className="font-mono-tabular mt-1 text-xl font-bold text-emerald-300">
                  {hud.quizCorrectCount}/{hud.quizTotalCount}
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs text-stone-400">
              <span>Mejor puntuación: </span>
              <span className="font-mono-tabular font-semibold text-amber-300">
                {hud.bestScore.toLocaleString('es-ES')}
              </span>
              {hud.score >= hud.bestScore && hud.score > 0 && (
                <span className="ml-2 font-semibold text-amber-400">· Nuevo récord</span>
              )}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => handleStart()}
                className="flex w-full sm:flex-1 items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 px-5 py-3 text-sm font-bold text-stone-950 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Volver a correr</span>
              </button>
              <button
                type="button"
                onClick={handleReturnMenu}
                className="flex w-full sm:w-auto items-center justify-center gap-2 border border-amber-200/25 bg-transparent hover:bg-white/5 px-4 py-3 text-sm font-semibold text-amber-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                <LayoutGrid className="h-4 w-4" />
                <span>Niveles</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
