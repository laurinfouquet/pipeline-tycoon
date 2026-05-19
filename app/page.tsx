"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import confetti from "canvas-confetti";
import { useGameState } from "./useGameState";
import { StatCard } from "./components/StatCard";
import { CityCanvas } from "./components/CityCanvas";
import { ToastContainer, ToastMessage } from "./components/Toast";
import { DamageReport } from "./components/DamageReport";
import {
  ACTION_CONFIGS,
  ActionType,
  getCityLevel,
  getNextCityLevel,
} from "./types";
import {
  Undo2,
  RotateCcw,
  Flag,
  Send,
  MessageCircle,
  CalendarPlus,
  Gem,
} from "lucide-react";

const ACTION_STYLES: Record<
  ActionType,
  { bg: string; border: string; shadow: string; icon: React.ElementType }
> = {
  dm: {
    bg: "from-blue-500/25 to-blue-600/5",
    border: "border-blue-400/30 hover:border-blue-400/70",
    shadow: "hover:shadow-[0_0_30px_rgba(96,165,250,0.2)]",
    icon: Send,
  },
  reply: {
    bg: "from-amber-500/25 to-amber-600/5",
    border: "border-amber-400/30 hover:border-amber-400/70",
    shadow: "hover:shadow-[0_0_30px_rgba(251,191,36,0.2)]",
    icon: MessageCircle,
  },
  meeting: {
    bg: "from-emerald-500/25 to-emerald-600/5",
    border: "border-emerald-400/30 hover:border-emerald-400/70",
    shadow: "hover:shadow-[0_0_30px_rgba(52,211,153,0.2)]",
    icon: CalendarPlus,
  },
  deal: {
    bg: "from-purple-500/25 to-purple-600/5",
    border: "border-purple-400/30 hover:border-purple-400/70",
    shadow: "hover:shadow-[0_0_30px_rgba(167,139,250,0.2)]",
    icon: Gem,
  },
};

const ACTION_TEXT_COLORS: Record<ActionType, string> = {
  dm: "text-blue-300",
  reply: "text-amber-300",
  meeting: "text-emerald-300",
  deal: "text-purple-300",
};

export default function Home() {
  const { state, lastResult, doAction, undo, reset } = useGameState();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showReport, setShowReport] = useState(false);
  const [pulsingBtn, setPulsingBtn] = useState<ActionType | null>(null);
  const toastIdRef = useRef(0);

  const addToast = useCallback(
    (text: string, type: ToastMessage["type"] = "xp") => {
      const id = ++toastIdRef.current;
      setToasts((prev) => [...prev, { id, text, type }]);
    },
    []
  );

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const prevResultRef = useRef(lastResult);
  useEffect(() => {
    if (!lastResult || lastResult === prevResultRef.current) return;
    prevResultRef.current = lastResult;

    const comboStr = lastResult.combo > 1 ? ` (x${lastResult.combo})` : "";
    addToast(
      `+${lastResult.earnedXp} XP · ${lastResult.actionLabel}${comboStr}`
    );

    const prevLevel = getCityLevel(lastResult.prevXp);
    const newLevel = getCityLevel(lastResult.newXp);
    if (newLevel.xpThreshold > prevLevel.xpThreshold) {
      setTimeout(() => {
        addToast(`🎉 ${newLevel.name} freigeschaltet!`, "levelup");
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { x: 0.5, y: 0.4 },
          colors: ["#7F77DD", "#9f97ff", "#34d399", "#fbbf24", "#60a5fa"],
        });
      }, 600);
    }
  }, [lastResult, addToast]);

  const handleAction = (type: ActionType) => {
    doAction(type);
    setPulsingBtn(type);
    setTimeout(() => setPulsingBtn(null), 200);
  };

  const currentLevel = getCityLevel(state.xp);
  const nextLevel = getNextCityLevel(state.xp);

  const xpInLevel = state.xp - currentLevel.xpThreshold;
  const xpForLevel = nextLevel
    ? nextLevel.xpThreshold - currentLevel.xpThreshold
    : 1;
  const xpProgress = nextLevel ? (xpInLevel / xpForLevel) * 100 : 100;

  return (
    <main className="h-screen w-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)] p-8 flex flex-col gap-4">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      {showReport && (
        <DamageReport
          counts={state.counts}
          xp={state.xp}
          sessionStart={state.sessionStart}
          onClose={() => setShowReport(false)}
        />
      )}

      {/* 1. Stat Cards */}
      <div className="grid grid-cols-4 gap-3">
        {(["dm", "reply", "meeting", "deal"] as ActionType[]).map((type) => (
          <StatCard key={type} type={type} count={state.counts[type]} />
        ))}
      </div>

      {/* 2. Level + Combo */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight leading-none">
            {currentLevel.name}
          </h1>
          <span className="text-sm text-white/40 font-mono">
            {state.xp.toLocaleString()} XP
          </span>
        </div>
        {state.combo > 1 && (
          <div
            className={`bg-purple/15 border border-purple/40 rounded-2xl px-5 py-2 ${
              state.combo >= 3 ? "combo-glow" : ""
            }`}
          >
            <span className="text-purple font-black text-2xl">
              x{state.combo}
            </span>
          </div>
        )}
      </div>

      {/* 3. XP Progress Bar */}
      <div>
        <div className="w-full bg-white/8 rounded-full h-4 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple to-purple-glow rounded-full transition-all duration-500 ease-out"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
        <p className="text-xs text-center text-white/35 mt-1">
          {nextLevel
            ? `${xpInLevel} / ${xpForLevel} XP bis ${nextLevel.name}`
            : "Max Level erreicht!"}
        </p>
      </div>

      {/* 4. Stadt-Canvas — takes remaining space */}
      <CityCanvas counts={state.counts} />

      {/* 5. Action Buttons */}
      <div className="grid grid-cols-4 gap-3">
        {ACTION_CONFIGS.map((cfg) => {
          const style = ACTION_STYLES[cfg.type];
          const Icon = style.icon;
          const isPulsing = pulsingBtn === cfg.type;
          return (
            <button
              key={cfg.type}
              onClick={() => handleAction(cfg.type)}
              className={`
                relative rounded-2xl py-5 px-4 border bg-gradient-to-b
                ${style.bg} ${style.border} ${style.shadow}
                active:scale-[0.96] transition-all duration-150 cursor-pointer group
                ${isPulsing ? "animate-pulse-btn" : ""}
              `}
            >
              <Icon
                className={`w-7 h-7 mx-auto mb-2 ${ACTION_TEXT_COLORS[cfg.type]} opacity-80 group-hover:opacity-100 transition-opacity`}
              />
              <div
                className={`text-lg font-bold ${ACTION_TEXT_COLORS[cfg.type]} leading-tight`}
              >
                {cfg.label}
              </div>
              <div className="text-sm text-white/40 font-medium mt-0.5">
                +{cfg.xp} XP
              </div>
            </button>
          );
        })}
      </div>

      {/* 6. Utility Buttons */}
      <div className="flex gap-3 justify-center">
        <button
          onClick={undo}
          disabled={state.history.length === 0}
          className="flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 active:scale-[0.97] transition-all disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
        >
          <Undo2 className="w-4 h-4" /> Undo
        </button>
        <button
          onClick={() => setShowReport(true)}
          className="flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 active:scale-[0.97] transition-all cursor-pointer"
        >
          <Flag className="w-4 h-4" /> Session beenden
        </button>
        <button
          onClick={reset}
          className="flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl bg-red-500/8 border border-red-500/20 text-red-400 hover:bg-red-500/15 active:scale-[0.97] transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>
    </main>
  );
}
