import Phaser from "phaser";
import "./styles/main.css";
import { gameConfig } from "./config/gameConfig.js";
import { BootScene } from "./scenes/BootScene.js";
import { MenuScene } from "./scenes/MenuScene.js";
import { GameScene } from "./scenes/GameScene.js";
import { UIScene } from "./scenes/UIScene.js";
import { LevelCompleteScene } from "./scenes/LevelCompleteScene.js";
import { LevelSelectScene } from "./scenes/LevelSelectScene.js";
import { StoreScene } from "./scenes/StoreScene.js";

const config = {
  ...gameConfig,
  parent: "game",
  scene: [BootScene, MenuScene, GameScene, UIScene, LevelCompleteScene,
  LevelSelectScene,
  StoreScene]
};

const game = new Phaser.Game(config);
window.addEventListener("contextmenu", event => event.preventDefault());
window.addEventListener("resize", () => {
  const hint = document.getElementById("rotate-hint");
  if (hint) hint.style.display = window.innerHeight > window.innerWidth ? "block" : "none";
});
