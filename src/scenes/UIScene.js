
import Phaser from "phaser";
import { SaveManager } from "../systems/SaveManager.js";

export class UIScene extends Phaser.Scene {
  constructor() {
    super("UIScene");
  }

  init(data) {
    this.levelNumber = data.level || 1;
    this.totalLevels = data.total || 50;
    this.isPaused = false;

    // Previously saved wallet balance.
    this.savedCrystals = SaveManager.getCrystals();

    // Crystals collected in the current level.
    this.levelCrystals = 0;
  }

  create() {
    const { width, height } = this.scale;

    this.input.setTopOnly(true);

    // ==============================
    // CRYSTAL COUNTER
    // ==============================

    this.scoreText = this.add.text(
      24,
      20,
      `◇  ${this.savedCrystals}`,
      {
        fontFamily: "Arial",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#6cecff"
      }
    )
      .setScrollFactor(0)
      .setDepth(200);

    // ==============================
    // LEVEL DISPLAY
    // ==============================

    this.add.text(
      width / 2,
      25,
      `SECTOR ${String(this.levelNumber).padStart(2, "0")} / ${this.totalLevels}`,
      {
        fontFamily: "Arial",
        fontSize: "12px",
        color: "#aab8df",
        letterSpacing: 2
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(200);

    // ==============================
    // PAUSE BUTTON
    // ==============================

    const pause = this.add.rectangle(
      width - 38,
      28,
      48,
      42,
      0x26345c,
      0.9
    )
      .setStrokeStyle(1, 0x91a8ef)
      .setScrollFactor(0)
      .setDepth(201)
      .setInteractive({ useHandCursor: true });

    this.pauseButtonText = this.add.text(
      width - 38,
      28,
      "Ⅱ",
      {
        fontFamily: "Arial",
        fontSize: "21px",
        color: "#ffffff"
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(202);

    pause.on("pointerover", () => {
      pause.setFillStyle(0x536db4);
    });

    pause.on("pointerout", () => {
      pause.setFillStyle(0x26345c);
    });

    pause.on("pointerdown", () => {
      if (this.isPaused) return;

      const game = this.scene.get("GameScene");

      if (game && game.scene.isActive()) {
        game.togglePause();
      }
    });

    // ==============================
    // TOUCH CONTROLS
    // ==============================

    this.createTouchControls();

    // ==============================
    // PAUSE OVERLAY
    // ==============================

    this.createPauseOverlay();

    // ==============================
    // GAME EVENTS
    // ==============================

    const game = this.scene.get("GameScene");

    if (game) {
      // Score event should contain crystals collected
      // in the CURRENT LEVEL, not the wallet balance.

      this.onScore = (score) => {
        this.levelCrystals = Math.max(
          0,
          Number(score) || 0
        );

        this.updateCrystalDisplay();
      };

      this.onPauseState = (paused) => {
        this.showPauseMenu(paused);
      };

      game.events.on("score", this.onScore);
      game.events.on("pause-state", this.onPauseState);

      this.events.once("shutdown", () => {
        game.events.off("score", this.onScore);
        game.events.off("pause-state", this.onPauseState);
      });
    }
  }

  // =====================================
  // UPDATE TOTAL CRYSTAL DISPLAY
  // =====================================

  updateCrystalDisplay() {
    const total =
      this.savedCrystals + this.levelCrystals;

    this.scoreText.setText(`◇  ${total}`);
  }

  // =====================================
  // PAUSE OVERLAY
  // =====================================

  createPauseOverlay() {
    const { width, height } = this.scale;

    this.pauseOverlay = this.add.container(0, 0)
      .setScrollFactor(0)
      .setDepth(500)
      .setVisible(false);

    // Background
    const background = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x030714,
      0.88
    ).setInteractive();

    this.pauseOverlay.add(background);

    // Main panel
    const panel = this.add.rectangle(
      width / 2,
      height / 2,
      340,
      350,
      0x111b3a,
      1
    ).setStrokeStyle(2, 0x806aff);

    this.pauseOverlay.add(panel);

    // Heading
    const heading = this.add.text(
      width / 2,
      height / 2 - 135,
      "GAME PAUSED",
      {
        fontFamily: "Arial",
        fontSize: "29px",
        fontStyle: "bold",
        color: "#ffffff",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    this.pauseOverlay.add(heading);

    // Level information
    const subtitle = this.add.text(
      width / 2,
      height / 2 - 95,
      `SECTOR ${String(this.levelNumber).padStart(2, "0")}`,
      {
        fontFamily: "Arial",
        fontSize: "12px",
        color: "#6cecff",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    this.pauseOverlay.add(subtitle);

    // Current crystal information
    const crystals = this.add.text(
      width / 2,
      height / 2 - 65,
      `CRYSTALS: ${this.savedCrystals + this.levelCrystals}`,
      {
        fontFamily: "Arial",
        fontSize: "13px",
        color: "#66e8ff"
      }
    ).setOrigin(0.5);

    this.crystalPauseText = crystals;

    this.pauseOverlay.add(crystals);

    // Resume button
    this.createPauseButton(
      width / 2,
      height / 2 - 5,
      "RESUME GAME",
      0x7357ff,
      () => this.resumeGame()
    );

    // Restart button
    this.createPauseButton(
      width / 2,
      height / 2 + 65,
      "RESTART LEVEL",
      0x263d70,
      () => this.restartLevel()
    );

    // Home button
    this.createPauseButton(
      width / 2,
      height / 2 + 135,
      "HOME MENU",
      0x263d70,
      () => this.returnHome()
    );

    // Footer
    const footer = this.add.text(
      width / 2,
      height / 2 + 180,
      "PORTAL SHIFT",
      {
        fontFamily: "Arial",
        fontSize: "10px",
        color: "#7786ad",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    this.pauseOverlay.add(footer);
  }

  // =====================================
  // PAUSE BUTTON CREATOR
  // =====================================

  createPauseButton(x, y, label, color, callback) {
    const button = this.add.rectangle(
      x,
      y,
      225,
      52,
      color
    )
      .setStrokeStyle(1, 0xa99aff)
      .setInteractive({ useHandCursor: true });

    const text = this.add.text(
      x,
      y,
      label,
      {
        fontFamily: "Arial",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffffff",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    this.pauseOverlay.add([button, text]);

    button.on("pointerover", () => {
      if (!this.isPaused) return;

      button.setFillStyle(0x806aff);
      button.setScale(1.04);
    });

    button.on("pointerout", () => {
      button.setFillStyle(color);
      button.setScale(1);
    });

    button.on("pointerdown", () => {
      if (!this.isPaused) return;

      callback();
    });

    return button;
  }

  // =====================================
  // SHOW / HIDE PAUSE MENU
  // =====================================

  showPauseMenu(paused) {
    this.isPaused = paused;

    if (paused) {
      this.releaseAllActions();

      this.crystalPauseText?.setText(
        `CRYSTALS: ${this.savedCrystals + this.levelCrystals}`
      );
    }

    this.pauseOverlay.setVisible(paused);

    this.pauseButtonText?.setText(
      paused ? "▶" : "Ⅱ"
    );
  }

  // =====================================
  // RESUME GAME
  // =====================================

  resumeGame() {
    if (!this.isPaused) return;

    const game = this.scene.get("GameScene");

    if (game && game.scene.isActive()) {
      game.togglePause();
    }
  }

  // =====================================
  // RESTART CURRENT LEVEL
  // =====================================

  restartLevel() {
    const game = this.scene.get("GameScene");

    if (!game || !game.scene.isActive()) return;

    const currentLevel = game.levelIndex;

    this.releaseAllActions();

    this.scene.stop("UIScene");

    game.scene.restart({
      level: currentLevel
    });
  }

  // =====================================
  // RETURN TO HOME MENU
  // =====================================

  returnHome() {
    const game = this.scene.get("GameScene");

    this.releaseAllActions();

    if (game && game.scene.isActive()) {
      game.scene.stop();
    }

    // Reset temporary run counter only.
    // Never reset saved wallet crystals.

    this.registry.set("runCrystals", 0);

    this.scene.start("MenuScene");
  }

  // =====================================
  // MOBILE TOUCH CONTROLS
  // =====================================

  createTouchControls() {
    const { width, height } = this.scale;

    const game = this.scene.get("GameScene");

    const controls = [
      {
        x: 52,
        y: height - 102,
        label: "◀",
        action: "left",
        radius: 34
      },
      {
        x: 132,
        y: height - 102,
        label: "▶",
        action: "right",
        radius: 34
      },
      {
        x: width - 152,
        y: height - 102,
        label: "JUMP",
        action: "jump",
        radius: 36
      },
      {
        x: width - 57,
        y: height - 102,
        label: "⇅",
        action: "shift",
        radius: 36
      }
    ];

    this.heldActions = new Set();
    this.controlCircles = [];

    controls.forEach(({ x, y, label, action, radius }) => {
      const circle = this.add.circle(
        x,
        y,
        radius,
        0x26345c,
        0.88
      )
        .setStrokeStyle(2, 0x91a8ef, 0.95)
        .setScrollFactor(0)
        .setDepth(210)
        .setInteractive({
          useHandCursor: true
        });

      this.add.text(
        x,
        y,
        label,
        {
          fontFamily: "Arial",
          fontSize: label === "JUMP" ? "11px" : "23px",
          fontStyle: "bold",
          color: "#ffffff"
        }
      )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(211);

      this.controlCircles.push(circle);

      circle.on("pointerdown", pointer => {
        if (this.isPaused) return;

        pointer.event?.preventDefault?.();

        circle.setFillStyle(0x536db4, 1);

        if (action === "shift") {
          game?.shiftGravity();
        } else {
          this.heldActions.add(action);
          game?.setTouch(action, true);
        }
      });

      circle.on("pointerup", () => {
        this.releaseAction(action, circle);
      });

      circle.on("pointerout", () => {
        this.releaseAction(action, circle);
      });
    });

    this.input.on("pointerup", () => {
      this.releaseAllActions();
    });

    this.input.on("gameout", () => {
      this.releaseAllActions();
    });

    this.events.once("shutdown", () => {
      this.releaseAllActions();
    });
  }

  // =====================================
  // RELEASE INDIVIDUAL ACTION
  // =====================================

  releaseAction(action, circle = null) {
    if (circle) {
      circle.setFillStyle(0x26345c, 0.88);
    }

    if (action !== "shift") {
      this.scene.get("GameScene")?.setTouch(action, false);

      this.heldActions?.delete(action);
    }
  }

  // =====================================
  // RELEASE ALL ACTIONS
  // =====================================

  releaseAllActions() {
    if (!this.heldActions) return;

    for (const action of this.heldActions) {
      this.scene.get("GameScene")?.setTouch(action, false);
    }

    this.heldActions.clear();

    this.controlCircles?.forEach(circle => {
      circle.setFillStyle(0x26345c, 0.88);
    });
  }
}
