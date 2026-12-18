
import Phaser from "phaser";
import { LEVELS } from "../levels/levelData.js";
import { SaveManager } from "../systems/SaveManager.js";

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super("LevelSelectScene");
  }

  create() {
    const { width: w, height: h } = this.scale;

    this.cameras.main.setBackgroundColor("#080b18");

    const unlocked = Math.min(
      SaveManager.getUnlocked(),
      LEVELS.length
    );

    this.page = 0;
    this.perPage = 10;
    this.maxPage = Math.ceil(LEVELS.length / this.perPage) - 1;

    this.add.rectangle(w / 2, h / 2, w, h, 0x080b18);

    this.add.text(w / 2, 45, "SELECT YOUR SECTOR", {
      fontFamily: "Arial",
      fontSize: "30px",
      fontStyle: "bold",
      color: "#ffffff",
      letterSpacing: 3
    }).setOrigin(0.5);

    this.add.text(w / 2, 85,
      `${unlocked} / ${LEVELS.length} LEVELS UNLOCKED`, {
        fontFamily: "Arial",
        fontSize: "13px",
        color: "#66e8ff",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    this.add.text(35, 25,
      `◇ ${SaveManager.getCrystals()}`, {
        fontSize: "17px",
        color: "#66e8ff"
      }
    );

    this.levelContainer = this.add.container(0, 0);

    this.renderLevels();

    this.createButton(
  w / 2 - 145, h - 55, 100, 42,
  "← BACK",
  () => this.scene.start("MenuScene")
);

this.createButton(
  w / 2, h - 55, 100, 42,
  "PREV",
  () => {
    if (this.page > 0) {
      this.page--;
      this.renderLevels();
    }
  }
);

this.createButton(
  w / 2 + 145, h - 55, 100, 42,
  "NEXT →",
  () => {
    if (this.page < this.maxPage) {
      this.page++;
      this.renderLevels();
    }
  }
);

    this.input.keyboard?.on("keydown-ESC", () => {
      this.scene.start("MenuScene");
    });
  }

  renderLevels() {
    this.levelContainer.removeAll(true);

    const { width: w } = this.scale;
    const unlocked = Math.min(
      SaveManager.getUnlocked(),
      LEVELS.length
    );

    const start = this.page * this.perPage;

    const end = Math.min(
      start + this.perPage,
      LEVELS.length
    );

    const columns = 5;
    const cellW = Math.min(135, (w - 100) / columns);
    const cellH = 115;

    const startX = w / 2 - (columns - 1) * cellW / 2;
    const startY = 205;

    for (let i = start; i < end; i++) {
      const row = Math.floor((i - start) / columns);
      const col = (i - start) % columns;

      const x = startX + col * cellW;
      const y = startY + row * cellH;

      const levelNumber = i + 1;
      const isUnlocked = levelNumber <= unlocked;

      const color = isUnlocked ? 0x263969 : 0x151c30;
      const stroke = isUnlocked ? 0x725cff : 0x35405d;

      const card = this.add.rectangle(
        x, y, 92, 76, color
      ).setStrokeStyle(2, stroke);

      this.levelContainer.add(card);

      const title = this.add.text(
        x, y - 8,
        isUnlocked ? `LEVEL ${levelNumber}` : "LOCKED",
        {
          fontFamily: "Arial",
          fontSize: "13px",
          fontStyle: "bold",
          color: isUnlocked ? "#ffffff" : "#65718e"
        }
      ).setOrigin(0.5);

      this.levelContainer.add(title);

      const status = this.add.text(
        x, y + 16,
        isUnlocked ? "▶ PLAY" : "🔒",
        {
          fontFamily: "Arial",
          fontSize: "11px",
          color: isUnlocked ? "#66e8ff" : "#65718e"
        }
      ).setOrigin(0.5);

      this.levelContainer.add(status);

      if (isUnlocked) {
        card.setInteractive({ useHandCursor: true });

        card.on("pointerover", () => {
          card.setFillStyle(0x7357ff);
        });

        card.on("pointerout", () => {
          card.setFillStyle(0x263969);
        });

        card.on("pointerdown", () => {
          this.scene.start("GameScene", {
            level: i
          });
        });
      }
    }

    this.addPageLabel();
  }

  addPageLabel() {
    if (this.pageLabel) {
      this.pageLabel.destroy();
    }

    this.pageLabel = this.add.text(
      this.scale.width / 2,
      this.scale.height - 90,
      `PAGE ${this.page + 1} / ${this.maxPage + 1}`,
      {
        fontFamily: "Arial",
        fontSize: "12px",
        color: "#7786ad",
        letterSpacing: 2
      }
    ).setOrigin(0.5);
  }

  createButton(x, y, w, h, label, callback) {
    const button = this.add.rectangle(
      x, y, w, h, 0x7357ff
    ).setStrokeStyle(2, 0xa99aff)
      .setInteractive({ useHandCursor: true });

    this.add.text(x, y, label, {
      fontFamily: "Arial",
      fontSize: "13px",
      fontStyle: "bold",
      color: "#ffffff"
    }).setOrigin(0.5);

    button.on("pointerover", () => {
      button.setFillStyle(0x8a70ff);
    });

    button.on("pointerout", () => {
      button.setFillStyle(0x7357ff);
    });

    button.on("pointerdown", callback);
  }
}
