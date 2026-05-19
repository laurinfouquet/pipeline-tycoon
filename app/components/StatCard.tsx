"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, Reply, CalendarCheck, Trophy } from "lucide-react";
import { ActionType } from "../types";

const ICON_MAP: Record<ActionType, React.ElementType> = {
  dm: MessageSquare,
  reply: Reply,
  meeting: CalendarCheck,
  deal: Trophy,
};

const COLOR_MAP: Record<ActionType, string> = {
  dm: "text-blue-400 border-blue-400/20 bg-blue-400/5",
  reply: "text-amber-400 border-amber-400/20 bg-amber-400/5",
  meeting: "text-emerald-400 border-emerald-400/20 bg-emerald-400/5",
  deal: "text-purple-400 border-purple-400/20 bg-purple-400/5",
};

const LABEL_MAP: Record<ActionType, string> = {
  dm: "DMs raus",
  reply: "Antworten",
  meeting: "Termine",
  deal: "Deals",
};

interface StatCardProps {
  type: ActionType;
  count: number;
}

export function StatCard({ type, count }: StatCardProps) {
  const Icon = ICON_MAP[type];
  const color = COLOR_MAP[type];
  const [bounce, setBounce] = useState(false);
  const prevCount = useRef(count);

  useEffect(() => {
    if (count !== prevCount.current) {
      prevCount.current = count;
      setBounce(true);
      const t = setTimeout(() => setBounce(false), 400);
      return () => clearTimeout(t);
    }
  }, [count]);

  return (
    <div className={`rounded-2xl border px-4 py-3 ${color}`}>
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="w-4 h-4 opacity-60" />
        <span className="text-xs font-semibold opacity-50 uppercase tracking-wider">
          {LABEL_MAP[type]}
        </span>
      </div>
      <p
        className={`text-5xl font-black tabular-nums leading-none ${bounce ? "animate-stat-bounce" : ""}`}
      >
        {count}
      </p>
    </div>
  );
}
