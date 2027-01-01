import { useCallback, useState } from "react";

import SetupScreen from "./components/SetupScreen";
import Randomiser from "./components/Randomiser";
import ResultsScreen from "./components/ResultsScreen";

import {
  generateRace,
  rerollTrack,
  resetHistory,
} from "./utils/randomiser";

export default function App() {
  const [screen, setScreen] = useState("setup");
  const [settings, setSettings] = useState(null);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  function handleStart(selectedSettings) {
    try {
      const generated = generateRace(selectedSettings);

      setSettings(selectedSettings);
      setResults(generated);
      setError("");
      setScreen("animation");
    } catch (err) {
      setError(err.message);
    }
  }

  function handleResetHistory() {
  resetHistory();
  window.alert(
    "Randomiser history has been reset. All eligible selections are available again."
  );
}

  function handleRandomiseAgain() {
    try {
      const generated = generateRace(settings);

      setResults(generated);
      setError("");
      setScreen("animation");
    } catch (err) {
      setError(err.message);
    }
  }

  const handleAnimationComplete = useCallback(() => {
    setScreen("results");
  }, []);

  function handleRerollTrack() {
    if (!results || results.race.mode !== "track") {
      return;
    }

    const newTrack = rerollTrack(
      results.race.track.id,
      settings.includeDlc
    );

    setResults((previous) => ({
      ...previous,
      race: {
        ...previous.race,
        track: newTrack,
      },
    }));
  }

  return (
    <div className="app">

      {screen === "setup" && (
        <>
          <SetupScreen onStart={handleStart} />

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}
        </>
      )}

      {screen === "animation" &&
        results &&
        settings && (
          <Randomiser
            results={results}
            settings={settings}
            onComplete={handleAnimationComplete}
          />
        )}

      {screen === "results" && results && (
        <>
          <ResultsScreen
  results={results}
  onRandomiseAgain={handleRandomiseAgain}
  onBack={() => setScreen("setup")}
  onRerollTrack={handleRerollTrack}
  
/>

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}
        </>
      )}

      <footer className="sonic-footer">
  <button
    type="button"
    className="footer-reset-link"
    onClick={handleResetHistory}
  >
    🔄 Reset Randomiser History
  </button>
</footer>


    </div>
  );
}