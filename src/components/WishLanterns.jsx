import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Send, Trash2, Heart } from "lucide-react";
import useLocalStorage from "../hooks/useLocalStorage";
import soundEngine from "../audio/soundEngine";

const LANTERN_COLORS = {
  amber: {
    label: "Amber",
    dot: "bg-amber-300",
    shell: "from-amber-500/90 via-orange-300/80 to-yellow-100/90 border-amber-200/80 shadow-[0_0_55px_rgba(251,191,36,0.85)]",
    text: "text-amber-950",
    badge: "text-amber-300",
  },
  rose: {
    label: "Rose",
    dot: "bg-rose-300",
    shell: "from-rose-500/90 via-pink-300/80 to-rose-100/90 border-rose-200/80 shadow-[0_0_55px_rgba(251,113,133,0.85)]",
    text: "text-rose-950",
    badge: "text-rose-300",
  },
  cyan: {
    label: "Cyan",
    dot: "bg-cyan-300",
    shell: "from-cyan-500/90 via-sky-300/80 to-cyan-100/90 border-cyan-200/80 shadow-[0_0_55px_rgba(34,211,238,0.85)]",
    text: "text-cyan-950",
    badge: "text-cyan-300",
  },
  emerald: {
    label: "Emerald",
    dot: "bg-emerald-300",
    shell: "from-emerald-500/90 via-teal-300/80 to-emerald-100/90 border-emerald-200/80 shadow-[0_0_55px_rgba(52,211,153,0.85)]",
    text: "text-emerald-950",
    badge: "text-emerald-300",
  },
  violet: {
    label: "Violet",
    dot: "bg-violet-300",
    shell: "from-violet-500/90 via-fuchsia-300/80 to-violet-100/90 border-violet-200/80 shadow-[0_0_55px_rgba(167,139,250,0.85)]",
    text: "text-violet-950",
    badge: "text-violet-300",
  },
};

const STARTER_WISHES = [
  { id: 1, text: "✈️ More travel, deeper peace ☮️, and unforgettable memories in 2027! 🌟", color: "amber", fav: true },
  { id: 2, text: "🚀 Build something I am truly proud of and stay consistent! 💪🔥", color: "cyan", fav: false },
  { id: 3, text: "🙏 Good health ❤️ and abundance 💰 for my family and closest friends! 🤝", color: "rose", fav: true },
];

