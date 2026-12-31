import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Wand2,
  Download,
  Copy,
  Check,
  Shuffle,
  Share2,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { WISH_CATEGORIES, getWishesByCategory, getRandomWish } from "../data/wishesLibrary";
import { downloadGreetingCard } from "../canvas/CardExporter";

export default function CardStudio({
  themes,
  themeKey,
  setThemeKey,
  wish,
  onApplyWish,
  onCelebrate,
  onToast,
}) {
  const theme = themes[themeKey];

  const [draft, setDraft] = useState({
    to: wish.to || "",
    from: wish.from || "",
    subtitle: "Happy New Year",
    year: "2027",
    msg:
      wish.msg ||
      "✨🥂 May 2027 overflow with peace ☮️, laughter 😄, bold wins 🏆, and unforgettable memories 💖 with the people you love most! 🎆",
  });

  const [activeCategory, setActiveCategory] = useState("Classic");
  const [copied, setCopied] = useState(false);

  const categoryWishes = useMemo(
    () => getWishesByCategory(activeCategory),
    [activeCategory]
  );

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.search = "";
    if (draft.to.trim()) url.searchParams.set("to", draft.to.trim());
    if (draft.from.trim()) url.searchParams.set("from", draft.from.trim());
    if (draft.msg.trim()) url.searchParams.set("msg", draft.msg.trim());
    if (themeKey !== "gold") url.searchParams.set("theme", themeKey);
    return url.toString();
  };

  const handleCopy = async () => {
    const link = buildShareUrl();
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      onToast("✅🔗 Share link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast("Copy the link displayed below");
    }
  };

  const handleDownload = () => {
    downloadGreetingCard({
      to: draft.to,
      from: draft.from,
      message: draft.msg,
      themeKey,
      subtitle: draft.subtitle,
      year: draft.year,
    });
    onCelebrate();
    onToast("📥🎉 PNG card downloaded (1080x1350)!");
  };

  const handleApplyToHero = () => {
    onApplyWish({
      to: draft.to.trim(),
      from: draft.from.trim(),
      msg: draft.msg.trim(),
    });
    window.history.replaceState({}, "", buildShareUrl());
    onCelebrate();
    onToast("✨🏠 Hero card updated!");
  };

  const handleRandomWish = () => {
    const pick = getRandomWish(activeCategory);
    setDraft((prev) => ({ ...prev, msg: pick.text }));
    onToast(`🎲 Loaded a ${pick.category} wish! ✨`);
  };

  const shareUrl = buildShareUrl();
  const waHref = `https://wa.me/?text=${encodeURIComponent(
    `🎉🎆 Happy New Year 2027${draft.to.trim() ? `, ${draft.to.trim()}` : ""}! Open this interactive card:\n${shareUrl}`
  )}`;

  return (
    <section
      data-interactive
      className={`mx-auto w-full max-w-6xl rounded-[2rem] border ${theme.border} bg-slate-950/55 p-6 backdrop-blur-xl shadow-2xl sm:p-8`}
    >
      <div className="mb-7 flex flex-col gap-2 text-center">
        <div
          className={`mx-auto inline-flex items-center gap-2 rounded-full border ${theme.border} bg-white/5 px-3.5 py-1 text-xs font-semibold tracking-widest uppercase ${theme.accentText}`}
        >
          <Wand2 className="h-3.5 w-3.5" />
          🎨💌 Greeting Card Studio
        </div>
        <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
          Design, Download &amp; Share ✨📲
        </h2>
        <p className="mx-auto max-w-xl text-sm text-white/65">
          Craft a personalized 2027 card 💌 from 64 curated wishes 📚, download a high-res PNG 📥, or share a live interactive link! 🔗🎉
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Controls */}
        <div className="space-y-5 lg:col-span-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-white/70">🎁 To (Recipient)</label>
              <input
                type="text"
                maxLength={40}
                value={draft.to}
                onChange={(e) => setDraft({ ...draft, to: e.target.value })}
                placeholder="e.g. Amina"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/35 outline-none focus:border-white/40"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-white/70">💌 From (Your Name)</label>
              <input
                type="text"
                maxLength={40}
                value={draft.from}
                onChange={(e) => setDraft({ ...draft, from: e.target.value })}
                placeholder="e.g. Brian"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/35 outline-none focus:border-white/40"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-white/70">✨ Card Headline</label>
              <input
                type="text"
                maxLength={28}
                value={draft.subtitle}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/40"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-white/70">🎆 Year</label>
              <input
                type="text"
                maxLength={6}
                value={draft.year}
                onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/40"
              />
            </div>
          </div>

          {/* Theme Picker */}
          <div>
            <label className="mb-2 block text-xs font-medium text-white/70">🎨 Card Palette</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Object.entries(themes).map(([key, t]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setThemeKey(key)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    themeKey === key
                      ? `${theme.border} bg-white/15 text-white`
                      : "border-white/10 bg-white/5 text-white/65 hover:bg-white/10"
                  }`}
                >
                  <span className={`h-3.5 w-3.5 shrink-0 rounded-full bg-gradient-to-br ${t.swatch}`} />
                  <span className="truncate">{t.name.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium text-white/70">Message ({draft.msg.length}/280)</label>
              <button
                type="button"
                onClick={handleRandomWish}
                className={`inline-flex items-center gap-1 text-xs font-medium hover:underline ${theme.accentText}`}
              >
                <Shuffle className="h-3 w-3" />
                🎲 Surprise Me
              </button>
            </div>
            <textarea
              rows={4}
              maxLength={280}
              value={draft.msg}
              onChange={(e) => setDraft({ ...draft, msg: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-white outline-none focus:border-white/40"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-lg transition hover:scale-[1.03] active:scale-95 ${theme.primaryBtn}`}
            >
              <Download className="h-4 w-4" />
              📥 Download PNG
            </button>
            <button
              type="button"
              onClick={handleApplyToHero}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Sparkles className="h-4 w-4" />
              🏠 Set on Home
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/15"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "✅ Copied!" : "🔗 Copy Link"}
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-[#31e073]"
            >
              <Share2 className="h-4 w-4" />
              💬 WhatsApp
            </a>
          </div>

          <div className="rounded-xl border border-dashed border-white/20 bg-white/[0.03] px-3.5 py-2 text-[11px] break-all text-white/55">
            {shareUrl}
          </div>
        </div>

        {/* Right: Live Preview Card */}
        <div className="flex flex-col items-center justify-center lg:col-span-6">
          <motion.div
            key={themeKey}
            initial={{ opacity: 0.7, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className={`relative flex aspect-[4/5] w-full max-w-md flex-col items-center justify-between overflow-hidden rounded-3xl border ${theme.border} bg-gradient-to-b ${theme.bg} p-8 text-center shadow-[0_24px_70px_rgba(0,0,0,0.65)]`}
          >
            <div className={`pointer-events-none absolute -top-16 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full blur-[90px] ${theme.blob1}`} />
            <div className="pointer-events-none absolute inset-3 rounded-2xl border border-white/15" />

            <div className="relative z-10 mt-2">
              <div className={`text-[10px] font-semibold tracking-[0.26em] uppercase ${theme.accentText}`}>
                ✨ Celebration Edition ✨
              </div>
              <div className="mx-auto mt-2 h-px w-20 bg-white/25" />
            </div>

            <div className="relative z-10 my-auto px-2">
              {draft.to.trim() && (
                <p className={`mb-2 text-base font-medium ${theme.accentText}`}>
                  Dear {draft.to.trim()},
                </p>
              )}
              <h3
                className={`font-display bg-gradient-to-r ${theme.gradientText} bg-clip-text text-2xl font-extrabold tracking-wide text-transparent uppercase sm:text-3xl`}
              >
                {draft.subtitle || "Happy New Year"}
              </h3>
              <div className="font-display my-1 text-6xl font-black tracking-[0.12em] text-white drop-shadow-[0_0_25px_rgba(255,255,255,0.4)] sm:text-7xl">
                {draft.year || "2027"}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-white/80">
                {draft.msg || "Your wish appears here..."}
              </p>
              {draft.from.trim() && (
                <p className={`mt-4 text-xs font-medium italic ${theme.accentText}`}>
                  - Warm wishes from {draft.from.trim()}
                </p>
              )}
            </div>

            <div className="relative z-10 mb-1 text-[10px] tracking-[0.18em] uppercase text-white/40">
              📲 Live 1080x1350 Export Preview
            </div>
          </motion.div>
        </div>
      </div>

      {/* Curated Wish Library Browser */}
      <div className="mt-10 border-t border-white/10 pt-7">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
            <BookOpen className={`h-4 w-4 ${theme.accentText}`} />
            📚 Browse 64 Curated Wishes ✨
          </div>
          <div className="flex flex-wrap gap-1.5">
            {WISH_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  activeCategory === cat
                    ? theme.primaryBtn
                    : "border border-white/15 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categoryWishes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setDraft((prev) => ({ ...prev, msg: item.text }));
                onToast("💌✨ Wish applied to your card!");
              }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left text-xs leading-relaxed text-white/75 transition hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
            >
              <span className={`mb-1.5 block text-[10px] font-semibold uppercase tracking-wider ${theme.accentText}`}>
                {item.category}
              </span>
              {item.text}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}