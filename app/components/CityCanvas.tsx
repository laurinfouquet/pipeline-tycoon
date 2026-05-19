"use client";

import { ActionType } from "../types";

interface CityCanvasProps {
  counts: Record<ActionType, number>;
}

const GROUND_Y = 250;

interface ZoneConfig {
  xStart: number;
  xEnd: number;
  spacing: number;
}

const ZONES: Record<ActionType, ZoneConfig> = {
  dm: { xStart: 30, xEnd: 170, spacing: 20 },
  reply: { xStart: 190, xEnd: 350, spacing: 24 },
  meeting: { xStart: 370, xEnd: 530, spacing: 28 },
  deal: { xStart: 550, xEnd: 620, spacing: 30 },
};

function getX(type: ActionType, index: number): number {
  const zone = ZONES[type];
  const width = zone.xEnd - zone.xStart;
  return zone.xStart + (index * zone.spacing) % width;
}

function Tent({ index }: { index: number }) {
  const x = getX("dm", index);
  return (
    <g className="animate-spawn">
      <polygon
        points={`${x},${GROUND_Y} ${x + 16},${GROUND_Y} ${x + 8},${GROUND_Y - 14}`}
        fill="#C9A87C"
      />
    </g>
  );
}

function House({ index }: { index: number }) {
  const x = getX("reply", index);
  const w = 18;
  const h = 22;
  return (
    <g className="animate-spawn">
      <rect x={x} y={GROUND_Y - h} width={w} height={h} fill="#E8C9A5" />
      <polygon
        points={`${x - 2},${GROUND_Y - h} ${x + w + 2},${GROUND_Y - h} ${x + w / 2},${GROUND_Y - h - 12}`}
        fill="#A0522D"
      />
      <rect x={x + 6} y={GROUND_Y - 10} width={6} height={10} fill="#6B3A1F" />
    </g>
  );
}

function Tree({ index }: { index: number }) {
  const x = getX("meeting", index);
  return (
    <g className="animate-spawn">
      <rect x={x - 2} y={GROUND_Y - 16} width={4} height={16} fill="#6B3A1F" />
      <circle cx={x} cy={GROUND_Y - 26} r={13} fill="#3B7A2E" />
    </g>
  );
}

function Skyscraper({ index }: { index: number }) {
  const x = getX("deal", index);
  const w = 22;
  const h = 58;
  const top = GROUND_Y - h;
  return (
    <g className="animate-spawn">
      <rect x={x} y={top} width={w} height={h} fill="#6B7C93" />
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: 3 }).map((_, col) => (
          <rect
            key={`${row}-${col}`}
            x={x + 3 + col * 6}
            y={top + 4 + row * 11}
            width={4}
            height={6}
            fill="#F5D66E"
          />
        ))
      )}
    </g>
  );
}

export function CityCanvas({ counts }: CityCanvasProps) {
  return (
    <div className="flex-1 min-h-0 rounded-2xl overflow-hidden border border-white/10">
      <svg
        viewBox="0 0 640 280"
        preserveAspectRatio="xMidYEnd meet"
        className="w-full h-full block"
      >
        <style>{`
          @keyframes spawn {
            0% { opacity: 0; transform: translateY(12px); }
            60% { opacity: 1; transform: translateY(-3px); }
            80% { transform: translateY(1px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-spawn {
            animation: spawn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
          }
        `}</style>

        <rect width="640" height="280" fill="#87CEEB" />
        <rect y={GROUND_Y} width="640" height={280 - GROUND_Y} fill="#7BA05B" />

        {Array.from({ length: counts.dm }).map((_, i) => (
          <Tent key={`tent-${i}`} index={i} />
        ))}
        {Array.from({ length: counts.reply }).map((_, i) => (
          <House key={`house-${i}`} index={i} />
        ))}
        {Array.from({ length: counts.meeting }).map((_, i) => (
          <Tree key={`tree-${i}`} index={i} />
        ))}
        {Array.from({ length: counts.deal }).map((_, i) => (
          <Skyscraper key={`sky-${i}`} index={i} />
        ))}
      </svg>
    </div>
  );
}
