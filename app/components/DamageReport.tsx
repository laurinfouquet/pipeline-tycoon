"use client";

import { useEffect, useState } from "react";
import { getCityLevel } from "../types";
import {
  MessageSquare,
  Reply,
  CalendarCheck,
  Trophy,
  Clock,
  Sparkles,
} from "lucide-react";

interface DamageReportProps {
  counts: { dm: number; reply: number; meeting: number; deal: number };
  xp: number;
  sessionStart: number;
  onClose: () => void;
}

function pct(a: number, b: number): string {
  if (b === 0) return "--";
  return `${Math.round((a / b) * 100)}%`;
}

function formatTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function DamageReport({
  counts,
  xp,
  sessionStart,
  onClose,
}: DamageReportProps) {
  const [visible, setVisible] = useState(false);
  const elapsed = Date.now() - sessionStart;
  const level = getCityLevel(xp);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  const rows = [
    {
      icon: Clock,
      label: "Session-Zeit",
      value: formatTime(elapsed),
      sub: null,
      color: "text-white/70",
    },
    {
      icon: MessageSquare,
      label: "DMs raus",
      value: counts.dm,
      sub: null,
      color: "text-blue-400",
    },
    {
      icon: Reply,
      label: "Antworten",
      value: counts.reply,
      sub: `Reply-Rate ${pct(counts.reply, counts.dm)}`,
      color: "text-amber-400",
    },
    {
      icon: CalendarCheck,
      label: "Termine",
      value: counts.meeting,
      sub: `Termin-Quote ${pct(counts.meeting, counts.reply)}`,
      color: "text-emerald-400",
    },
    {
      icon: Trophy,
      label: "Deals",
      value: counts.deal,
      sub: `Close-Rate ${pct(counts.deal, counts.meeting)}`,
      color: "text-purple-400",
    },
  ];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-8 transition-all duration-300 ${
        visible ? "bg-black/80 backdrop-blur-md" : "bg-black/0"
      }`}
      onClick={handleClose}
    >
      <div
        className={`bg-[#12121e] border border-white/10 rounded-3xl p-10 w-full max-w-2xl shadow-2xl transition-all duration-300 ${
          visible
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-8"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-4xl font-black text-center mb-1 tracking-tight">
          Session Report
        </h2>
        <p className="text-center text-white/40 text-lg mb-8">
          Damage done.
        </p>

        <div className="space-y-4">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between py-3 border-b border-white/5 last:border-0"
            >
              <div className="flex items-center gap-3">
                <row.icon className={`w-6 h-6 ${row.color}`} />
                <span className="text-lg text-white/80">{row.label}</span>
              </div>
              <div className="text-right">
                <span className="text-3xl font-black tabular-nums">{row.value}</span>
                {row.sub && (
                  <p className="text-sm text-white/40">{row.sub}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-purple/10 border border-purple/30 rounded-2xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-purple" />
            <span className="text-xl font-black text-purple">
              {level.name}
            </span>
          </div>
          <span className="text-xl font-mono text-white/60">
            {xp.toLocaleString()} XP
          </span>
        </div>

        <button
          onClick={handleClose}
          className="mt-8 w-full py-4 rounded-2xl bg-purple font-black text-white text-xl hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
        >
          Weiter bauen
        </button>
      </div>
    </div>
  );
}
