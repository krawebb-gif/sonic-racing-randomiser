import { characters } from "../data/characters";
import { vehicles } from "../data/vehicles";
import { cups } from "../data/cups";
import { tracks } from "../data/tracks";
import { isAvailable } from "../data/availability";

const HISTORY_LIMIT = 5;

const history = {
  characters: [],
  vehicles: [],
  cups: [],
  tracks: [],
};

export function resetHistory() {
  history.characters.length = 0;
  history.vehicles.length = 0;
  history.cups.length = 0;
  history.tracks.length = 0;
}

function randomIndex(length) {
  if (length <= 0) {
    throw new Error("Cannot select from an empty list.");
  }

  const max = 0x100000000;
  const limit = max - (max % length);
  const values = new Uint32Array(1);

  let number;

  do {
    crypto.getRandomValues(values);
    number = values[0];
  } while (number >= limit);

  return number % length;
}

function randomItem(items) {
  if (!items.length) {
    throw new Error("No eligible items are available.");
  }

  return items[randomIndex(items.length)];
}

function remember(category, id) {
  history[category].push(id);

  if (history[category].length > HISTORY_LIMIT) {
    history[category].shift();
  }
}

function chooseWithoutRepeats(items, category) {
  const recent = history[category];

  let available = items.filter(
    (item) => !recent.includes(item.id)
  );

  if (available.length === 0) {
    available = items;
  }

  const selected = randomItem(available);

  remember(category, selected.id);

  return selected;
}

function availableItems(items, includeDlc) {
  return items.filter((item) =>
    isAvailable(item, includeDlc)
  );
}

function chooseCharacter(includeDlc) {
  const eligible = availableItems(characters, includeDlc);

  return chooseWithoutRepeats(eligible, "characters");
}

function chooseVehicle(includeDlc) {
  const eligible = availableItems(vehicles, includeDlc);

  const types = [
    "Speed",
    "Acceleration",
    "Handling",
    "Power",
    "Boost",
  ];

  const validTypes = types.filter((type) => {
    const typeParts = eligible.filter(
      (part) => part.type === type
    );

    const hasFront = typeParts.some(
      (part) => part.part === "front"
    );

    const hasBack = typeParts.some(
      (part) => part.part === "back"
    );

    const hasWheels =
      type === "Boost" ||
      typeParts.some((part) => part.part === "wheels");

    return hasFront && hasBack && hasWheels;
  });

  const type = randomItem(validTypes);

  function choosePart(partName) {
    const options = eligible.filter(
      (part) =>
        part.type === type &&
        part.part === partName
    );

    return chooseWithoutRepeats(options, "vehicles");
  }

  return {
    type,
    front: choosePart("front"),
    back: choosePart("back"),
    wheels:
      type === "Boost"
        ? null
        : choosePart("wheels"),
  };
}

function chooseRace(raceMode, includeDlc) {
  if (raceMode === "cup") {
    const eligibleCups = availableItems(
      cups,
      includeDlc
    ).filter((cup) =>
      tracks.some(
        (track) =>
          track.cupId === cup.id &&
          isAvailable(track, includeDlc)
      )
    );

    const cup = chooseWithoutRepeats(
      eligibleCups,
      "cups"
    );

    const cupTracks = tracks.filter(
      (track) =>
        track.cupId === cup.id &&
        isAvailable(track, includeDlc)
    );

    return {
      mode: "cup",
      cup,
      tracks: cupTracks,
    };
  }

  const eligibleTracks = availableItems(
    tracks,
    includeDlc
  );

  const track = chooseWithoutRepeats(
    eligibleTracks,
    "tracks"
  );

  return {
    mode: "track",
    track,
  };
}

export function generateRace(settings) {
  const race = chooseRace(
    settings.raceMode,
    settings.includeDlc
  );

  const players = Array.from(
    { length: settings.players },
    (_, index) => ({
      name:
        settings.playerNames?.[index] ||
        `Player ${index + 1}`,

      character: chooseCharacter(settings.includeDlc),

      vehicle: chooseVehicle(settings.includeDlc),
    })
  );

  return {
    race,
    players,
  };
}

export function rerollTrack(currentTrackId, includeDlc) {
  const eligible = availableItems(
    tracks,
    includeDlc
  ).filter(
    (track) => track.id !== currentTrackId
  );

  if (!eligible.length) {
    return tracks.find(
      (track) => track.id === currentTrackId
    );
  }

  return chooseWithoutRepeats(
    eligible,
    "tracks"
  );
}