export default function WishLanterns({ theme, onToast }) {
  const [wishes, setWishes] = useLocalStorage("ny2027_lantern_wishes_v2", STARTER_WISHES);
  const [input, setInput] = useState("");
  const [colorKey, setColorKey] = useState("amber");
  const [filterMode, setFilterMode] = useState("all");
  const [flying, setFlying] = useState([]);

  const visible = useMemo(() => {
    if (filterMode === "fav") return wishes.filter((w) => w.fav);
    return wishes;
  }, [wishes, filterMode]);

  const handleRelease = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    const id = Date.now();
    const entry = { id, text, color: colorKey, fav: false };
    setWishes((prev) => [entry, ...prev]);
    setFlying((prev) => [...prev, { ...entry, left: 14 + Math.random() * 72 }]);
    setInput("");
    soundEngine.playLanternWhoosh();
    if (onToast) onToast("🏮✨ Lantern released into the 2027 sky! 🌌");

    setTimeout(() => {
      setFlying((prev) => prev.filter((item) => item.id !== id));
    }, 6600);
  };

  const toggleFav = (id) => {
    setWishes((prev) =>
      prev.map((w) => (w.id === id ? { ...w, fav: !w.fav } : w))
    );
  };

  const removeWish = (id) => {
    setWishes((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <>
      {/* Animated Floating Sky Lanterns */}
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
        <AnimatePresence>
          {flying.map((lantern) => {
            const lc = LANTERN_COLORS[lantern.color] || LANTERN_COLORS.amber;
            return (
              <motion.div
                key={lantern.id}
                initial={{ bottom: "-90px", opacity: 0, scale: 0.75 }}
                animate={{
                  bottom: "110vh",
                  opacity: [0, 1, 1, 0],
                  x: [0, -32, 24, -14],
                  scale: [0.85, 1.02, 0.9, 0.65],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 6.5, ease: "easeOut" }}
                style={{ left: `${lantern.left}%` }}
                className="fixed flex -translate-x-1/2 flex-col items-center"
              >
                <div
                  className={`relative flex h-24 w-20 flex-col items-center justify-center rounded-t-[2rem] rounded-b-xl border bg-gradient-to-t ${lc.shell}`}
                >
                  <Flame className={`h-5 w-5 ${lc.text}`} />
                  <span className={`mt-1 line-clamp-2 px-2 text-center text-[10px] font-semibold leading-tight ${lc.text}`}>
                    {lantern.text}
                  </span>
                </div>
                <div className="h-2 w-8 rounded-b bg-slate-950/70" />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Lantern Section */}
      <section
        data-interactive
        className={`relative z-20 mx-auto mt-10 w-full max-w-5xl rounded-[2rem] border ${theme.border} bg-slate-950/55 p-6 backdrop-blur-xl shadow-2xl sm:p-8`}
      >
        <div className="mb-5 flex flex-col items-center text-center">
          <div
            className={`mb-2.5 inline-flex items-center gap-2 rounded-full border ${theme.border} bg-white/5 px-3.5 py-1 text-xs font-semibold tracking-widest uppercase ${theme.accentText}`}
          >
            <Flame className="h-3.5 w-3.5" />
            🏮✨ 2027 Sky Lanterns
          </div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Release a Wish Into the Night 🌌🏮
          </h2>
          <p className="mt-1 text-sm text-white/65">
            Pick a lantern glow 🎨, write a wish for 2027 ✍️, and watch it rise across the stars! 🌟
          </p>
        </div>

        <form onSubmit={handleRelease} className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              maxLength={120}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="🏮 My wish for 2027 is... ✨"
              className="flex-1 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm text-white placeholder-white/40 outline-none transition focus:border-white/40"
            />
            <button
              type="submit"
              className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold shadow-lg transition hover:scale-[1.03] active:scale-95 ${theme.primaryBtn}`}
            >
              <Send className="h-4 w-4" />
              🏮 Release Lantern
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span>✨ Lantern glow:</span>
              {Object.entries(LANTERN_COLORS).map(([key, c]) => (
                <button
                  key={key}
                  type="button"
                  title={c.label}
                  onClick={() => setColorKey(key)}
                  className={`h-5 w-5 rounded-full ${c.dot} transition ${
                    colorKey === key
                      ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-950"
                      : "opacity-60 hover:opacity-100"
                  }`}
                />
              ))}
            </div>

            <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setFilterMode("all")}
                className={`rounded-full px-3 py-1 transition ${
                  filterMode === "all" ? "bg-white/20 text-white" : "text-white/60 hover:text-white"
                }`}
              >
                🌟 All ({wishes.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode("fav")}
                className={`rounded-full px-3 py-1 transition ${
                  filterMode === "fav" ? "bg-white/20 text-white" : "text-white/60 hover:text-white"
                }`}
              >
                ❤️ Favorites ({wishes.filter((w) => w.fav).length})
              </button>
            </div>
          </div>
        </form>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {visible.map((w) => {
              const lc = LANTERN_COLORS[w.color] || LANTERN_COLORS.amber;
              return (
                <motion.div
                  key={w.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-white/30"
                >
                  <div className="flex items-start gap-2.5">
                    <Flame className={`mt-0.5 h-4 w-4 shrink-0 ${lc.badge}`} />
                    <p className="flex-1 text-sm leading-relaxed text-white/85">{w.text}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-white/10 pt-2">
                    <button
                      type="button"
                      onClick={() => toggleFav(w.id)}
                      aria-label="Favorite wish"
                      className={`transition ${
                        w.fav ? "text-rose-400" : "text-white/35 hover:text-rose-300"
                      }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${w.fav ? "fill-rose-400" : ""}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeWish(w.id)}
                      aria-label="Remove wish"
                      className="text-white/35 transition hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}