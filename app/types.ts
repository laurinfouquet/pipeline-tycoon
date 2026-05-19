export type ActionType = "dm" | "reply" | "meeting" | "deal";

export interface ActionConfig {
  type: ActionType;
  label: string;
  xp: number;
  building: string;
}

export interface CityLevel {
  xpThreshold: number;
  name: string;
}

export interface GameState {
  counts: Record<ActionType, number>;
  xp: number;
  combo: number;
  lastActionTime: number | null;
  sessionStart: number;
  history: ActionType[];
}

export const ACTION_CONFIGS: ActionConfig[] = [
  { type: "dm", label: "DMs raus", xp: 5, building: "Zelt" },
  { type: "reply", label: "Antworten", xp: 25, building: "Haus" },
  { type: "meeting", label: "Termine", xp: 80, building: "Baum" },
  { type: "deal", label: "Deals", xp: 250, building: "Wolkenkratzer" },
];

export const CITY_LEVELS: CityLevel[] = [
  { xpThreshold: 0, name: "Dorf" },
  { xpThreshold: 150, name: "Kleinstadt" },
  { xpThreshold: 400, name: "Stadt" },
  { xpThreshold: 900, name: "Grossstadt" },
  { xpThreshold: 1800, name: "Metropole" },
  { xpThreshold: 3500, name: "Megacity" },
];

export const COMBO_TIMEOUT_MS = 180_000;

export function getCityLevel(xp: number): CityLevel {
  for (let i = CITY_LEVELS.length - 1; i >= 0; i--) {
    if (xp >= CITY_LEVELS[i].xpThreshold) return CITY_LEVELS[i];
  }
  return CITY_LEVELS[0];
}

export function getNextCityLevel(xp: number): CityLevel | null {
  for (const level of CITY_LEVELS) {
    if (xp < level.xpThreshold) return level;
  }
  return null;
}
