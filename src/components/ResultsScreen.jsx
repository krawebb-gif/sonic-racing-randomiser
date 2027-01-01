import GameImage from "./GameImage";

export default function ResultsScreen({
  results,
  onRandomiseAgain,
  onBack,
  onRerollTrack,
}) {
  const { race, players } = results;

  return (
    <div className="results-screen">

      <div className="results-header">
        <h1>🏁 RACE RESULTS</h1>
        <p>Your next Sonic Racing challenge is ready!</p>
      </div>

      <div className="results-card race-results-card">

        {race.mode === "cup" ? (
          <>
            <h2>🏆 {race.cup.name}</h2>

            <div className="track-results-grid">
              {race.tracks.map((track, index) => (
                <div
                  className="track-result"
                  key={track.id}
                >
                  <GameImage
                    src={track.image}
                    alt={track.name}
                    fallback="🏁"
                    className="track-image"
                  />

                  <div className="track-result-info">
                    <span className="track-number">
                      TRACK {index + 1}
                    </span>

                    <strong>{track.name}</strong>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2>🏁 Single Track</h2>

            <div className="single-track-result">
              <GameImage
                src={race.track.image}
                alt={race.track.name}
                fallback="🏁"
                className="track-image"
              />

              <h3>{race.track.name}</h3>
            </div>

            <button
              type="button"
              className="reroll-button"
              onClick={onRerollTrack}
            >
              🔄 Randomise Another Track
            </button>
          </>
        )}

      </div>

      <div className="player-results">

        {players.map((player, index) => (
          <div
            className="results-card player-result-card"
            key={index}
          >
            <div className="player-result-header">
              <span className="player-number">
                PLAYER {index + 1}
              </span>

              <h2>{player.name}</h2>
            </div>

            <div className="character-result">
              <GameImage
                src={player.character.image}
                alt={player.character.name}
                fallback="👤"
                className="character-image"
              />

              <div className="character-result-info">
                <span>CHARACTER</span>
                <h3>{player.character.name}</h3>
              </div>
            </div>

            <div className="vehicle-type-banner">
              🏎️ {player.vehicle.type.toUpperCase()} VEHICLE
            </div>

            <div className="vehicle-parts-grid">

              <div className="vehicle-part">
                <GameImage
                  src={player.vehicle.front.image}
                  alt={player.vehicle.front.name}
                  fallback="🏎️"
                  className="vehicle-image"
                />

                <span>FRONT</span>
                <strong>{player.vehicle.front.name}</strong>
              </div>

              <div className="vehicle-part">
                <GameImage
                  src={player.vehicle.back.image}
                  alt={player.vehicle.back.name}
                  fallback="🏎️"
                  className="vehicle-image"
                />

                <span>BACK</span>
                <strong>{player.vehicle.back.name}</strong>
              </div>

              {player.vehicle.wheels && (
                <div className="vehicle-part">
                  <GameImage
                    src={player.vehicle.wheels.image}
                    alt={player.vehicle.wheels.name}
                    fallback="🛞"
                    className="vehicle-image"
                  />

                  <span>WHEELS</span>
                  <strong>{player.vehicle.wheels.name}</strong>
                </div>
              )}

            </div>
          </div>
        ))}

      </div>

      <div className="results-actions">

        <button
          type="button"
          className="start-button"
          onClick={onRandomiseAgain}
        >
          🎲 Randomise Again
        </button>

        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back to Setup
        </button>

     

        

      </div>

    </div>
  );
}