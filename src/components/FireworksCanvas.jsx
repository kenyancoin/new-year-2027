import { useEffect, useRef } from "react";
import FireworksEngine from "../canvas/FireworksEngine";
import soundEngine from "../audio/soundEngine";

export default function FireworksCanvas({
  palette,
  shapeMode = "mixed",
  soundEnabled = false,
  triggerCount = 0,
}) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const soundRef = useRef(soundEnabled);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const engine = new FireworksEngine(canvas, {
      palette,
      shapeMode,
      density: 1,
      autoInterval: 1100,
      onBurst: (intensity) => {
        if (soundRef.current) {
          soundEngine.playFireworkBurst(intensity);
        }
      },
      onLaunch: () => {
        if (soundRef.current && Math.random() > 0.55) {
          soundEngine.playRocketLaunch();
        }
      },
    });

    engineRef.current = engine;
    engine.start();
    engine.launchVolley(4);

    const onPointerDown = (e) => {
      if (e.target.closest("button, a, input, textarea, select, [data-interactive]")) {
        return;
      }
      engine.launch(e.clientX, e.clientY);
    };

    window.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      engine.stop();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setPalette(palette);
  }, [palette]);

  useEffect(() => {
    engineRef.current?.setShapeMode(shapeMode);
  }, [shapeMode]);

  useEffect(() => {
    if (triggerCount > 0 && engineRef.current) {
      engineRef.current.launchVolley(7);
    }
  }, [triggerCount]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      aria-hidden="true"
    />
  );
}