
import Phaser from "phaser";
import { LEVELS } from "../levels/levelData.js";
import { Player } from "../entities/Player.js";
import { createCrystal } from "../entities/Crystal.js";
import { createSpike, createLaser } from "../entities/Hazards.js";
import { AudioManager } from "../systems/AudioManager.js";
import { SaveManager } from "../systems/SaveManager.js";

export class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
  }

  init(data = {}) {
    const requestedLevel = Number.isInteger(data.level)
      ? data.level
      : 0;

    this.levelIndex = Phaser.Math.Clamp(
      requestedLevel,
      0,
      LEVELS.length - 1
    );
    this.previousCrystals = this.registry.get("runCrystals") || 0;
    this.crystalCount = 0;
    this.dead = false;
    this.completed = false;
    this.paused = false;

    this.touchLeft = false;
    this.touchRight = false;
    this.touchJump = false;

    this.spikeZones = [];
    this.lasers = [];
    this.crystals = [];
    this.audio = new AudioManager();
  }

  create() {
    this.level = LEVELS[this.levelIndex];

    if (!this.level) {
      console.error("Level not found:", this.levelIndex);
      this.scene.start("MenuScene");
      return;
    }

    this.physics.world.isPaused = false;

    this.physics.world.setBounds(
      0,
      0,
      this.level.width,
      540
    );

    this.cameras.main.setBounds(
      0,
      0,
      this.level.width,
      540
    );

    this.drawBackground();

    // Platforms
    this.platforms = this.physics.add.staticGroup();

    this.level.platforms.forEach(([x, y, w, h]) => {
      const platform = this.add.rectangle(
        x + w / 2,
        y + h / 2,
        w,
        h,
        0x202d52
      ).setStrokeStyle(2, 0x5269a5, 0.9);

      this.physics.add.existing(platform, true);
      this.platforms.add(platform);

      this.add.rectangle(
        x + w / 2,
        y + 3,
        w,
        3,
        0x55dfff,
        0.55
      );
    });

    // Spikes
    this.level.spikes.forEach(([x, y, w, h]) => {
      const hazard = createSpike(this, x, y, w, h);

      this.spikeZones.push(hazard.zone);
    });

    // Player
    this.player = new Player(
      this,
      this.level.spawn.x,
      this.level.spawn.y
    );

    this.physics.add.collider(
      this.player.sprite,
      this.platforms
    );

    // Spike collisions
    this.spikeZones.forEach(zone => {
      this.physics.add.overlap(
        this.player.sprite,
        zone,
        () => this.die()
      );
    });

    // Lasers
    this.lasers = this.level.lasers.map(
      ([x, y, w, h]) => createLaser(this, x, y, w, h)
    );

    this.lasers.forEach(laser => {
      this.physics.add.overlap(
        this.player.sprite,
        laser.zone,
        () => this.die()
      );
    });

    // Crystals
    this.level.crystals.forEach(([x, y]) => {
      const crystal = createCrystal(this, x, y);

      const zone = this.add.zone(x, y, 28, 28);
      this.physics.add.existing(zone, true);

      this.physics.add.overlap(
        this.player.sprite,
        zone,
        () => {
          if (this.dead || this.completed || !crystal.active) {
            return;
          }

          crystal.active = false;
          crystal.destroy();
          zone.destroy();

          this.crystalCount++;

          this.audio.collect();

          this.events.emit(
  "score",
  this.previousCrystals + this.crystalCount
);
        }
      );

      this.crystals.push(crystal);
    });

    // Exit
    this.exit = this.add.ellipse(
      this.level.exit.x,
      this.level.exit.y,
      62,
      92,
      0x8a58ff,
      0.18
    ).setStrokeStyle(4, 0x9d7aff, 1);

    this.add.ellipse(
      this.level.exit.x,
      this.level.exit.y,
      42,
      72,
      0x20dfff,
      0.12
    ).setStrokeStyle(2, 0x48eaff, 0.9);

    this.tweens.add({
      targets: this.exit,
      scaleX: 1.12,
      scaleY: 0.92,
      duration: 900,
      yoyo: true,
      repeat: -1
    });

    this.exitZone = this.add.zone(
      this.level.exit.x,
      this.level.exit.y,
      56,
      86
    );

    this.physics.add.existing(this.exitZone, true);

    this.physics.add.overlap(
      this.player.sprite,
      this.exitZone,
      () => this.completeLevel()
    );

    // Camera
    this.cameras.main.startFollow(
      this.player.sprite,
      true,
      0.08,
      0.08
    );

    this.cameras.main.setDeadzone(240, 130);

    // Keyboard
    this.keys = this.input.keyboard.addKeys(
      "A,D,W,UP,SPACE,LEFT,RIGHT,ESC"
    );

    this.input.on(
      "pointerdown",
      () => this.audio.init(),
      { once: true }
    );

    // UI
    this.scene.stop("UIScene");

    this.scene.launch("UIScene", {
      level: this.levelIndex + 1,
      total: LEVELS.length
    });

    this.events.emit("score",  this.collectedCrystals = this.previousCrystals + this.crystalCount);
    this.events.emit("pause-state", false);

    console.log(
      `Started level ${this.levelIndex + 1}/${LEVELS.length}`
    );
  }

  drawBackground() {
    const bg = this.add.graphics();

    bg.fillGradientStyle(
      0x101b3c,
      0x101b3c,
      0x080b18,
      0x080b18,
      1
    );

    bg.fillRect(0, 0, this.level.width, 540);

    bg.lineStyle(1, 0x34436d, 0.23);

    for (let x = 0; x < this.level.width; x += 60) {
      bg.lineBetween(x, 0, x, 540);
    }

    for (let y = 0; y < 540; y += 60) {
      bg.lineBetween(0, y, this.level.width, y);
    }

    for (let i = 0; i < 28; i++) {
      const x = Phaser.Math.Between(0, this.level.width);
      const y = Phaser.Math.Between(0, 540);

      this.add.circle(
        x,
        y,
        Phaser.Math.FloatBetween(1, 2.5),
        0x8caaff,
        0.35
      );
    }
  }

  update(time, delta) {
    if (!this.player || this.dead || this.completed) {
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
      this.togglePause();
    }

    if (this.paused) {
      return;
    }

    const keys = this.keys;

    const left = {
      isDown: keys.A.isDown || keys.LEFT.isDown,
      pointerDown: this.touchLeft
    };

    const right = {
      isDown: keys.D.isDown || keys.RIGHT.isDown,
      pointerDown: this.touchRight
    };

    const jump = {
      justDown:
        Phaser.Input.Keyboard.JustDown(keys.W) ||
        Phaser.Input.Keyboard.JustDown(keys.UP),

      pointerJustDown: this.touchJump
    };

    this.touchJump = false;

    this.player.update(delta, {
      left,
      right,
      jump
    });

    if (Phaser.Input.Keyboard.JustDown(keys.SPACE)) {
      this.shiftGravity();
    }

    // Void detection.
    const body = this.player.sprite.body;

    if (!body || !body.enable) {
      return;
    }

    const outsideWorld =
      body.bottom > 560 ||
      body.top < -60 ||
      body.right < -50 ||
      body.left > this.level.width + 50;

    if (outsideWorld) {
      this.die();
    }
  }

  setTouch(name, down) {
    if (this.dead || this.completed) return;

    if (name === "left") {
      this.touchLeft = down;
    }

    if (name === "right") {
      this.touchRight = down;
    }

    if (name === "jump") {
      this.touchJump = down;
    }

    if (name === "shift" && down && !this.paused) {
      this.shiftGravity();
    }
  }

  shiftGravity() {
    if (this.dead || this.completed || this.paused) {
      return;
    }

    if (this.player.shift()) {
      this.audio.shift();
    }
  }

  die() {
    if (this.dead || this.completed) return;

    this.dead = true;
    this.paused = false;

    // Stop player movement immediately.
    if (this.player && this.player.body) {
      this.player.body.setVelocity(0, 0);
      this.player.body.enable = false;
    }

    this.touchLeft = false;
    this.touchRight = false;
    this.touchJump = false;

    this.physics.world.isPaused = true;

    this.audio.die();
    this.cameras.main.shake(180, 0.008);

    console.log(
      `Player eliminated. Restarting level ${this.levelIndex + 1}`
    );

    this.time.delayedCall(450, () => {
      if (!this.scene.isActive("GameScene")) return;

      this.physics.world.isPaused = false;

      this.scene.stop("UIScene");

      this.scene.start("GameScene", {
        level: this.levelIndex
      });
    });
  }

  
