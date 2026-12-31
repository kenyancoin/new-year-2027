import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Volume2,
  VolumeX,
  Sliders,
  Music,
  Sparkles,
  Flame,
  Wine,
  PartyPopper,
  X,
} from "lucide-react";
import soundEngine from "../audio/soundEngine";

export default function AudioMixer({
  theme,
  soundEnabled,
  onToggleSound,
  onLaunchFirework,
}) {
  const [open, setOpen] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [masterVol, setMasterVol] = useState(0.7);
  const [sfxVol, setSfxVol] = useState(0.8);
  const [ambientVol, setAmbientVol] = useState(0.35);

  const ensureUnmuted = () => {
    if (!soundEnabled) {
      onToggleSound(true);
    }
  };

  const handleToggleAmbient = () => {
    const active = soundEngine.toggleAmbient();
    setAmbientOn(active);
    if (active && !soundEnabled) {
      onToggleSound(true);
    }
  };

  const handlePad = (fn) => {
    ensureUnmuted();
    fn();
  };

  return (
    <div data-interactive className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            className={`mb-3 w-72 rounded-3xl border ${theme.border} bg-[#090e22]/95 p-5 shadow-2xl backdrop-blur-xl`}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className={`h-4 w-4 ${theme.accentText}`} />
                <span className="text-sm font-semibold text-white">🎧 Sound &amp; Synth Mixer</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-white/50 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Ambient Toggle */}
            <button
              type="button"
              onClick={handleToggleAmbient}
              className={`mb-4 flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                ambientOn
                  ? `${theme.border} bg-white/10 text-white`
                  : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Music className={`h-4 w-4 ${ambientOn ? theme.accentText : "text-white/50"}`} />
                🎹 Midnight Synth Pad
              </span>
              <span className={ambientOn ? theme.accentText : "text-white/40"}>
                {ambientOn ? "PLAYING" : "OFF"}
              </span>
            </button>

            {/* Volume Sliders */}
            <div className="space-y-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between text-white/70">
                  <span>🔊 Master</span>
                  <span>{Math.round(masterVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={masterVol}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setMasterVol(v);
                    soundEngine.setMasterVolume(v);
                  }}
                  className="w-full accent-amber-300"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-white/70">
                  <span>🎆 Fireworks &amp; FX</span>
                  <span>{Math.round(sfxVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={sfxVol}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSfxVol(v);
                    soundEngine.setSfxVolume(v);
                  }}
                  className="w-full accent-amber-300"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-white/70">
                  <span>🌙 Ambient Pad</span>
                  <span>{Math.round(ambientVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={ambientVol}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setAmbientVol(v);
                    soundEngine.setAmbientVolume(v);
                  }}
                  className="w-full accent-amber-300"
                />
              </div>
            </div>

            {/* Soundboard Pads */}
            <div className="mt-4 border-t border-white/10 pt-3.5">
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-white/45">
                🎛️ Instant FX Pads
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handlePad(() => soundEngine.playCorkPop())}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-white/85 transition hover:bg-white/15"
                >
                  <PartyPopper className="h-3.5 w-3.5" />
                  🍾 Cork Pop
                </button>
                <button
                  type="button"
                  onClick={() => handlePad(() => soundEngine.playGlassClink())}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-white/85 transition hover:bg-white/15"
                >
                  <Wine className="h-3.5 w-3.5" />
                  🥂 Clink
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handlePad(() => {
                      soundEngine.playFireworkBurst(1.1);
                      if (onLaunchFirework) onLaunchFirework();
                    })
                  }
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-white/85 transition hover:bg-white/15"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  💥 Boom
                </button>
                <button
                  type="button"
                  onClick={() => handlePad(() => soundEngine.playLanternWhoosh())}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-white/85 transition hover:bg-white/15"
                >
                  <Flame className="h-3.5 w-3.5" />
                  🏮 Lantern
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Floating Toggle */}
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`inline-flex items-center gap-2 rounded-full border ${theme.border} bg-slate-950/85 px-4 py-2.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition hover:bg-white/10`}
        >
          <Sliders className={`h-4 w-4 ${theme.accentText}`} />
          🎚️ Mixer
        </button>

        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled;
            onToggleSound(next);
            if (!next) setAmbientOn(false);
          }}
          aria-label={soundEnabled ? "Mute audio" : "Enable audio"}
          className={`flex h-10 w-10 items-center justify-center rounded-full shadow-xl transition hover:scale-105 ${
            soundEnabled ? theme.primaryBtn : "border border-white/20 bg-slate-950/85 text-white/80"
          }`}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}