export interface GameSettings {
  keybinds: {
    accelerate: string;
    brake: string;
    steerLeft: string;
    steerRight: string;
  };
  audio: {
    master: number;
    music: number;
    sfx: number;
  };
  graphics: {
    quality: "Low" | "Medium" | "High";
  };
}

export const DEFAULT_SETTINGS: GameSettings = {
  keybinds: {
    accelerate: "w",
    brake: "s",
    steerLeft: "a",
    steerRight: "d",
  },
  audio: {
    master: 80,
    music: 60,
    sfx: 70,
  },
  graphics: {
    quality: "High",
  },
};

const SETTINGS_KEY = "tropicalRacerSettings";

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      keybinds: { ...DEFAULT_SETTINGS.keybinds, ...parsed.keybinds },
      audio: { ...DEFAULT_SETTINGS.audio, ...parsed.audio },
      graphics: { ...DEFAULT_SETTINGS.graphics, ...parsed.graphics },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function formatKeyLabel(key: string): string {
  const labels: Record<string, string> = {
    arrowup: "↑",
    arrowdown: "↓",
    arrowleft: "←",
    arrowright: "→",
    " ": "Space",
    escape: "Esc",
    enter: "Enter",
    shift: "Shift",
    control: "Ctrl",
    alt: "Alt",
  };
  const lower = key.toLowerCase();
  return labels[lower] ?? key.toUpperCase();
}
