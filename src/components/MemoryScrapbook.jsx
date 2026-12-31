import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Plus,
  Trash2,
  Play,
  X,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Calendar,
  Sparkles,
  Image as ImageIcon,
} from "lucide-react";
import useLocalStorage from "../hooks/useLocalStorage";
import { REFLECTION_PROMPTS, STARTER_MEMORIES } from "../data/reflectionPrompts";

const MOODS = ["🙏 Grateful", "🏆 Proud", "😄 Joyful", "🤩 Excited", "☮️ Peaceful", "🦁 Brave"];

export default function MemoryScrapbook({ theme, onToast }) {
  const [memories, setMemories] = useLocalStorage("ny2027_memories", STARTER_MEMORIES);
  const [formOpen, setFormOpen] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(null);
  const [autoPlay, setAutoPlay] = useState(true);

  const [draft, setDraft] = useState({
    title: "",
    date: "2026-12-31",
    mood: "🙏 Grateful",
    story: "",
    imageUrl: "",
  });

  useEffect(() => {
    if (slideIndex === null || !autoPlay || memories.length <= 1) return;
    const id = setInterval(() => {
      setSlideIndex((prev) => (prev === null ? null : (prev + 1) % memories.length));
    }, 5000);
    return () => clearInterval(id);
  }, [slideIndex, autoPlay, memories.length]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onToast("Please choose an image file.");
      return;
    }
    if (file.size > 1.8 * 1024 * 1024) {
      onToast("Pick an image under 1.8 MB for local storage.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, imageUrl: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddMemory = (e) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.story.trim()) {
      onToast("Add both a title and a short memory story.");
      return;
    }
    const entry = {
      id: `mem-${Date.now()}`,
      title: draft.title.trim(),
      date: draft.date || "2026-12-31",
      mood: draft.mood,
      story: draft.story.trim(),
      imageUrl: draft.imageUrl,
    };
    setMemories((prev) => [entry, ...prev]);
    setDraft({
      title: "",
      date: "2026-12-31",
      mood: "🙏 Grateful",
      story: "",
      imageUrl: "",
    });
    setFormOpen(false);
    onToast("📸✨ Memory saved to your 2026 scrapbook!");
  };

  const removeMemory = (id) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    if (slideIndex !== null) setSlideIndex(null);
  };

  const cyclePrompt = () => {
    setPromptIndex((prev) => (prev + 1) % REFLECTION_PROMPTS.length);
  };

  const activeSlide = slideIndex !== null ? memories[slideIndex] : null;

  return (
    <section
      data-interactive
      className={`mx-auto w-full max-w-6xl rounded-[2rem] border ${theme.border} bg-slate-950/55 p-6 backdrop-blur-xl shadow-2xl sm:p-8`}
    >
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div
            className={`mb-2.5 inline-flex items-center gap-2 rounded-full border ${theme.border} bg-white/5 px-3.5 py-1 text-xs font-semibold tracking-widest uppercase ${theme.accentText}`}
          >
            <Camera className="h-3.5 w-3.5" />
            📸✨ 2026 Recap Scrapbook
          </div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
            Moments Worth Carrying Forward 💛📖
          </h2>
          <p className="mt-1 text-sm text-white/65">
            Save your favorite highlights from 2026 with optional photos and replay them in slideshow mode.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {memories.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSlideIndex(0);
                setAutoPlay(true);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Play className="h-3.5 w-3.5" />
              ▶️ Play Slideshow
            </button>
          )}
          <button
            type="button"
            onClick={() => setFormOpen((o) => !o)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold shadow-lg transition hover:scale-[1.03] active:scale-95 ${theme.primaryBtn}`}
          >
            <Plus className="h-4 w-4" />
            ➕ Add Memory
          </button>
        </div>
      </div>

      {/* 💭 Reflection Prompt Strip */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Sparkles className={`mt-0.5 h-4 w-4 shrink-0 ${theme.accentText}`} />
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-white/45">
              💭 Reflection Prompt
            </div>
            <p className="text-sm text-white/85">{REFLECTION_PROMPTS[promptIndex]}</p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => {
              setDraft((prev) => ({
                ...prev,
                title: "2026 Reflection",
                story: `${REFLECTION_PROMPTS[promptIndex]} `,
              }));
              setFormOpen(true);
            }}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/15"
          >
            ✍️ Answer This
          </button>
          <button
            type="button"
            onClick={cyclePrompt}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/15"
          >
            <Shuffle className="h-3 w-3" />
            Next
          </button>
        </div>
      </div>

      {/* ➕ Add Memory Form */}
      <AnimatePresence>
        {formOpen && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAddMemory}
            className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-slate-900/70 p-5"
          >
            <div className="grid gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs text-white/70">Memory Title</label>
                <input
                  type="text"
                  maxLength={70}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="e.g. Best weekend trip of the year"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/40"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-white/70">Date</label>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/40"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs text-white/70">Mood</label>
              <div className="flex flex-wrap gap-1.5">
                {MOODS.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setDraft({ ...draft, mood })}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      draft.mood === mood
                        ? theme.primaryBtn
                        : "border border-white/15 bg-white/5 text-white/70 hover:bg-white/10"
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs text-white/70">Story</label>
              <textarea
                rows={3}
                maxLength={360}
                value={draft.story}
                onChange={(e) => setDraft({ ...draft, story: e.target.value })}
                placeholder="What happened, who was there, and why does it matter?"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/40"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white/85 transition hover:bg-white/15">
                <ImageIcon className="h-4 w-4" />
                {draft.imageUrl ? "🖼️ Photo Added (Change)" : "📷 Attach Photo (Optional)"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/15"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`rounded-full px-5 py-2 text-xs font-semibold ${theme.primaryBtn}`}
                >
                  💾 Save Memory
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Memory Cards */}
      {memories.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-white/15 py-12 text-center text-sm text-white/55">
          📸 No memories yet! Add your first 2026 highlight above ✨
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {memories.map((mem, idx) => (
            <motion.article
              key={mem.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] transition hover:border-white/30"
            >
              {mem.imageUrl ? (
                <button
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  className="relative h-44 w-full overflow-hidden bg-slate-900"
                >
                  <img
                    src={mem.imageUrl}
                    alt={mem.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  className={`relative flex h-28 w-full items-center justify-center bg-gradient-to-br ${theme.bg} border-b border-white/10`}
                >
                  <Sparkles className={`h-7 w-7 opacity-60 ${theme.accentText}`} />
                </button>
              )}

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] text-white/50">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {mem.date}
                  </span>
                  <span className={`rounded-full border ${theme.border} bg-white/5 px-2.5 py-0.5 text-[10px] font-medium ${theme.accentText}`}>
                    {mem.mood}
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-semibold text-white">{mem.title}</h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-white/75">{mem.story}</p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    className={`font-medium hover:underline ${theme.accentText}`}
                  >
                    👀 Open Card
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMemory(mem.id)}
                    aria-label="Delete memory"
                    className="text-white/40 transition hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Slideshow Modal */}
      <AnimatePresence>
        {activeSlide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSlideIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl overflow-hidden rounded-3xl border ${theme.border} bg-[#0b1024] shadow-2xl`}
            >
              {activeSlide.imageUrl && (
                <div className="max-h-80 w-full overflow-hidden bg-black">
                  <img
                    src={activeSlide.imageUrl}
                    alt={activeSlide.title}
                    className="h-full max-h-80 w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className={`text-xs font-semibold uppercase tracking-widest ${theme.accentText}`}>
                      {activeSlide.date} - {activeSlide.mood}
                    </span>
                    <h3 className="font-display mt-1 text-2xl font-bold text-white sm:text-3xl">
                      {activeSlide.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSlideIndex(null)}
                    className="rounded-full p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
                  {activeSlide.story}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <span className="text-white/50">
                    Memory {slideIndex + 1} of {memories.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAutoPlay((p) => !p)}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-white/75 hover:bg-white/15"
                    >
                      {autoPlay ? "Pause Auto" : "Auto Play"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIndex((slideIndex - 1 + memories.length) % memories.length)
                      }
                      className="rounded-full border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIndex((slideIndex + 1) % memories.length)}
                      className="rounded-full border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}