import { useState } from "react";

export default function SetupScreen({ onStart }) {
  const [players, setPlayers] = useState(1);
  const [raceMode, setRaceMode] = useState("cup");
  const [includeDlc, setIncludeDlc] = useState(false);
  const [playerNames, setPlayerNames] = useState([
  "Player 1",
  "Player 2",
  "Player 3",
  "Player 4",
]);

  function handleStart() {
  onStart({
    players,
    playerNames: playerNames.slice(0, players).map(
      (name, index) => name.trim() || `Player ${index + 1}`
    ),
    raceMode,
    includeDlc,
  });
}


  return (
    <div className="setup-screen">

      <div className="setup-header">
        <div className="sonic-badge">🏎️</div>

        <h1>Sonic Racing</h1>
        <h2>CrossWorlds Randomiser</h2>

        <p>
          Ready to race? Let fate choose your next challenge!
        </p>
      </div>

      <div className="setup-card">

        <div className="setup-section">
          <h3>👥 Number of Players</h3>

          <div className="option-grid">
            {[1, 2, 3, 4].map((number) => (
              <button
                key={number}
                type="button"
                className={
                  players === number
                    ? "option-button selected"
                    : "option-button"
                }
                onClick={() => setPlayers(number)}
              >
                {number}
              </button>
            ))}
          </div>
        </div>

        <div className="setup-section">
  <h3>✏️ Player Names</h3>

  <div className="player-name-list">
    {Array.from({ length: players }, (_, index) => (
      <div className="player-name-field" key={index}>
        <label htmlFor={`player-${index}`}>
          Player {index + 1}
        </label>

        <input
          id={`player-${index}`}
          type="text"
          maxLength={25}
          value={playerNames[index]}
          onChange={(event) => {
            const updated = [...playerNames];
            updated[index] = event.target.value;
            setPlayerNames(updated);
          }}
          placeholder={`Player ${index + 1}`}
        />
      </div>
    ))}
  </div>
</div>

        <div className="setup-section">
          <h3>🏆 Race Selection</h3>

          <div className="option-grid two-columns">

            <button
              type="button"
              className={
                raceMode === "cup"
                  ? "option-button selected"
                  : "option-button"
              }
              onClick={() => setRaceMode("cup")}
            >
              🏆 Grand Prix
            </button>

            <button
              type="button"
              className={
                raceMode === "track"
                  ? "option-button selected"
                  : "option-button"
              }
              onClick={() => setRaceMode("track")}
            >
              🏁 Single Track
            </button>

          </div>
        </div>

        <div className="setup-section">
          <h3>🎮 Additional Content</h3>

          <label className="toggle-row">

            <div>
              <strong>Include DLC Content</strong>

              <p>
                Include additional racers, vehicles and tracks.
              </p>
            </div>

            <input
              type="checkbox"
              checked={includeDlc}
              onChange={(event) =>
                setIncludeDlc(event.target.checked)
              }
            />

            <span className="toggle-switch" aria-hidden="true" />

          </label>
        </div>

        <button
          type="button"
          className="start-button"
          onClick={handleStart}
        >
          🎲 START RANDOMISER
        </button>

      </div>

      <p className="setup-footer">
        Sonic Racing: CrossWorlds Randomiser
      </p>

    </div>
  );
}