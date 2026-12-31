import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, Search, Sparkles, Clock, MapPin, X } from "lucide-react";
import { WORLD_CITIES, WORLD_REGIONS, searchCities } from "../data/worldCities";
import { getCityClock } from "../utils/dateUtils";

export default function WorldMidnightClock({ theme }) {
  const [now, setNow] = useState(() => new Date());
  const [region, setRegion] = useState("All");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedCity, setSelectedCity] = useState(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const enriched = useMemo(() => {
    return searchCities(query, region).map((city) => ({
      ...city,
      clock: getCityClock(city.timeZone, now),
    }));
  }, [query, region, now]);

  const filtered = useMemo(() => {
    if (statusFilter === "celebrating") {
      return enriched.filter((c) => c.clock.isNewYear);
    }
    if (statusFilter === "countdown") {
      return enriched.filter((c) => !c.clock.isNewYear);
    }
    return enriched;
  }, [enriched, statusFilter]);

  const stats = useMemo(() => {
    const allClocks = WORLD_CITIES.map((c) => getCityClock(c.timeZone, now));
    const celebratingCount = allClocks.filter((c) => c.isNewYear).length;
    const total = allClocks.length;
    return {
      total,
      celebrating: celebratingCount,
      waiting: total - celebratingCount,
      percent: Math.round((celebratingCount / total) * 100),
    };
  }, [now]);

  const selectedClock = selectedCity
    ? getCityClock(selectedCity.timeZone, now)
    : null;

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
            <Globe className="h-3.5 w-3.5" />
            🌍⏰ Global Midnight Tracker
          </div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
            🎆 2027 Around the World 🌎
          </h2>
          <p className="mt-1 text-sm text-white/65">
            Track live local times 🕰️ and festive traditions 🎊 across {stats.total} major cities! 🗺️
          </p>
        </div>

        {/* Progress Pill */}
        <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center justify-between text-xs text-white/75">
            <span>{stats.celebrating} celebrating 2027 🎉</span>
            <span className={`font-semibold ${theme.accentText}`}>{stats.percent}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={false}
              animate={{ width: `${stats.percent}%` }}
              transition={{ duration: 0.6 }}
              className={`h-full rounded-full ${theme.primaryBtn}`}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-white/50">
            <span>{stats.waiting} cities counting down ⏳</span>
            <span>🛰️ Live UTC sync</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {WORLD_REGIONS.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegion(reg)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                region === reg
                  ? theme.primaryBtn
                  : "border border-white/15 bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              {reg}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-0.5 text-xs">
            {[
              { id: "all", label: "🌍 All" },
              { id: "celebrating", label: "🎉 In 2027" },
              { id: "countdown", label: "⏳ Waiting" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  statusFilter === s.id
                    ? "bg-white/20 text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="🔍 Search city or country..."
              className="w-full rounded-full border border-white/15 bg-white/5 py-2 pr-4 pl-9 text-xs text-white placeholder-white/40 outline-none focus:border-white/40 sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* City Cards Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] py-12 text-center text-sm text-white/55">
          🗺️ No cities match your filter! Try clearing the search box 🔍
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              layout
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedCity(item)}
              className={`group rounded-2xl border p-4 text-left transition ${
                item.clock.isNewYear
                  ? `${theme.border} bg-white/[0.06] hover:bg-white/[0.1]`
                  : "border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.06]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">{item.city}</h3>
                  <p className="text-[11px] text-white/55">
                    {item.country} - {item.utcOffset}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    item.clock.isNewYear
                      ? `${theme.primaryBtn}`
                      : "border border-white/15 bg-white/5 text-white/65"
                  }`}
                >
                  {item.clock.isNewYear ? (
                    <Sparkles className="h-2.5 w-2.5" />
                  ) : (
                    <Clock className="h-2.5 w-2.5" />
                  )}
                  {item.clock.isNewYear ? "🎉 2027" : "⏳ Waiting"}
                </span>
              </div>

              <div className={`font-display mt-3 text-xl font-bold ${item.clock.isNewYear ? theme.accentText : "text-white/90"}`}>
                {item.clock.formattedTime}
              </div>

              <div className="mt-1 flex items-center justify-between text-[11px] text-white/55">
                <span>{item.clock.formattedDate}</span>
                <span>{item.clock.isNewYear ? `+${item.clock.delta.compact}` : `-${item.clock.delta.compact}`}</span>
              </div>

              <p className="mt-2.5 line-clamp-1 border-t border-white/10 pt-2 text-[11px] text-white/65">
                {item.greeting}
              </p>
            </motion.button>
          ))}
        </div>
      )}

      {/* City Spotlight Modal */}
      <AnimatePresence>
        {selectedCity && selectedClock && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCity(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-md rounded-3xl border ${theme.border} bg-[#0b1024] p-6 shadow-2xl`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className={`text-[11px] font-semibold tracking-widest uppercase ${theme.accentText}`}>
                    {selectedCity.region} - {selectedCity.utcOffset}
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-bold text-white">
                    {selectedCity.city}, {selectedCity.country}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCity(null)}
                  className="rounded-full p-1.5 text-white/50 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className={`mt-5 rounded-2xl border ${theme.border} bg-white/[0.04] p-4 text-center`}>
                <div className="text-[11px] uppercase tracking-widest text-white/55">
                  {selectedClock.statusLabel}
                </div>
                <div className={`font-display mt-1 text-4xl font-bold ${theme.accentText}`}>
                  {selectedClock.formattedTime}
                </div>
                <div className="mt-1 text-xs text-white/65">{selectedClock.formattedDate}</div>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-start gap-2.5 rounded-xl bg-white/[0.03] p-3">
                  <MapPin className={`mt-0.5 h-4 w-4 shrink-0 ${theme.accentText}`} />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-white/45">📍 Landmark</div>
                    <div className="text-white/90">{selectedCity.landmark}</div>
                  </div>
                </div>

                <div className="rounded-xl bg-white/[0.03] p-3">
                  <div className="text-[11px] uppercase tracking-wider text-white/45">💬 Local Greeting</div>
                  <div className={`mt-0.5 font-semibold ${theme.accentText}`}>{selectedCity.greeting}</div>
                </div>

                <div className="rounded-xl bg-white/[0.03] p-3">
                  <div className="text-[11px] uppercase tracking-wider text-white/45">🎊 New Year Tradition</div>
                  <div className="mt-0.5 leading-relaxed text-white/80">{selectedCity.tradition}</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}