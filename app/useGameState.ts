"use client";

import { useState, useCallback } from "react";
import {
  ActionType,
  ACTION_CONFIGS,
  GameState,
  COMBO_TIMEOUT_MS,
} from "./types";

function initialState(): GameState {
  return {
    counts: { dm: 0, reply: 0, meeting: 0, deal: 0 },
    xp: 0,
    combo: 1,
    lastActionTime: null,
    sessionStart: Date.now(),
    history: [],
  };
}

export interface ActionResult {
  earnedXp: number;
  combo: number;
  prevXp: number;
  newXp: number;
  actionLabel: string;
}

export function useGameState() {
  const [state, setState] = useState<GameState>(initialState);
  const [lastResult, setLastResult] = useState<ActionResult | null>(null);

  const doAction = useCallback((type: ActionType) => {
    setState((prev) => {
      const config = ACTION_CONFIGS.find((c) => c.type === type)!;
      const now = Date.now();

      const comboActive =
        prev.lastActionTime !== null &&
        now - prev.lastActionTime < COMBO_TIMEOUT_MS;
      const newCombo = comboActive ? Math.min(prev.combo + 1, 5) : 1;

      const earnedXp = config.xp * newCombo;
      const totalXp = prev.xp + earnedXp;

      setLastResult({
        earnedXp,
        combo: newCombo,
        prevXp: prev.xp,
        newXp: totalXp,
        actionLabel: config.label,
      });

      return {
        ...prev,
        counts: { ...prev.counts, [type]: prev.counts[type] + 1 },
        xp: totalXp,
        combo: newCombo,
        lastActionTime: now,
        history: [...prev.history, type],
      };
    });
  }, []);

  const undo = useCallback(() => {
    setState((prev) => {
      if (prev.history.length === 0) return prev;

      const lastType = prev.history[prev.history.length - 1];
      const config = ACTION_CONFIGS.find((c) => c.type === lastType)!;
      const newXp = Math.max(0, prev.xp - config.xp);

      return {
        ...prev,
        counts: { ...prev.counts, [lastType]: prev.counts[lastType] - 1 },
        xp: newXp,
        combo: 1,
        history: prev.history.slice(0, -1),
      };
    });
  }, []);

  const reset = useCallback(() => {
    setState(initialState());
    setLastResult(null);
  }, []);

  const endSession = useCallback(() => {
    setState((prev) => ({ ...prev, sessionStart: 0 }));
  }, []);

  return { state, lastResult, doAction, undo, reset, endSession };
}
