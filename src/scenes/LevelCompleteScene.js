
import Phaser from "phaser";
import { LEVELS } from "../levels/levelData.js";

export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super("LevelCompleteScene");
  }

  init(data = {}) {
    this.level = Number.isInteger(data.level) ? data.level : 0;

    this.level = Phaser.Math.Clamp(
      this.level,
      0,
      LEVELS.length - 1
    );

    this.crystals = Number(data.crystals) || 0;
    this.transitioning = false;

    this.totalCrystals = data.totalCrystals || 0;
  }

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor("#080b18");

    // Background
    const bg = this.add.graphics();

    bg.fillGradientStyle(
      0x111b3a,
      0x111b3a,
      0x080b18,
      0x080b18,
      1
    );

    bg.fillRect(0, 0, width, height);

    // Background particles
    for (let i = 0; i < 45; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);

      const particle = this.add.circle(
        x,
        y,
        Phaser.Math.FloatBetween(1, 2.5),
        0x65dfff,
        0.4
      );

      this.tweens.add({
        targets: particle,
        alpha: 0.1,
        duration: Phaser.Math.Between(700, 1600),
        yoyo: true,
        repeat: -1
      });
    }

    const isFinalLevel = this.level === LEVELS.length - 1;

    // Main heading
    this.add.text(
      width / 2,
      145,
      isFinalLevel ? "ALL SECTORS CLEARED!" : "SECTOR CLEARED",
      {
        fontFamily: "Arial",
        fontSize: isFinalLevel ? "31px" : "36px",
        fontStyle: "bold",
        color: "#f5f7ff",
        letterSpacing: 3,
        align: "center"
      }
    ).setOrigin(0.5);

    // Subtitle
    this.add.text(
      width / 2,
      205,
      isFinalLevel
        ? "YOU HAVE MASTERED THE GRAVITY SYSTEM"
        : "SECTOR SUCCESSFULLY COMPLETED",
      {
        fontFamily: "Arial",
        fontSize: "13px",
        color: "#6cecff",
        letterSpacing: 2,
        align: "center"
      }
    ).setOrigin(0.5);

    // Crystals
    this.add.text(
      width / 2,
      255,
      `CRYSTALS COLLECTED   ◇   ${this.totalCrystals}`,
      {
        fontFamily: "Arial",
        fontSize: "17px",
        color: "#6cecff"
      }
    ).setOrigin(0.5);

    // Main button
    const label = isFinalLevel
      ? "PLAY AGAIN   →"
      : "NEXT SECTOR   →";

    this.createButton(
      width / 2,
      345,
      245,
      60,
      label,
      () => this.goNext()
    );

    // Level information
    this.add.text(
      width / 2,
      435,
      `LEVEL ${this.level + 1} / ${LEVELS.length}`,
      {
        fontFamily: "Arial",
        fontSize: "12px",
        color: "#7786ad",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    this.add.text(
      width / 2,
      475,
      isFinalLevel ? "MISSION COMPLETE" : "PORTAL SHIFT",
      {
        fontFamily: "Arial",
        fontSize: "11px",
        color: "#7786ad",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    // Keyboard controls
    this.input.keyboard?.on(
      "keydown-ENTER",
      this.goNext,
      this
    );

    this.input.keyboard?.on(
      "keydown-SPACE",
      this.goNext,
      this
    );
  }

  createButton(x, y, width, height, label, callback) {
    const button = this.add.rectangle(
      x,
      y,
      width,
      height,
      0x7357ff
    )
      .setStrokeStyle(2, 0xa99aff)
      .setInteractive({ useHandCursor: true });

    this.add.text(x, y, label, {
      fontFamily: "Arial",
      fontSize: "17px",
      fontStyle: "bold",
      color: "#ffffff"
    }).setOrigin(0.5);

    button.on("pointerover", () => {
      if (!this.transitioning) {
        button.setFillStyle(0x8a70ff);
      }
    });

    button.on("pointerout", () => {
      button.setFillStyle(0x7357ff);
    });

    button.on("pointerdown", callback);

    return button;
  }

  goNext() {
    if (this.transitioning) return;

    this.transitioning = true;

    const isFinalLevel = this.level >= LEVELS.length - 1;

    if (isFinalLevel) {
  this.registry.set("runCrystals", 0);

  this.scene.start("GameScene", {
    level: 0
  });

  return;
}

    const nextLevel = this.level + 1;

    console.log(
      `Loading Level ${nextLevel + 1}/${LEVELS.length}`
    );

    this.scene.start("GameScene", {
      level: nextLevel
    });
  }
}
