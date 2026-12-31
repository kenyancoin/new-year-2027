import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Gamepad2,
  Trophy,
  RotateCcw,
  Sparkles,
  Flame,
  Star,
  Heart,
  Crown,
  Music,
  Moon,
  Wine,
  Gift,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { TRIVIA_QUESTIONS } from "../data/triviaQuestions";
import useLocalStorage from "../hooks/useLocalStorage";
import soundEngine from "../audio/soundEngine";

const MEMORY_ICONS = [
  { key: "spark", label: "Sparkle", Icon: Sparkles },
  { key: "flame", label: "Lantern", Icon: Flame },
  { key: "star", label: "Star", Icon: Star },
  { key: "heart", label: "Heart", Icon: Heart },
  { key: "crown", label: "Crown", Icon: Crown },
  { key: "music", label: "Music", Icon: Music },
  { key: "moon", label: "Moon", Icon: Moon },
  { key: "wine", label: "Toast", Icon: Wine },
];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck() {
  const pairs = [...MEMORY_ICONS, ...MEMORY_ICONS].map((item, index) => ({
    uid: `${item.key}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    pairKey: item.key,
    label: item.label,
    Icon: item.Icon,
  }));
  return shuffle(pairs);
}

function TriviaGame({ theme, onToast }) {
  const [bestScore, setBestScore] = useLocalStorage("ny2027_trivia_best", 0);
  const [roundSize, setRoundSize] = useState(8);
  const [deck, setDeck] = useState(() => shuffle(TRIVIA_QUESTIONS).slice(0, 8));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = deck[index];

  const startNewRound = (size = roundSize) => {
    setRoundSize(size);
    setDeck(shuffle(TRIVIA_QUESTIONS).slice(0, size));
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
  };

  const handleAnswer = (choiceIdx) => {
    if (selected !== null) return;
    setSelected(choiceIdx);
    const isCorrect = choiceIdx === current.answer;
    soundEngine.playTriviaResult(isCorrect);

    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= deck.length) {
      setFinished(true);
      if (score > bestScore) {
        setBestScore(score);
        onToast(`🏆🔥 New trivia high score: ${score}/${deck.length}!`);
      }
      if (score >= Math.ceil(deck.length * 0.7)) {
        confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 }, colors: theme.confetti });
      }
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  };

  if (finished) {
    const pct = Math.round((score / deck.length) * 100);
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-white/15 bg-white/[0.04] p-8 text-center">
        <Trophy className={`mx-auto h-12 w-12 ${theme.accentText}`} />
        <h3 className="font-display mt-3 text-3xl font-bold text-white">
          ⭐ Score: {score} / {deck.length}
        </h3>
        <p className="mt-1 text-sm text-white/65">
          {pct >= 80
            ? "👑🎉 Midnight legend! You know your New Year traditions!"
            : pct >= 50
            ? "👏✨ Solid celebration trivia run!"
            : "😄🔥 Great warm-up — try another round!"}
        </p>
        <p className={`mt-3 text-xs font-semibold ${theme.accentText}`}>
          All-time best: {bestScore} correct
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => startNewRound(8)}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ${theme.primaryBtn}`}
          >
            <RotateCcw className="h-4 w-4" />
            🎯 Play 8 Questions
          </button>
          <button
            type="button"
            onClick={() => startNewRound(TRIVIA_QUESTIONS.length)}
            className="rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
          >
            🔥 Full 20-Question Mode
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/65">
        <span>
          Question {index + 1} of {deck.length} - {current.category}
        </span>
        <div className="flex items-center gap-3">
          <span>⭐ Score: {score}</span>
          <span>🔥 Streak: {streak}</span>
          <span className={theme.accentText}>🏆 Best: {bestScore}</span>
        </div>
      </div>

      <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
        <h3 className="text-lg font-semibold leading-snug text-white sm:text-xl">
          {current.question}
        </h3>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {current.options.map((opt, idx) => {
            const isPicked = selected === idx;
            const isRight = idx === current.answer;
            let style = "border-white/15 bg-white/5 text-white/85 hover:bg-white/10";
            if (selected !== null) {
              if (isRight) style = "border-emerald-400/70 bg-emerald-500/20 text-emerald-100";
              else if (isPicked) style = "border-rose-400/70 bg-rose-500/20 text-rose-100";
              else style = "border-white/10 bg-white/[0.02] text-white/40";
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={selected !== null}
                onClick={() => handleAnswer(idx)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${style}`}
              >
                <span>{opt}</span>
                {selected !== null && isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />}
                {selected !== null && isPicked && !isRight && <XCircle className="h-4 w-4 shrink-0 text-rose-300" />}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 flex flex-col gap-4 rounded-xl border border-white/10 bg-slate-950/60 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-xs leading-relaxed text-white/80">{current.explanation}</p>
            <button
              type="button"
              onClick={handleNext}
              className={`shrink-0 rounded-full px-5 py-2 text-xs font-semibold ${theme.primaryBtn}`}
            >
              {index + 1 >= deck.length ? "🏆 See Results" : "➡️ Next Question"}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function MemoryMatchGame({ theme, onToast }) {
  const [bestMoves, setBestMoves] = useLocalStorage("ny2027_match_best", null);
  const [cards, setCards] = useState(() => buildDeck());
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [locked, setLocked] = useState(false);

  const won = matched.length === MEMORY_ICONS.length;

  useEffect(() => {
    if (won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [won]);

  const resetGame = () => {
    setCards(buildDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setSeconds(0);
    setLocked(false);
  };

  const handleFlip = (idx) => {
    if (locked || won) return;
    const card = cards[idx];
    if (flipped.includes(idx) || matched.includes(card.pairKey)) return;

    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextFlipped;
      const first = cards[firstIdx];
      const second = cards[secondIdx];

      if (first.pairKey === second.pairKey) {
        const nextMatched = [...matched, first.pairKey];
        setMatched(nextMatched);
        setFlipped([]);
        soundEngine.playSparkle();

        if (nextMatched.length === MEMORY_ICONS.length) {
          const finalMoves = moves + 1;
          confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 }, colors: theme.confetti });
          if (bestMoves === null || finalMoves < bestMoves) {
            setBestMoves(finalMoves);
            onToast(`🏆🎉 New record: solved in ${finalMoves} moves!`);
          } else {
            onToast(`🎉🧩 Matched all 8 pairs in ${finalMoves} moves!`);
          }
        }
      } else {
        setLocked(true);
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/70">
        <div className="flex items-center gap-4">
          <span>👆 Moves: {moves}</span>
          <span>⏱️ Time: {seconds}s</span>
          <span>
            🧩 Pairs: {matched.length}/{MEMORY_ICONS.length}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {bestMoves !== null && <span className={theme.accentText}>🏆 Best: {bestMoves}</span>}
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 hover:bg-white/15"
          >
            <RotateCcw className="h-3 w-3" />
            🔄 Restart
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {cards.map((card, idx) => {
          const isOpen = flipped.includes(idx) || matched.includes(card.pairKey);
          const isDone = matched.includes(card.pairKey);
          const CardIcon = card.Icon;
          return (
            <motion.button
              key={card.uid}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => handleFlip(idx)}
              className={`flex aspect-square flex-col items-center justify-center rounded-2xl border transition ${
                isDone
                  ? `${theme.border} bg-white/15 text-white shadow-lg`
                  : isOpen
                  ? "border-white/35 bg-white/10 text-white"
                  : "border-white/10 bg-white/[0.04] text-white/35 hover:border-white/25 hover:bg-white/[0.08]"
              }`}
            >
              {isOpen ? (
                <>
                  <CardIcon className={`h-6 w-6 sm:h-7 sm:w-7 ${theme.accentText}`} />
                  <span className="mt-1 text-[9px] uppercase tracking-wider text-white/65">
                    {card.label}
                  </span>
                </>
              ) : (
                <Gift className="h-6 w-6 opacity-50" />
              )}
            </motion.button>
          );
        })}
      </div>

      {won && (
        <div className="mt-5 rounded-2xl border border-white/15 bg-white/[0.06] p-4 text-center">
          <p className={`font-display text-lg font-bold ${theme.accentText}`}>
            🎉🏆 You matched all 8 pairs in {moves} moves and {seconds}s! ✨
          </p>
        </div>
      )}
    </div>
  );
}

export default function PartyGames({ theme, onToast }) {
  const [activeGame, setActiveGame] = useState("trivia");

  return (
    <section
      data-interactive
      className={`mx-auto w-full max-w-6xl rounded-[2rem] border ${theme.border} bg-slate-950/55 p-6 backdrop-blur-xl shadow-2xl sm:p-8`}
    >
      <div className="mb-6 flex flex-col items-center text-center">
        <div
          className={`mb-2.5 inline-flex items-center gap-2 rounded-full border ${theme.border} bg-white/5 px-3.5 py-1 text-xs font-semibold tracking-widest uppercase ${theme.accentText}`}
        >
          <Gamepad2 className="h-3.5 w-3.5" />
          🎮🕹️ Midnight Arcade
        </div>
        <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
          New Year Party Games 🎉🏆
        </h2>
        <p className="mt-1 text-sm text-white/65">
          Test your global New Year knowledge or beat your best score in Midnight Match.
        </p>

        <div className="mt-5 inline-flex rounded-full border border-white/15 bg-white/5 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveGame("trivia")}
            className={`rounded-full px-5 py-2 transition ${
              activeGame === "trivia" ? theme.primaryBtn : "text-white/70 hover:text-white"
            }`}
          >
            🌍 Global Trivia
          </button>
          <button
            type="button"
            onClick={() => setActiveGame("match")}
            className={`rounded-full px-5 py-2 transition ${
              activeGame === "match" ? theme.primaryBtn : "text-white/70 hover:text-white"
            }`}
          >
            🃏 Memory Match
          </button>
        </div>
      </div>

      {activeGame === "trivia" ? (
        <TriviaGame theme={theme} onToast={onToast} />
      ) : (
        <MemoryMatchGame theme={theme} onToast={onToast} />
      )}
    </section>
  );
}