completeLevel() {
  if (this.dead || this.completed) return;

  this.completed = true;

  this.touchLeft = false;
  this.touchRight = false;
  this.touchJump = false;

  this.physics.world.isPaused = true;

  const totalCrystals =
    this.previousCrystals + this.crystalCount;

  this.registry.set("runCrystals", totalCrystals);

  SaveManager.saveRun(
    this.crystalCount,
    this.levelIndex,
    totalCrystals
  );

  console.log("Run crystals:", totalCrystals);
  console.log("Wallet crystals:", SaveManager.getCrystals());

  this.scene.stop("UIScene");

  this.scene.start("LevelCompleteScene", {
    level: this.levelIndex,
    crystals: this.crystalCount,
    totalCrystals
  });
}


  
togglePause() {
  if (this.dead || this.completed) return;

  this.paused = !this.paused;

  this.physics.world.isPaused = this.paused;

  this.events.emit("pause-state", this.paused);

  if (this.paused) {
    this.showPauseMenu();
  } else {
    this.hidePauseMenu();
  }
}

showPauseMenu() {
  if (this.pauseOverlay) return;

  const { width, height } = this.scale;

  this.pauseOverlay = this.add.container(0, 0);
  this.pauseOverlay.setDepth(10000);
  this.pauseOverlay.setScrollFactor(0);

  // Dark transparent background
  const backdrop = this.add.rectangle(
    width / 2,
    height / 2,
    width,
    height,
    0x020615,
    0.82
  );

  // Main panel
  const panel = this.add.rectangle(
    width / 2,
    height / 2,
    370,
    310,
    0x111b3a,
    1
  ).setStrokeStyle(2, 0x7357ff);

  this.pauseOverlay.add([backdrop, panel]);

  // Heading
  const heading = this.add.text(
    width / 2,
    height / 2 - 112,
    "GAME PAUSED",
    {
      fontFamily: "Arial",
      fontSize: "30px",
      fontStyle: "bold",
      color: "#ffffff",
      letterSpacing: 3
    }
  ).setOrigin(0.5);

  const subtitle = this.add.text(
    width / 2,
    height / 2 - 75,
    `SECTOR ${this.levelIndex + 1}`,
    {
      fontFamily: "Arial",
      fontSize: "13px",
      color: "#6cecff",
      letterSpacing: 2
    }
  ).setOrigin(0.5);

  this.pauseOverlay.add([heading, subtitle]);

  // Pause menu buttons
  this.createPauseButton(
    width / 2,
    height / 2 - 15,
    "RESUME GAME",
    0x7357ff,
    () => this.togglePause()
  );

  this.createPauseButton(
    width / 2,
    height / 2 + 55,
    "RESTART LEVEL",
    0x263b66,
    () => this.restartLevel()
  );

  this.createPauseButton(
    width / 2,
    height / 2 + 125,
    "HOME MENU",
    0x263b66,
    () => this.returnHome()
  );
}

