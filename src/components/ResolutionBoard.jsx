import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Target,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Trophy,
} from "lucide-react";
import useLocalStorage from "../hooks/useLocalStorage";
import { GOAL_CATEGORIES, STARTER_RESOLUTIONS } from "../data/reflectionPrompts";
import soundEngine from "../audio/soundEngine";

export default function ResolutionBoard({ theme, onToast }) {
  const [goals, setGoals] = useLocalStorage("ny2027_resolutions", STARTER_RESOLUTIONS);
  const [filterCat, setFilterCat] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [draft, setDraft] = useState({
    title: "",
    category: "Health",
    target: 12,
    unit: "times",
    notes: "",
  });

  const stats = useMemo(() => {
    const total = goals.length;
    const completed = goals.filter((g) => g.progress >= g.target).length;
    const avgPercent =
      total === 0
        ? 0
        : Math.round(
            goals.reduce(
              (acc, g) => acc + Math.min(1, g.progress / Math.max(1, g.target)),
              0
            ) /
              total *
              100
          );
    return { total, completed, avgPercent };
  }, [goals]);

  const filtered = useMemo(() => {
    if (filterCat === "All") return goals;
    return goals.filter((g) => g.category === filterCat);
  }, [goals, filterCat]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      onToast("Give your 2027 goal a title first.");
      return;
    }
    const targetNum = Math.max(1, Math.min(999, Number(draft.target) || 1));
    setGoals((prev) => [
      {
        id: `res-${Date.now()}`,
        title: draft.title.trim(),
        category: draft.category,
        target: targetNum,
        progress: 0,
        unit: draft.unit.trim() || "steps",
        notes: draft.notes.trim(),
      },
      ...prev,
    ]);
    setDraft({ title: "", category: "Health", target: 12, unit: "times", notes: "" });
    setShowForm(false);
    soundEngine.playSparkle();
    onToast("🎯✨ New 2027 goal added! 🚀");
  };

  const stepGoal = (id, delta) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const next = Math.max(0, Math.min(g.target, g.progress + delta));
        if (next === g.target && g.progress < g.target) {
          confetti({ particleCount: 70, spread: 75, origin: { y: 0.65 }, colors: theme.confetti });
          soundEngine.playTriviaResult(true);
          onToast(`🏆🎉 Completed: ${g.title}!`);
        }
        return { ...g, progress: next };
      })
    );
  };

  const removeGoal = (id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const ringRadius = 40;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference - (stats.avgPercent / 100) * circumference;

  return (
    <section
      data-interactive
      className={`mx-auto w-full max-w-6xl rounded-[2rem] border ${theme.border} bg-slate-950/55 p-6 backdrop-blur-xl shadow-2xl sm:p-8`}
    >
      {/* Header + Progress Ring */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div
            className={`mb-2.5 inline-flex items-center gap-2 rounded-full border ${theme.border} bg-white/5 px-3.5 py-1 text-xs font-semibold tracking-widest uppercase ${theme.accentText}`}
          >
            <Target className="h-3.5 w-3.5" />
            🎯🔥 2027 Goal &amp; Habit Tracker
          </div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
            Resolution Board 🚀
          </h2>
          <p className="mt-1 text-sm text-white/65">
            Track milestones throughout the year and earn confetti when you finish each goal.
          </p>
        </div>

        <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3.5">
          <div className="relative h-24 w-24 shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r={ringRadius}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="8"
                fill="none"
              />
              <motion.circle
                cx="50"
                cy="50"
                r={ringRadius}
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                initial={false}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.6 }}
                className={theme.accentText}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-xl font-bold text-white">
                {stats.avgPercent}%
              </span>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-1.5 text-white/85">
              <Trophy className={`h-3.5 w-3.5 ${theme.accentText}`} />
              <span>
                {stats.completed} / {stats.total} completed 🏆
              </span>
            </div>
            <p className="text-white/50">💾 Saved automatically on this device.</p>
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold ${theme.primaryBtn}`}
            >
              <Plus className="h-3.5 w-3.5" />
              ➕ New Goal
            </button>
          </div>
        </div>
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAdd}
            className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-slate-900/70 p-5"
          >
            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-5">
                <label className="mb-1 block text-xs text-white/70">Goal Title</label>
                <input
                  type="text"
                  maxLength={70}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="e.g. Save emergency fund"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/40"
                />
              </div>
              <div className="md:col-span-3">
                <label className="mb-1 block text-xs text-white/70">Category</label>
                <select
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#0f162e] px-3 py-2.5 text-sm text-white outline-none focus:border-white/40"
                >
                  {GOAL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs text-white/70">Target</label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={draft.target}
                  onChange={(e) => setDraft({ ...draft, target: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/40"
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs text-white/70">Unit</label>
                <input
                  type="text"
                  maxLength={16}
                  value={draft.unit}
                  onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
                  placeholder="days"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/40"
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-xs text-white/70">Notes (optional)</label>
              <input
                type="text"
                maxLength={140}
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                placeholder="How will you keep this consistent?"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none focus:border-white/40"
              />
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs text-white/80 hover:bg-white/15"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`rounded-full px-5 py-2 text-xs font-semibold ${theme.primaryBtn}`}
              >
                💾 Save Goal
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Category Filter */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {["All", ...GOAL_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              filterCat === cat
                ? theme.primaryBtn
                : "border border-white/15 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Goal Cards */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <AnimatePresence>
          {filtered.map((goal) => {
            const pct = Math.min(100, Math.round((goal.progress / Math.max(1, goal.target)) * 100));
            const done = goal.progress >= goal.target;
            return (
              <motion.div
                key={goal.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                className={`rounded-2xl border p-5 transition ${
                  done ? `${theme.border} bg-white/[0.08]` : "border-white/10 bg-white/[0.035]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`text-[10px] font-semibold uppercase tracking-widest ${theme.accentText}`}>
                      {goal.category}
                    </span>
                    <h3 className="mt-0.5 flex items-center gap-2 text-base font-semibold text-white">
                      {done && <CheckCircle2 className={`h-4 w-4 ${theme.accentText}`} />}
                      {goal.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeGoal(goal.id)}
                    aria-label="Delete goal"
                    className="text-white/35 transition hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {goal.notes && <p className="mt-1.5 text-xs text-white/60">{goal.notes}</p>}

                <div className="mt-4 flex items-center justify-between text-xs text-white/75">
                  <span>
                    {goal.progress} / {goal.target} {goal.unit}
                  </span>
                  <span className={`font-semibold ${theme.accentText}`}>{pct}%</span>
                </div>

                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    className={`h-full rounded-full ${theme.primaryBtn}`}
                  />
                </div>

                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => stepGoal(goal.id, -1)}
                    disabled={goal.progress <= 0}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/15 disabled:opacity-35"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepGoal(goal.id, 1)}
                    disabled={done}
                    className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition disabled:opacity-45 ${theme.primaryBtn}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    🔥 Log +1
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}