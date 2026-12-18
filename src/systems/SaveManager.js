
const KEY = "portal-shift-save-v1";
const TOTAL_LEVELS = 50;

export const SKINS = [
  {
    id: "default",
    name: "ORIGINAL",
    color: 0xeaf7ff,
    stroke: 0x52dcff,
    cost: 0,
    description: "The original portal explorer"
  },
  {
    id: "crimson",
    name: "CRIMSON",
    color: 0xff5252,
    stroke: 0xffaaaa,
    cost: 30,
    description: "A blazing red warrior"
  },
  {
    id: "emerald",
    name: "EMERALD",
    color: 0x35e69b,
    stroke: 0x9affce,
    cost: 60,
    description: "Powered by cosmic energy"
  },
  {
    id: "gold",
    name: "GOLDEN",
    color: 0xffca45,
    stroke: 0xffef9c,
    cost: 100,
    description: "A rare golden explorer"
  },
  {
    id: "void",
    name: "VOID",
    color: 0x9b59ff,
    stroke: 0xe0b5ff,
    cost: 150,
    description: "Born from another dimension"
  },
  {
    id: "cyber",
    name: "CYBER",
    color: 0xff55dc,
    stroke: 0xffb5f0,
    cost: 200,
    description: "Advanced cybernetic skin"
  }
];

const DEFAULT_SAVE = {
  best: 0,
  unlocked: 1,
  crystals: 0,
  ownedSkins: ["default"],
  equippedSkin: "default"
};

export class SaveManager {

  static read() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));

      if (!saved || typeof saved !== "object") {
        return { ...DEFAULT_SAVE, ownedSkins: ["default"] };
      }

      const ownedSkins = Array.isArray(saved.ownedSkins)
        ? saved.ownedSkins.filter(id =>
            SKINS.some(skin => skin.id === id)
          )
        : ["default"];

      if (!ownedSkins.includes("default")) {
        ownedSkins.push("default");
      }

      return {
        best: Math.max(0, Number(saved.best) || 0),

        unlocked: PhaserSafeNumber(saved.unlocked),

        crystals: Math.max(0, Number(saved.crystals) || 0),

        ownedSkins,

        equippedSkin: ownedSkins.includes(saved.equippedSkin)
          ? saved.equippedSkin
          : "default"
      };

    } catch {
      return {
        ...DEFAULT_SAVE,
        ownedSkins: ["default"]
      };
    }
  }

  static write(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (error) {
      console.warn("Could not save progress:", error);
    }
  }

  static getBest() {
    return this.read().best;
  }

  static getCrystals() {
    return this.read().crystals;
  }

  static getUnlocked() {
    return Math.min(TOTAL_LEVELS, this.read().unlocked);
  }

  static getNextLevelIndex() {
    return Math.min(
      this.getUnlocked() - 1,
      TOTAL_LEVELS - 1
    );
  }

  // Save only crystals collected in the completed level.
  static saveRun(collected, completedLevel, totalRunCrystals = collected) {
    const data = this.read();

    const level = Math.max(
      0,
      Math.min(TOTAL_LEVELS - 1, Number(completedLevel) || 0)
    );

    const earned = Math.max(0, Number(collected) || 0);

    data.best = Math.max(data.best, Math.max(0, Number(totalRunCrystals) || 0));

    data.crystals += earned;

    data.unlocked = Math.max(
      data.unlocked,
      Math.min(TOTAL_LEVELS, level + 2)
    );

    this.write(data);
  }

  static getOwnedSkins() {
    return this.read().ownedSkins;
  }

  static getEquippedSkin() {
    return this.read().equippedSkin;
  }

  static getSkin(skinId) {
    return SKINS.find(skin => skin.id === skinId) || SKINS[0];
  }

  static isSkinOwned(skinId) {
    return this.read().ownedSkins.includes(skinId);
  }

  static purchaseSkin(skinId) {
    const data = this.read();

    const skin = SKINS.find(item => item.id === skinId);

    if (!skin) return { success: false, message: "Skin not found" };

    if (data.ownedSkins.includes(skinId)) {
      return { success: false, message: "Already purchased" };
    }

    if (data.crystals < skin.cost) {
      return { success: false, message: "Not enough crystals" };
    }

    data.crystals -= skin.cost;
    data.ownedSkins.push(skinId);

    this.write(data);

    return { success: true, message: "Skin purchased!" };
  }

  static equipSkin(skinId) {
    const data = this.read();

    if (!data.ownedSkins.includes(skinId)) {
      return false;
    }

    data.equippedSkin = skinId;

    this.write(data);

    return true;
  }

  static resetProgress() {
    this.write({
      ...DEFAULT_SAVE,
      ownedSkins: ["default"]
    });
  }
}

function PhaserSafeNumber(value) {
  const number = Math.floor(Number(value) || 1);

  return Math.max(1, Math.min(TOTAL_LEVELS, number));
}
