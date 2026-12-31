import { useEffect, useMemo, useState } from "react";

import { characters } from "../data/characters";
import { vehicles } from "../data/vehicles";
import { cups } from "../data/cups";
import { tracks } from "../data/tracks";
import { isAvailable } from "../data/availability";

const SPIN_INTERVAL = 75;
const RACE_LOCK_TIME = 1600;
const PLAYER_LOCK_INTERVAL = 1300;
const FINISH_PAUSE = 900;

function randomPreview(items) {
  if (!items.length) return "Selecting...";

  const index = Math.floor(Math.random() * items.length);
  return items[index].name;
}

export default function Randomiser({
  results,
  settings,
  onComplete,
}) {
  const [display, setDisplay] = useState({});
  const [lockedKeys, setLockedKeys] = useState([]);
  const [finished, setFinished] = useState(false);

  const reels = useMemo(() => {
    const allReels = [];

    const available = (items) =>
      items.filter((item) =>
        isAvailable(item, settings.includeDlc)
      );

    const race = results.race;

    if (race.mode === "cup") {
      allReels.push({
        key: "race",
        label: "Grand Prix",
        options: available(cups),
        final: race.cup.name,
        playerIndex: -1,
      });
    } else {
      allReels.push({
        key: "race",
        label: "Track",
        options: available(tracks),
        final: race.track.name,
        playerIndex: -1,
      });
    }

    results.players.forEach((player, index) => {
      const prefix = `player-${index}`;

      const vehicleOptions = available(vehicles).filter(
        (part) => part.type === player.vehicle.type
      );

      allReels.push({
        key: `${prefix}-character`,
        label: "Character",
        options: available(characters),
        final: player.character.name,
        playerIndex: index,
      });

      allReels.push({
        key: `${prefix}-type`,
        label: "Vehicle Type",
        options: [
          { name: "Speed" },
          { name: "Acceleration" },
          { name: "Handling" },
          { name: "Power" },
          { name: "Boost" },
        ],
        final: player.vehicle.type,
        playerIndex: index,
      });

      allReels.push({
        key: `${prefix}-front`,
        label: "Front",
        options: vehicleOptions.filter(
          (part) => part.part === "front"
        ),
        final: player.vehicle.front.name,
        playerIndex: index,
      });

      allReels.push({
        key: `${prefix}-back`,
        label: "Back",
        options: vehicleOptions.filter(
          (part) => part.part === "back"
        ),
        final: player.vehicle.back.name,
        playerIndex: index,
      });

      if (player.vehicle.wheels) {
        allReels.push({
          key: `${prefix}-wheels`,
          label: "Wheels",
          options: vehicleOptions.filter(
            (part) => part.part === "wheels"
          ),
          final: player.vehicle.wheels.name,
          playerIndex: index,
        });
      }
    });

    return allReels;
  }, [results, settings.includeDlc]);

  useEffect(() => {
    let completed = false;

    const timers = [];
    // Keep track of which reels are locked.
    const lockedKeysRef = {
      current: new Set(),
    };

    // Start every reel spinning immediately.
    const spinTimer = setInterval(() => {
      setDisplay((previous) => {
        const updated = { ...previous };

        reels.forEach((reel) => {
          if (!completed && !lockedKeysRef.current.has(reel.key)) {
            updated[reel.key] = randomPreview(reel.options);
          }
        });

        return updated;
      });
    }, SPIN_INTERVAL);

    timers.push(() => clearInterval(spinTimer));

    

    function lockReels(playerIndex) {
      const matching = reels.filter(
        (reel) => reel.playerIndex === playerIndex
      );

      matching.forEach((reel) => {
        lockedKeysRef.current.add(reel.key);
      });

      setDisplay((previous) => {
        const updated = { ...previous };

        matching.forEach((reel) => {
          updated[reel.key] = reel.final;
        });

        return updated;
      });

      setLockedKeys(
        Array.from(lockedKeysRef.current)
      );
    }

    // Lock the race first.
    const raceTimer = setTimeout(() => {
      lockReels(-1);
    }, RACE_LOCK_TIME);

    timers.push(() => clearTimeout(raceTimer));

    // Then lock each player's selections together.
    results.players.forEach((player, index) => {
      const lockTime =
        RACE_LOCK_TIME +
        PLAYER_LOCK_INTERVAL * (index + 1);

      const timer = setTimeout(() => {
        lockReels(index);
      }, lockTime);

      timers.push(() => clearTimeout(timer));
    });

    const totalDuration =
      RACE_LOCK_TIME +
      PLAYER_LOCK_INTERVAL * results.players.length +
      FINISH_PAUSE;

    const finishTimer = setTimeout(() => {
      completed = true;
      setFinished(true);
      onComplete();
    }, totalDuration);

    timers.push(() => clearTimeout(finishTimer));

    return () => {
      completed = true;
      timers.forEach((clearTimer) => clearTimer());
    };
  }, [reels, results.players.length, onComplete]);

  function renderReel(reel) {
    const isLocked = lockedKeys.includes(reel.key);

    return (
      <div
        key={reel.key}
        className={
          isLocked
            ? "sonic-reel locked"
            : "sonic-reel spinning"
        }
      >
        <div className="reel-label">
          {reel.label}
        </div>

        <div className="reel-value">
          {display[reel.key] || "•••"}
        </div>

        {isLocked && (
          <span className="reel-check">✓</span>
        )}
      </div>
    );
  }

  return (
    <div className="animation-screen">

      <div className="animation-header">
        <h1>🏎️ SONIC RACING</h1>
        <h2>CrossWorlds Randomiser</h2>

        <p>
          {finished
            ? "Race selections complete!"
            : "🎰 Randomising your next race..."}
        </p>
      </div>

      <div className="animation-card">
        <h3>
          {results.race.mode === "cup"
            ? "🏆 Grand Prix Selection"
            : "🏁 Track Selection"}
        </h3>

        {renderReel(reels[0])}
      </div>

      {results.players.map((player, index) => {
        const playerReels = reels.filter(
          (reel) => reel.playerIndex === index
        );

        return (
          <div
            className="animation-card"
            key={index}
          >
            <h3>👤 {player.name}</h3>

            <div className="reel-grid">
              {playerReels.map(renderReel)}
            </div>
          </div>
        );
      })}

      <div className="animation-footer">
        <div className="loading-dots">
          <span />
          <span />
          <span />
        </div>

        <p>Preparing your race...</p>
      </div>

    </div>
  );
}