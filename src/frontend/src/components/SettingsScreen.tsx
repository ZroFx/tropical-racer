import { useCallback, useEffect, useState } from "react";
import {
  type GameSettings,
  formatKeyLabel,
  loadSettings,
  saveSettings,
} from "../lib/settings";

interface SettingsScreenProps {
  onBack: () => void;
}

type KeybindField = keyof GameSettings["keybinds"];

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  const [listeningFor, setListeningFor] = useState<KeybindField | null>(null);

  // Save whenever settings change
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Listen for key press when rebinding
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!listeningFor) return;
      e.preventDefault();
      const key = e.key.toLowerCase();
      setSettings((prev) => ({
        ...prev,
        keybinds: { ...prev.keybinds, [listeningFor]: key },
      }));
      setListeningFor(null);
    },
    [listeningFor],
  );

  useEffect(() => {
    if (listeningFor) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [listeningFor, handleKeyDown]);

  const startListening = (field: KeybindField) => {
    setListeningFor(field);
  };

  const updateAudio = (field: keyof GameSettings["audio"], value: number) => {
    setSettings((prev) => ({
      ...prev,
      audio: { ...prev.audio, [field]: value },
    }));
  };

  const updateGraphics = (quality: GameSettings["graphics"]["quality"]) => {
    setSettings((prev) => ({
      ...prev,
      graphics: { ...prev.graphics, quality },
    }));
  };

  const keybindRows: Array<{
    label: string;
    field: KeybindField;
    ocid: string;
    hint: string;
  }> = [
    {
      label: "Accelerate",
      field: "accelerate",
      ocid: "settings.accelerate_input",
      hint: "W / ↑",
    },
    {
      label: "Brake / Reverse",
      field: "brake",
      ocid: "settings.brake_input",
      hint: "S / ↓",
    },
    {
      label: "Steer Left",
      field: "steerLeft",
      ocid: "settings.steer_left_input",
      hint: "A / ←",
    },
    {
      label: "Steer Right",
      field: "steerRight",
      ocid: "settings.steer_right_input",
      hint: "D / →",
    },
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background:
          "linear-gradient(180deg, #0D0622 0%, #1A0A3E 40%, #0D1A3A 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        overflowY: "auto",
        padding: "2rem 1rem",
      }}
    >
      {/* Header */}
      <div style={{ width: "100%", maxWidth: "600px" }}>
        <button
          type="button"
          className="btn-ocean"
          style={{
            fontSize: "0.9rem",
            padding: "0.5rem 1.25rem",
            marginBottom: "1.5rem",
          }}
          onClick={onBack}
          data-ocid="settings.back_button"
        >
          ← Back to Menu
        </button>

        <h1
          style={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontWeight: 800,
            fontSize: "2.5rem",
            letterSpacing: "-0.02em",
            margin: "0 0 2rem 0",
            background: "linear-gradient(135deg, #FFD166, #FF8FAB)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          ⚙️ Settings
        </h1>

        {/* Keybinds Section */}
        <section style={{ marginBottom: "2rem" }}>
          <h2
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 700,
              fontSize: "1.1rem",
              color: "oklch(0.72 0.2 42)",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              marginBottom: "1rem",
              paddingBottom: "0.5rem",
              borderBottom: "1px solid oklch(0.3 0.08 285)",
            }}
          >
            🎮 Keybinds
          </h2>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.625rem",
            }}
          >
            {keybindRows.map((row) => (
              <div
                key={row.field}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0.75rem 1rem",
                  background: "oklch(0.15 0.04 285 / 80%)",
                  borderRadius: "0.75rem",
                  border: "1px solid oklch(0.3 0.06 285)",
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "'Outfit', sans-serif",
                      fontWeight: 600,
                      color: "oklch(0.9 0.06 85)",
                      fontSize: "0.95rem",
                    }}
                  >
                    {row.label}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Outfit', sans-serif",
                      color: "oklch(0.5 0.04 285)",
                      fontSize: "0.75rem",
                    }}
                  >
                    Default: {row.hint}
                  </div>
                </div>

                <button
                  type="button"
                  className={`keybind-btn${listeningFor === row.field ? " listening" : ""}`}
                  onClick={() => startListening(row.field)}
                  data-ocid={row.ocid}
                >
                  {listeningFor === row.field
                    ? "Press key..."
                    : formatKeyLabel(settings.keybinds[row.field])}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Audio Section */}
        <section style={{ marginBottom: "2rem" }}>
          <h2
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 700,
              fontSize: "1.1rem",
              color: "oklch(0.72 0.2 42)",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              marginBottom: "1rem",
              paddingBottom: "0.5rem",
              borderBottom: "1px solid oklch(0.3 0.08 285)",
            }}
          >
            🔊 Audio
          </h2>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.625rem",
            }}
          >
            {(
              [
                {
                  label: "Master Volume",
                  field: "master",
                  ocid: "settings.master_volume_input",
                },
                {
                  label: "Music Volume",
                  field: "music",
                  ocid: "settings.music_volume_input",
                },
                {
                  label: "SFX Volume",
                  field: "sfx",
                  ocid: "settings.sfx_volume_input",
                },
              ] as const
            ).map((item) => (
              <div
                key={item.field}
                style={{
                  padding: "0.75rem 1rem",
                  background: "oklch(0.15 0.04 285 / 80%)",
                  borderRadius: "0.75rem",
                  border: "1px solid oklch(0.3 0.06 285)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "0.5rem",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Outfit', sans-serif",
                      fontWeight: 600,
                      color: "oklch(0.9 0.06 85)",
                      fontSize: "0.95rem",
                    }}
                  >
                    {item.label}
                  </span>
                  <span
                    style={{
                      fontFamily: "'Outfit', monospace",
                      color: "oklch(0.72 0.2 42)",
                      fontSize: "0.9rem",
                      fontWeight: 700,
                    }}
                  >
                    {settings.audio[item.field]}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.audio[item.field]}
                  onChange={(e) =>
                    updateAudio(item.field, Number(e.target.value))
                  }
                  data-ocid={item.ocid}
                  style={{
                    width: "100%",
                    accentColor: "oklch(0.72 0.2 42)",
                    cursor: "pointer",
                    height: "6px",
                  }}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Graphics Section */}
        <section style={{ marginBottom: "3rem" }}>
          <h2
            style={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 700,
              fontSize: "1.1rem",
              color: "oklch(0.72 0.2 42)",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              marginBottom: "1rem",
              paddingBottom: "0.5rem",
              borderBottom: "1px solid oklch(0.3 0.08 285)",
            }}
          >
            🖥️ Graphics
          </h2>

          <div
            style={{
              padding: "0.75rem 1rem",
              background: "oklch(0.15 0.04 285 / 80%)",
              borderRadius: "0.75rem",
              border: "1px solid oklch(0.3 0.06 285)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 600,
                  color: "oklch(0.9 0.06 85)",
                  fontSize: "0.95rem",
                }}
              >
                Quality
              </span>

              <select
                value={settings.graphics.quality}
                onChange={(e) =>
                  updateGraphics(
                    e.target.value as GameSettings["graphics"]["quality"],
                  )
                }
                data-ocid="settings.graphics_quality_select"
                style={{
                  background: "oklch(0.22 0.06 285)",
                  border: "1px solid oklch(0.4 0.08 285)",
                  color: "oklch(0.85 0.12 75)",
                  padding: "0.4rem 0.75rem",
                  borderRadius: "0.5rem",
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
