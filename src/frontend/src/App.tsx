import { useState } from "react";
import { Game } from "./components/Game";
import { MainMenu } from "./components/MainMenu";
import { SettingsScreen } from "./components/SettingsScreen";

export type Screen = "menu" | "game" | "settings";

export default function App() {
  const [screen, setScreen] = useState<Screen>("menu");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {screen === "menu" && <MainMenu onNavigate={setScreen} />}
      {screen === "game" && <Game onNavigate={setScreen} />}
      {screen === "settings" && (
        <SettingsScreen onBack={() => setScreen("menu")} />
      )}
    </div>
  );
}
