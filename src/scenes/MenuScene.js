
import Phaser from "phaser";
import { SaveManager } from "../systems/SaveManager.js";

export class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  create() {
    const { width: w, height: h } = this.scale;

    this.cameras.main.setBackgroundColor("#080b18");

    const bg = this.add.graphics();
    bg.fillGradientStyle(
      0x111b3a, 0x111b3a, 0x080b18, 0x080b18, 1
    );
    bg.fillRect(0, 0, w, h);

    // Background stars
    for (let i = 0; i < 48; i++) {
      this.add.circle(
        Phaser.Math.Between(0, w),
        Phaser.Math.Between(0, h),
        Phaser.Math.FloatBetween(0.7, 2),
        0x91a9ff,
        Phaser.Math.FloatBetween(0.15, 0.6)
      );
    }

    // Portal
    const portal = this.add.ellipse(
      w * 0.76, h * 0.49, 210, 300, 0x6b42ff, 0.12
    ).setStrokeStyle(4, 0x8a68ff, 0.8);

    this.tweens.add({
      targets: portal,
      scaleX: 1.08,
      scaleY: 0.94,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut"
    });

    this.add.ellipse(
      w * 0.76, h * 0.49, 160, 250, 0x18d9ff, 0.08
    ).setStrokeStyle(2, 0x29dfff, 0.65);

    // Title
    this.add.text(64, 65, "PORTAL", {
      fontFamily: "Arial",
      fontSize: "62px",
      fontStyle: "bold",
      color: "#f5f7ff",
      letterSpacing: 4
    });

    this.add.text(67, 130, "SHIFT", {
      fontFamily: "Arial",
      fontSize: "62px",
      fontStyle: "bold",
      color: "#8a75ff",
      letterSpacing: 9
    });

    this.add.text(70, 208, "BEND GRAVITY. BREAK THE RULES.", {
      fontFamily: "Arial",
      fontSize: "16px",
      color: "#9eaccd",
      letterSpacing: 2
    });

    // Saved statistics
    const save = SaveManager.read();

    this.add.text(70, 270, `BEST RUN  ${save.best} CRYSTALS`, {
      fontFamily: "Arial",
      fontSize: "14px",
      color: "#66e8ff",
      letterSpacing: 1
    });

    this.add.text(70, 298, `WALLET  ◇ ${save.crystals}`, {
      fontFamily: "Arial",
      fontSize: "14px",
      color: "#ffc857",
      letterSpacing: 1
    });

    // Main buttons
    this.createMenuButton(
      70, h - 158, 230, 56,
      "START GAME  →",
      () => this.startGame()
    );

    this.createMenuButton(
      70, h - 83, 176, 54,
      "SELECT LEVEL",
      () => this.scene.start("LevelSelectScene")
    );

    this.createMenuButton(
      256, h - 83, 176, 54,
      "CRYSTAL STORE",
      () => this.scene.start("StoreScene")
    );

    // Instructions
    this.add.text(70, h - 20,
      "DESKTOP  A / D or ← / →  •  SPACE / W = SHIFT GRAVITY", {
        fontFamily: "Arial",
        fontSize: "11px",
        color: "#7583a8"
      }
    ).setOrigin(0, 1);

    // Keyboard
    this.input.keyboard?.once(
      "keydown-SPACE",
      () => this.startGame()
    );

    this.input.keyboard?.once(
      "keydown-ENTER",
      () => this.startGame()
    );
  }

  createMenuButton(x, y, width, height, label, callback) {
    const button = this.add.rectangle(
      x + width / 2,
      y + height / 2,
      width,
      height,
      0x7357ff,
      1
    );

    button.setStrokeStyle(2, 0xa99aff);

    // Direct interactive rectangle
    button.setInteractive({
      useHandCursor: true
    });

    const text = this.add.text(
      x + width / 2,
      y + height / 2,
      label,
      {
        fontFamily: "Arial",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffffff"
      }
    ).setOrigin(0.5);

    button.setDepth(20);
    text.setDepth(21);

    button.on("pointerover", () => {
      button.setFillStyle(0x987fff);
      button.setScale(1.03);
    });

    button.on("pointerout", () => {
      button.setFillStyle(0x7357ff);
      button.setScale(1);
    });

    button.on("pointerdown", () => {
      this.input.enabled = false;
      callback();
    });

    return button;
  }

  startGame() {
    if (this.starting) return;
    this.starting = true;

    const levelIndex = SaveManager.getNextLevelIndex();

    this.scene.start("GameScene", {
      level: levelIndex
    });
  }
}