createPauseButton(x, y, label, color, callback) {
  const button = this.add.rectangle(
    x, y, 230, 48, color
  ).setStrokeStyle(2, 0x8d9bca);

  button.setInteractive({
    useHandCursor: true
  });

  const text = this.add.text(x, y, label, {
    fontFamily: "Arial",
    fontSize: "15px",
    fontStyle: "bold",
    color: "#ffffff"
  }).setOrigin(0.5);

  this.pauseOverlay.add([button, text]);

  button.on("pointerover", () => {
    button.setFillStyle(0x7357ff);
  });

  button.on("pointerout", () => {
    button.setFillStyle(color);
  });

  button.on("pointerdown", () => {
    if (!this.paused || this.dead || this.completed) return;
    callback();
  });
}

hidePauseMenu() {
  if (this.pauseOverlay) {
    this.pauseOverlay.destroy(true);
    this.pauseOverlay = null;
  }
}

restartLevel() {
  if (this.dead || this.completed) return;

  this.paused = false;
  this.physics.world.isPaused = false;

  this.scene.stop("UIScene");

  this.scene.start("GameScene", {
    level: this.levelIndex
  });
}

returnHome() {
  if (this.dead || this.completed) return;

  this.paused = false;
  this.physics.world.isPaused = false;

  this.registry.set("runCrystals", 0);

  this.scene.stop("UIScene");
  this.scene.start("MenuScene");
}
}
