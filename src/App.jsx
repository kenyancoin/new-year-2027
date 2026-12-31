import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Sparkles,
  PartyPopper,
  Globe,
  Wand2,
  Camera,
  Target,
  Gamepad2,
  Heart,
  Palette,
  Home,
  Keyboard,
} from "lucide-react";

import StarfieldBackground from "./canvas/StarfieldBackground";
import FireworksCanvas from "./components/FireworksCanvas";
import WishLanterns from "./components/WishLanterns";
import WorldMidnightClock from "./components/WorldMidnightClock";
import CardStudio from "./components/CardStudio";
import MemoryScrapbook from "./components/MemoryScrapbook";
import ResolutionBoard from "./components/ResolutionBoard";
import PartyGames from "./components/PartyGames";
import AudioMixer from "./components/AudioMixer";

import useLocalStorage from "./hooks/useLocalStorage";
import useHotkeys from "./hooks/useHotkeys";
import soundEngine from "./audio/soundEngine";
import { getYearProgress } from "./utils/dateUtils";

const THEMES = {
  gold: {
    name: "✨ Midnight Gold",
    swatch: "from-amber-200 via-yellow-400 to-amber-600",
    bg: "from-[#070b1a] via-[#0e1630] to-[#04060f]",
    blob1: "bg-amber-400/20",
    blob2: "bg-indigo-500/25",
    gradientText: "from-yellow-100 via-amber-300 to-yellow-500",
    accentText: "text-amber-300",
    accentHex: "#fde68a",
    border: "border-amber-300/30",
    primaryBtn: "bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-500 text-slate-950",
    confetti: ["#fde68a", "#fbbf24", "#f59e0b", "#ffffff"],
    fireworks: ["#fde68a", "#fbbf24", "#ffffff", "#fb923c"],
  },
  neon: {
    name: "🌌 Cyber Neon",
    swatch: "from-cyan-300 via-fuchsia-400 to-indigo-500",
    bg: "from-[#070316] via-[#130833] to-[#04020d]",
    blob1: "bg-fuchsia-500/25",
    blob2: "bg-cyan-400/25",
    gradientText: "from-cyan-200 via-fuchsia-300 to-violet-400",
    accentText: "text-cyan-300",
    accentHex: "#67e8f9",
    border: "border-cyan-300/30",
    primaryBtn: "bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-400 text-slate-950",
    confetti: ["#22d3ee", "#e879f9", "#a78bfa", "#ffffff"],
    fireworks: ["#22d3ee", "#e879f9", "#818cf8", "#ffffff"],
  },
  rose: {
    name: "🥂 Rose Champagne",
    swatch: "from-rose-200 via-pink-300 to-amber-200",
    bg: "from-[#160812] via-[#261021] to-[#0a0409]",
    blob1: "bg-rose-400/25",
    blob2: "bg-amber-300/20",
    gradientText: "from-rose-100 via-pink-300 to-amber-200",
    accentText: "text-rose-300",
    accentHex: "#fda4af",
    border: "border-rose-300/30",
    primaryBtn: "bg-gradient-to-r from-rose-200 via-pink-300 to-amber-200 text-slate-950",
    confetti: ["#fda4af", "#f9a8d4", "#fde68a", "#ffffff"],
    fireworks: ["#fda4af", "#f472b6", "#fde68a", "#ffffff"],
  },
  emerald: {
    name: "🌈 Emerald Aurora",
    swatch: "from-emerald-200 via-teal-300 to-cyan-400",
    bg: "from-[#041413] via-[#092626] to-[#020a0a]",
    blob1: "bg-emerald-400/25",
    blob2: "bg-teal-400/25",
    gradientText: "from-emerald-100 via-teal-300 to-cyan-300",
    accentText: "text-emerald-300",
    accentHex: "#5eead4",
    border: "border-emerald-300/30",
    primaryBtn: "bg-gradient-to-r from-emerald-200 via-teal-300 to-cyan-300 text-slate-950",
    confetti: ["#6ee7b7", "#5eead4", "#a7f3d0", "#ffffff"],
    fireworks: ["#34d399", "#2dd4bf", "#fde68a", "#ffffff"],
  },
};

const NAV_TABS = [
  { id: "home", label: "🏠 Home", Icon: Home },
  { id: "world", label: "🌍 World Clock", Icon: Globe },
  { id: "studio", label: "🎨 Card Studio", Icon: Wand2 },
  { id: "scrapbook", label: "📸 Scrapbook", Icon: Camera },
  { id: "goals", label: "🎯 Goals", Icon: Target },
  { id: "games", label: "🎮 Games", Icon: Gamepad2 },
];

const SHELL_MODES = ["mixed", "peony", "willow", "ring", "heart", "star"];

const DEFAULT_MESSAGE =
  "✨🎉 Welcome to a brand new chapter! May 2027 bring you fearless dreams 🚀, genuine peace ☮️, bright mornings 🌅, and moments that leave you smiling all year long! 🥂🎆";

