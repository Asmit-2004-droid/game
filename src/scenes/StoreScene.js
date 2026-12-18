
import Phaser from "phaser";
import { SaveManager, SKINS } from "../systems/SaveManager.js";

export class StoreScene extends Phaser.Scene {
  constructor() {
    super("StoreScene");
    this.cards = [];
    this.isProcessing = false;
  }

  create() {
    const { width: w, height: h } = this.scale;

    this.cameras.main.setBackgroundColor("#080b18");
    this.input.setTopOnly(true);

    this.add.rectangle(w / 2, h / 2, w, h, 0x080b18)
      .setDepth(0);

    this.add.text(w / 2, 40, "CRYSTAL STORE", {
      fontFamily: "Arial",
      fontSize: "32px",
      fontStyle: "bold",
      color: "#ffffff",
      letterSpacing: 3
    }).setOrigin(0.5).setDepth(2);

    this.walletText = this.add.text(
      w - 35, 40,
      `◇ ${SaveManager.getCrystals()}`,
      {
        fontFamily: "Arial",
        fontSize: "18px",
        color: "#66e8ff",
        fontStyle: "bold"
      }
    ).setOrigin(1, 0.5).setDepth(2);

    this.add.text(w / 2, 80,
      "COLLECT. PURCHASE. EQUIP.", {
        fontFamily: "Arial",
        fontSize: "12px",
        color: "#7786ad",
        letterSpacing: 3
      }
    ).setOrigin(0.5).setDepth(2);

    this.cards = [];

    const cols = 3;
    const cardW = 205;
    const cardH = 155;
    const gapX = 25;
    const gapY = 20;

    const totalW = cols * cardW + (cols - 1) * gapX;
    const startX = (w - totalW) / 2 + cardW / 2;

    SKINS.forEach((skin, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;

      const x = startX + col * (cardW + gapX);
      const y = 195 + row * (cardH + gapY);

      this.createSkinCard(x, y, skin, cardW, cardH);
    });

    this.createButton(
      w / 2,
      h - 35,
      170,
      40,
      "← MAIN MENU",
      () => this.goToMenu()
    );

    this.input.keyboard?.on("keydown-ESC", this.goToMenu, this);

    this.events.once("shutdown", () => {
      this.input.keyboard?.off(
        "keydown-ESC",
        this.goToMenu,
        this
      );

      this.cards = [];
    });
  }

  createSkinCard(x, y, skin, cardW, cardH) {
    const card = this.add.rectangle(
      x, y, cardW, cardH, 0x151f3b
    )
      .setStrokeStyle(2, 0x394b78)
      .setDepth(1);

    this.add.circle(
      x, y - 30, 17, skin.color
    )
      .setStrokeStyle(3, skin.stroke)
      .setDepth(2);

    this.add.text(x, y + 3, skin.name, {
      fontFamily: "Arial",
      fontSize: "14px",
      fontStyle: "bold",
      color: "#ffffff"
    }).setOrigin(0.5).setDepth(2);

    this.add.text(
      x, y + 25,
      skin.cost === 0 ? "FREE" : `◇ ${skin.cost}`,
      {
        fontFamily: "Arial",
        fontSize: "12px",
        color: "#66e8ff"
      }
    ).setOrigin(0.5).setDepth(2);

    const button = this.add.rectangle(
      x, y + 55, 120, 29, 0x7357ff
    )
      .setStrokeStyle(1, 0xa99aff)
      .setInteractive({
        useHandCursor: true
      })
      .setDepth(3);

    const buttonText = this.add.text(
      x, y + 55, "", {
        fontFamily: "Arial",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffffff"
      }
    ).setOrigin(0.5).setDepth(4);

    button.on("pointerdown", () => {
      this.handleSkinAction(skin);
    });

    button.on("pointerover", () => {
      button.setFillStyle(0x8a70ff);
    });

    button.on("pointerout", () => {
      button.setFillStyle(0x7357ff);
    });

    this.cards.push({
      skin,
      button,
      buttonText
    });

    this.updateCard(skin.id);
  }

  updateCard(skinId) {
    const item = this.cards.find(
      card => card.skin.id === skinId
    );

    if (!item) return;

    const { skin, button, buttonText } = item;

    const owned = SaveManager.isSkinOwned(skin.id);
    const equipped =
      SaveManager.getEquippedSkin() === skin.id;

    if (equipped) {
      buttonText.setText("EQUIPPED");
      button.setFillStyle(0x248b73);
      button.setStrokeStyle(1, 0x69eac4);
    } else if (owned) {
      buttonText.setText("EQUIP");
      button.setFillStyle(0x7357ff);
      button.setStrokeStyle(1, 0xa99aff);
    } else {
      buttonText.setText("BUY");
      button.setFillStyle(0x7357ff);
      button.setStrokeStyle(1, 0xa99aff);
    }
  }

  updateAllCards() {
    this.walletText.setText(
      `◇ ${SaveManager.getCrystals()}`
    );

    this.cards.forEach(item => {
      this.updateCard(item.skin.id);
    });
  }

  handleSkinAction(skin) {
    if (this.isProcessing) return;

    this.isProcessing = true;

    try {
      const equipped =
        SaveManager.getEquippedSkin() === skin.id;

      if (equipped) {
        this.showMessage("ALREADY EQUIPPED");
        return;
      }

      if (SaveManager.isSkinOwned(skin.id)) {
        const success = SaveManager.equipSkin(skin.id);

        if (success) {
          this.updateAllCards();
          this.showMessage(`${skin.name} EQUIPPED!`);
        }

        return;
      }

      const result = SaveManager.purchaseSkin(skin.id);

      if (!result.success) {
        this.showMessage(result.message);
        return;
      }

      const success = SaveManager.equipSkin(skin.id);

      if (success) {
        this.updateAllCards();
        this.showMessage(`${skin.name} PURCHASED & EQUIPPED!`);
      }
    } catch (error) {
      console.error("Skin operation failed:", error);
      this.showMessage("SOMETHING WENT WRONG!");
    } finally {
      this.time.delayedCall(250, () => {
        this.isProcessing = false;
      });
    }
  }

  showMessage(message) {
    if (this.messageText?.active) {
      this.messageText.destroy();
    }

    this.messageText = this.add.text(
      this.scale.width / 2,
      this.scale.height - 80,
      message,
      {
        fontFamily: "Arial",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#66e8ff",
        backgroundColor: "#172344",
        padding: { x: 15, y: 10 }
      }
    ).setOrigin(0.5).setDepth(20);

    this.tweens.add({
      targets: this.messageText,
      alpha: 0,
      delay: 1400,
      duration: 300,
      onComplete: () => {
        this.messageText?.destroy();
        this.messageText = null;
      }
    });
  }

  createButton(x, y, w, h, label, callback) {
    const button = this.add.rectangle(
      x, y, w, h, 0x7357ff
    )
      .setStrokeStyle(1, 0xa99aff)
      .setInteractive({
        useHandCursor: true
      })
      .setDepth(5);

    const text = this.add.text(x, y, label, {
      fontFamily: "Arial",
      fontSize: "13px",
      fontStyle: "bold",
      color: "#ffffff"
    }).setOrigin(0.5).setDepth(6);

    button.on("pointerover", () => {
      button.setFillStyle(0x8a70ff);
    });

    button.on("pointerout", () => {
      button.setFillStyle(0x7357ff);
    });

    button.on("pointerdown", callback);
  }

  goToMenu() {
    if (!this.scene.isActive("StoreScene")) return;

    this.scene.start("MenuScene");
  }
}
