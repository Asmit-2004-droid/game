
const LEVEL_NAMES = [
  "THE ARRIVAL",
  "FLUX CHAMBER",
  "PHOTON RUN",
  "GRAVITY WELL",
  "LASER GARDEN",
  "THE LONG FALL",
  "PHASE CORRIDOR",
  "NEON DEPTHS",
  "THE REACTOR",
  "SHATTERED PATH",
  "VERTICAL STORM",
  "QUANTUM BRIDGE",
  "VOID RUNNER",
  "PULSE CHAMBER",
  "CRYSTAL MAZE",
  "THE DESCENT",
  "PHASE BREAKER",
  "ENERGY GRID",
  "DARK MATTER",
  "FRACTURE",
  "INVERSION",
  "THE GAUNTLET",
  "NEON CHAOS",
  "LASER STORM",
  "GRAVITY TRAP",
  "THE ABYSS",
  "PHOTON MAZE",
  "QUANTUM FALL",
  "SHADOW CIRCUIT",
  "CORE BREACH",
  "ZERO GRAVITY",
  "THE EXECUTION",
  "COLLISION COURSE",
  "VOID MATRIX",
  "INFINITE FLUX",
  "DEATH CIRCUIT",
  "THE FINAL DESCENT",
  "PHASE COLLAPSE",
  "REACTOR OVERLOAD",
  "BROKEN DIMENSION",
  "CHAOS ENGINE",
  "NEON NIGHTMARE",
  "GRAVITY CHAINS",
  "THE LAST BRIDGE",
  "QUANTUM NIGHT",
  "CORE MELTDOWN",
  "VOID DOMINION",
  "FINAL PROTOCOL",
  "TERMINAL VELOCITY",
  "THE LAST SECTOR"
];

const PATTERNS = [
  "staircase",
  "floating",
  "gauntlet",
  "laser",
  "mixed"
];

const makeLevel = (index) => {
  const n = index + 1;

  const difficulty = index / 49;

  const width = 1700 + index * 65;

  const platforms = [
    [0, 500, 360, 40]
  ];

  const crystals = [];
  const spikes = [];
  const lasers = [];

  const pattern = PATTERNS[index % PATTERNS.length];

  let x = 360;
  let segment = 0;

  while (x < width - 250) {
    const seed = index * 31 + segment * 17;

    const gap = Math.min(
      105,
      48 + Math.floor(difficulty * 28) + (seed % 30)
    );

    let length = Math.max(
      145,
      290 - Math.floor(difficulty * 75) + (seed % 75)
    );

    x += gap;

    if (x + length > width - 100) {
      length = width - 100 - x;
    }

    if (length < 100) break;

    // Vary ground height.
    let groundY = 500;

    if (pattern === "staircase") {
      groundY = [500, 465, 480, 440][segment % 4];
    }

    if (pattern === "floating") {
      groundY = [500, 480, 500, 460][segment % 4];
    }

    if (pattern === "gauntlet") {
      groundY = [500, 500, 470, 500][segment % 4];
    }

    if (pattern === "laser") {
      groundY = [500, 480, 500, 465][segment % 4];
    }

    if (pattern === "mixed") {
      groundY = 450 + (seed % 51);
    }

    platforms.push([
      x,
      groundY,
      length,
      540 - groundY
    ]);

    // Different elevated platform structures.
    const ledgeY = [
      365,
      315,
      405,
      340,
      285
    ][(seed + index) % 5];

    const ledgeX = x + Math.min(55, length * 0.25);

    const ledgeWidth = Math.max(
      75,
      130 - Math.floor(difficulty * 35)
    );

    if (
      pattern === "staircase" ||
      pattern === "mixed" ||
      segment % 2 === 0
    ) {
      platforms.push([
        ledgeX,
        ledgeY,
        ledgeWidth,
        16
      ]);
    }

    // Floating islands.
    if (pattern === "floating" || pattern === "mixed") {
      if (segment % 2 === 1) {
        platforms.push([
          x + length * 0.55,
          250 + (seed % 100),
          95,
          16
        ]);
      }
    }

    // Crystals placed at different heights.
    crystals.push([
      ledgeX + ledgeWidth / 2,
      ledgeY - 35
    ]);

    if (segment % 2 === 1) {
      crystals.push([
        x + length * 0.55,
        groundY - 45
      ]);
    }

    // Spikes become more frequent and wider.
    const spikeChance = Math.min(
      0.85,
      0.18 + difficulty * 0.65
    );

    if (
      ((seed % 100) / 100) < spikeChance &&
      length > 150
    ) {
      const spikeWidth = Math.min(
        75,
        32 + Math.floor(difficulty * 40)
      );

      spikes.push([
        x + length * 0.58,
        groundY - 20,
        spikeWidth,
        20
      ]);
    }

    // Laser configurations vary by level.
    if (
      index >= 5 &&
      (pattern === "laser" || seed % 4 === 0)
    ) {
      lasers.push([
        x + length * 0.78,
        410,
        4 + Math.floor(difficulty * 5),
        90 + Math.floor(difficulty * 45)
      ]);
    }

    // Extra elevated challenges.
    if (index >= 12 && segment % 3 === 0) {
      spikes.push([
        x + length * 0.25,
        ledgeY - 20,
        30 + Math.floor(difficulty * 25),
        20
      ]);
    }

    // Second laser for advanced levels.
    if (index >= 25 && segment % 4 === 1) {
      lasers.push([
        x + length * 0.42,
        350,
        5,
        125
      ]);
    }

    x += length;
    segment++;
  }

  // Final landing platform.
  platforms.push([
    width - 240,
    500,
    240,
    40
  ]);

  // Final crystal.
  crystals.push([
    width - 175,
    445
  ]);

  // Bonus crystals in advanced levels.
  const bonusCount = Math.min(
    5,
    Math.floor(index / 8)
  );

  for (let i = 0; i < bonusCount; i++) {
    const px = 430 + (
      (index * 97 + i * 181) %
      Math.max(300, width - 650)
    );

    crystals.push([
      px,
      290 + ((index + i) % 4) * 35
    ]);
  }

  return {
    name: LEVEL_NAMES[index],
    width,

    spawn: {
      x: 90,
      y: 430
    },

    exit: {
      x: width - 90,
      y: 430
    },

    difficulty: Math.round(difficulty * 100),

    pattern,

    platforms,
    crystals,
    spikes,
    lasers
  };
};

export const LEVELS = Array.from(
  { length: 50 },
  (_, index) => makeLevel(index)
);