export default function App() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);

  const [themeKey, setThemeKey] = useState(() => {
    const t = params.get("theme");
    return t && THEMES[t] ? t : "gold";
  });
  const theme = THEMES[themeKey];

  const [activeTab, setActiveTab] = useState("home");
  const [shapeMode, setShapeMode] = useState("mixed");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [fireworkTrigger, setFireworkTrigger] = useState(0);
  const [toast, setToast] = useState("");
  const [cheers, setCheers] = useLocalStorage("ny2027_cheers_v2", 27);
  const [yearState, setYearState] = useState(() => getYearProgress());

  const [wish, setWish] = useState({
    to: (params.get("to") || "").slice(0, 40),
    from: (params.get("from") || "").slice(0, 40),
    msg: (params.get("msg") || "").slice(0, 280),
  });

  useEffect(() => {
    const id = setInterval(() => setYearState(getYearProgress()), 1000);
    return () => clearInterval(id);
  }, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2400);
  };

  const handleToggleSound = (forced) => {
    const next = typeof forced === "boolean" ? forced : !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setMuted(!next);
    showToast(next ? "🔊✨ Audio enabled!" : "🔇 Audio muted");
  };

  const launchGrandFinale = () => {
    const colors = theme.confetti;
    confetti({ particleCount: 95, spread: 85, origin: { y: 0.65 }, colors });
    setTimeout(
      () => confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0, y: 0.72 }, colors }),
      180
    );
    setTimeout(
      () => confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1, y: 0.72 }, colors }),
      340
    );
    if (soundEnabled) soundEngine.playCorkPop();
    setFireworkTrigger((n) => n + 1);
  };

  const handleCheers = () => {
    setCheers((c) => c + 1);
    confetti({ particleCount: 42, spread: 55, origin: { y: 0.6 }, colors: theme.confetti });
    if (soundEnabled) soundEngine.playGlassClink();
    showToast("🥂🍾 Cheers to 2027! 🎉");
  };

  useHotkeys({
    f: () => {
      setFireworkTrigger((n) => n + 1);
      showToast("🎆🚀 Firework volley launched!");
    },
    c: () => launchGrandFinale(),
    m: () => handleToggleSound(),
    1: () => setActiveTab("home"),
    2: () => setActiveTab("world"),
    3: () => setActiveTab("studio"),
    4: () => setActiveTab("scrapbook"),
    5: () => setActiveTab("goals"),
    6: () => setActiveTab("games"),
  });

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden bg-gradient-to-b ${theme.bg} text-white transition-colors duration-700`}
    >
      {/* Aurora Blobs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className={`aurora-blob absolute -top-24 -left-24 h-96 w-96 rounded-full blur-[120px] ${theme.blob1}`}
        />
        <div
          className={`aurora-blob absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full blur-[130px] ${theme.blob2}`}
          style={{ animationDelay: "3s" }}
        />
        <div
          className={`aurora-blob absolute -bottom-28 left-1/3 h-80 w-80 rounded-full blur-[110px] ${theme.blob1}`}
          style={{ animationDelay: "6s" }}
        />
      </div>

      {/* Starfield + Moon + Shooting Meteors */}
      <StarfieldBackground accentHex={theme.accentHex} />

      {/* 5-Shape Interactive Fireworks */}
      <FireworksCanvas
        palette={theme.fireworks}
        shapeMode={shapeMode}
        soundEnabled={soundEnabled}
        triggerCount={fireworkTrigger}
      />

      {/* Sticky Top Navigation */}
      <header
        data-interactive
        className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/55 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2 text-left"
          >
            <Sparkles className={`h-5 w-5 ${theme.accentText}`} />
            <span className="font-display text-base font-bold tracking-wider text-white sm:text-lg">
              ✨🎆 NEW YEAR 2027 🥂
            </span>
          </button>

          <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-0.5 md:order-2 md:w-auto md:pb-0">
            {NAV_TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? theme.primaryBtn
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="order-2 flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 md:order-3">
            <Palette className={`h-3.5 w-3.5 ${theme.accentText}`} />
            {Object.entries(THEMES).map(([key, t]) => (
              <button
                key={key}
                type="button"
                title={t.name}
                onClick={() => setThemeKey(key)}
                className={`h-4 w-4 rounded-full bg-gradient-to-br ${t.swatch} transition ${
                  themeKey === key
                    ? "scale-110 ring-2 ring-white ring-offset-1 ring-offset-slate-950"
                    : "opacity-65 hover:opacity-100"
                }`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-20 px-4 pb-24 pt-8 sm:px-6 sm:pt-12">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
            >
              {/* Hero Card */}
              <section
                data-interactive
                className={`mx-auto max-w-4xl rounded-[2rem] border ${theme.border} bg-slate-950/50 p-7 text-center backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.55)] sm:p-12`}
              >
                <div
                  className={`mb-5 inline-flex items-center gap-2 rounded-full border ${theme.border} bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] uppercase ${theme.accentText}`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {yearState.mode === "countdown" ? "⏳🎆 Countdown to Midnight" : "🎉🥂 Celebrating 2027!"}
                </div>

                {wish.to && (
                  <p className={`mb-2 text-lg font-medium ${theme.accentText}`}>
                    💌 Dear {wish.to},
                  </p>
                )}

                <h1
                  className={`font-display text-shimmer bg-gradient-to-r ${theme.gradientText} bg-clip-text text-4xl font-extrabold tracking-wide text-transparent sm:text-6xl`}
                >
                  ✨ Happy New Year ✨
                </h1>

                <motion.div
                  animate={{ scale: [1, 1.025, 1] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  className="font-display my-2 text-7xl font-black tracking-[0.14em] text-white drop-shadow-[0_0_35px_rgba(255,255,255,0.4)] sm:text-9xl"
                >
                  2027
                </motion.div>

                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
                  {wish.msg || DEFAULT_MESSAGE}
                </p>

                {wish.from && (
                  <p className={`mt-4 text-sm font-medium italic ${theme.accentText}`}>
                    💖 Warm wishes from {wish.from}
                  </p>
                )}

                {/* Live Timer */}
                <div className="mx-auto mt-8 max-w-lg">
                  <p className="mb-2.5 text-[11px] font-medium tracking-[0.2em] uppercase text-white/50">
                    {yearState.mode === "countdown" ? "⏳ Time Left Until 2027 🎆" : "🥳 Time Into 2027 ✨"}
                  </p>
                  <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                    {[
                      { label: "Days", val: yearState.dd },
                      { label: "Hours", val: yearState.hh },
                      { label: "Mins", val: yearState.mm },
                      { label: "Secs", val: yearState.ss },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className={`rounded-2xl border ${theme.border} bg-white/[0.04] py-3 backdrop-blur`}
                      >
                        <div className={`font-display text-2xl font-bold sm:text-3xl ${theme.accentText}`}>
                          {item.val}
                        </div>
                        <div className="text-[10px] uppercase tracking-widest text-white/55">
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {yearState.mode === "celebrate" && (
                    <div className="mt-4">
                      <div className="mb-1 flex justify-between text-[11px] text-white/50">
                        <span>📅 2027 Progress</span>
                        <span className={theme.accentText}>{yearState.percent}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          style={{ width: `${Math.max(1, yearState.percent)}%` }}
                          className={`h-full rounded-full ${theme.primaryBtn}`}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Primary Buttons */}
                <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={launchGrandFinale}
                    className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold shadow-xl transition hover:scale-105 active:scale-95 ${theme.primaryBtn}`}
                  >
                    <PartyPopper className="h-4 w-4" />
                    🎊 Grand Finale 🎆
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("studio")}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20 hover:scale-105 active:scale-95"
                  >
                    <Wand2 className="h-4 w-4" />
                    🎨 Design &amp; Download Card
                  </button>

                  <button
                    type="button"
                    onClick={handleCheers}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15 active:scale-95"
                  >
                    <Heart className={`h-4 w-4 ${theme.accentText}`} />
                    🥂 Cheers ({cheers})
                  </button>
                </div>

                {/* Firework Shell Selector */}
                <div className="mt-7 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="mr-1 text-[11px] uppercase tracking-widest text-white/45">
                    🎆 Firework Shell:
                  </span>
                  {SHELL_MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setShapeMode(mode);
                        setFireworkTrigger((n) => n + 1);
                      }}
                      className={`rounded-full px-3 py-1 text-[11px] font-medium capitalize transition ${
                        shapeMode === mode
                          ? theme.primaryBtn
                          : "border border-white/15 bg-white/5 text-white/65 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                {/* Hotkey hint */}
                <p className="mt-5 inline-flex items-center gap-1.5 text-[11px] text-white/40">
                  <Keyboard className="h-3.5 w-3.5" />
                  ✨ Tap the sky for fireworks! 🎆 | ⌨️ F=Volley 🚀, C=Confetti 🎊, M=Mute 🔊, 1-6=Tabs 🔢
                </p>
              </section>

              {/* Sky Lanterns on Home */}
              <WishLanterns theme={theme} onToast={showToast} />
            </motion.div>
          )}

          {activeTab === "world" && (
            <motion.div
              key="world"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <WorldMidnightClock theme={theme} />
            </motion.div>
          )}

          {activeTab === "studio" && (
            <motion.div
              key="studio"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <CardStudio
                themes={THEMES}
                themeKey={themeKey}
                setThemeKey={setThemeKey}
                wish={wish}
                onApplyWish={(nextWish) => {
                  setWish(nextWish);
                  setActiveTab("home");
                }}
                onCelebrate={launchGrandFinale}
                onToast={showToast}
              />
            </motion.div>
          )}

          {activeTab === "scrapbook" && (
            <motion.div
              key="scrapbook"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <MemoryScrapbook theme={theme} onToast={showToast} />
            </motion.div>
          )}

          {activeTab === "goals" && (
            <motion.div
              key="goals"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <ResolutionBoard theme={theme} onToast={showToast} />
            </motion.div>
          )}

          {activeTab === "games" && (
            <motion.div
              key="games"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <PartyGames theme={theme} onToast={showToast} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Audio Synth Mixer */}
      <AudioMixer
        theme={theme}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onLaunchFirework={() => setFireworkTrigger((n) => n + 1)}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 text-xs font-semibold shadow-2xl ${theme.primaryBtn}`}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}