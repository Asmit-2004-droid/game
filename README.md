# PORTAL SHIFT
https://game-livid-chi-45.vercel.app

### Bend Gravity. Break the Rules.

Portal Shift is a 2D gravity-switching platformer game built using **Phaser 3 and JavaScript**. Players navigate through challenging levels by manipulating gravity, avoiding dangerous obstacles, collecting crystals, and reaching portal exits.

The game combines platforming mechanics with gravity manipulation to create a challenging gameplay experience across 50 levels.

---

## Game Overview

In Portal Shift, players control an explorer navigating through mysterious dimensions filled with obstacles, hazards, and collectible crystals.

Unlike traditional platformer games, Portal Shift allows players to switch the direction of gravity, enabling them to move between floors and ceilings to overcome obstacles and discover new paths.

Your objective is simple:

- Navigate through challenging environments.
- Switch gravity to overcome obstacles.
- Avoid spikes, lasers, and dangerous voids.
- Collect crystals throughout the levels.
- Unlock new levels and customize your character.
- Reach the portal to complete each level.

---

## Features

### 1. Gravity Switching System

- Switch gravity between upward and downward directions.
- Navigate platforms using gravity manipulation.
- Experience a different approach to traditional platforming.

### 2. 50 Challenging Levels

- Progress through 50 game sectors.
- Each level introduces different platforming challenges.
- Unlock additional levels by completing previous ones.

### 3. Crystal Collection System

- Collect crystals during gameplay.
- Earn crystals to purchase character skins.
- Maintain a persistent crystal wallet.

### 4. Character Skin Customization

Customize your player using different skins available in the Crystal Store.

Available skins:

| Skin     |        Price |
| -------- | -----------: |
| Original |         Free |
| Crimson  |  30 Crystals |
| Emerald  |  60 Crystals |
| Golden   | 100 Crystals |
| Void     | 150 Crystals |
| Cyber    | 200 Crystals |

Players can purchase and equip skins using their collected crystals.

### 5. Obstacles and Hazards

- Spikes
- Laser barriers
- Dangerous gaps and voids
- Challenging platform arrangements

### 6. Game Progression

- Unlock levels through progression.
- Save the best run score.
- Maintain crystal balance.
- Save purchased and equipped skins.
- Resume progression after refreshing the website.

### 7. Pause and Game Controls

- Pause gameplay.
- Resume the current level.
- Restart the current level.
- Return to the main menu.

### 8. Responsive Gameplay

- Keyboard controls for desktop players.
- Touch controls for mobile players.
- Responsive game layout.

---

## 🛠️ Technologies Used

| Technology            | Purpose                              |
| --------------------- | ------------------------------------ |
| JavaScript (ES6+)     | Game logic and functionality         |
| Phaser 3              | 2D game development framework        |
| Phaser Arcade Physics | Player movement and physics          |
| Vite                  | Development server and build tooling |
| HTML5                 | Game application structure           |
| CSS3                  | Styling and responsive layout        |
| LocalStorage          | Persistent game progress             |
| Web Audio API         | Audio functionality                  |

---

## Project Structure

```text
PORTAL-SHIFT/
│
├── public/
│   └── assets/
│
├── src/
│   │
│   ├── config/
│   │   └── gameConfig.js
│   │
│   ├── entities/
│   │   ├── Player.js
│   │   ├── Crystal.js
│   │   └── Hazards.js
│   │
│   ├── levels/
│   │   └── levelData.js
│   │
│   ├── scenes/
│   │   ├── BootScene.js
│   │   ├── MenuScene.js
│   │   ├── GameScene.js
│   │   ├── UIScene.js
│   │   ├── LevelCompleteScene.js
│   │   ├── LevelSelectScene.js
│   │   └── StoreScene.js
│   │
│   ├── systems/
│   │   ├── SaveManager.js
│   │   └── AudioManager.js
│   │
│   ├── styles/
│   │   └── main.css
│   │
│   └── main.js
│
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

### Folder Description

- **config:** Contains Phaser game configuration.
- **entities:** Handles player, crystals, and hazards.
- **levels:** Contains level layouts and level-related data.
- **scenes:** Manages different game screens and gameplay.
- **systems:** Handles saving, loading, and audio functionality.
- **styles:** Contains the game's CSS styling.
- **public/assets:** Stores game assets and resources.

---

## 🚀 Installation and Setup

Follow these steps to run Portal Shift locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### Step 2: Navigate to the Project Folder

```bash
cd PORTAL-SHIFT
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Development Server

```bash
npm run dev
```

### Step 5: Open the Game

Vite will provide a local development URL, usually:

```text
http://localhost:5173
```

Open the URL in your browser to start playing.

---

## Game Controls

### Desktop Controls

| Key             | Action         |
| --------------- | -------------- |
| A / Left Arrow  | Move Left      |
| D / Right Arrow | Move Right     |
| W / Up Arrow    | Jump           |
| Spacebar        | Switch Gravity |
| ESC             | Pause Game     |

### Mobile Controls

The game also provides on-screen touch controls:

- Left Arrow: Move Left
- Right Arrow: Move Right
- Jump: Jump over obstacles
- Gravity Switch: Change gravity direction
- Pause: Open pause menu

---

## Save System

Portal Shift uses browser LocalStorage to maintain player progress.

The save system stores:

- Best run score
- Highest unlocked level
- Total crystal balance
- Purchased skins
- Currently equipped skin

**Storage Key:**

```javascript
portal - shift - save - v1;
```

The `SaveManager.js` module manages saving, loading, purchasing skins, equipping skins, and resetting progress.

Progress is stored locally in the browser and is not automatically synchronized between different devices or browsers.

---

## 🧩 Core Game Architecture

Portal Shift uses Phaser's scene-based architecture.

| Scene              | Responsibility                           |
| ------------------ | ---------------------------------------- |
| BootScene          | Initializes the game                     |
| MenuScene          | Displays the main menu                   |
| GameScene          | Handles gameplay and level logic         |
| UIScene            | Displays score, controls, and pause menu |
| LevelCompleteScene | Handles level completion                 |
| LevelSelectScene   | Provides level selection                 |
| StoreScene         | Handles crystal purchases and skins      |

The game separates gameplay entities, scenes, and supporting systems to keep the code organized and maintainable.

---

## 🔮 Future Improvements

Potential future enhancements include:

- Additional levels and environments.
- New character skins and customization options.
- More obstacle types and interactive mechanics.
- Background music and improved sound effects.
- Global leaderboard and player rankings.
- Cloud-based player progress synchronization.
- Online achievements and rewards.
- Game distribution and platform integration.

---

## 🎯 Project Objective

The objective of Portal Shift is to explore an alternative platforming experience through gravity manipulation.

The project demonstrates practical implementation of:

- 2D game development.
- Physics-based movement.
- Event-driven programming.
- Scene management.
- Collision detection.
- Game progression systems.
- Persistent browser storage.
- Responsive game controls.

---

## 👨‍💻 Development

**Project Name:** Portal Shift  
**Category:** 2D Platformer / Gravity Puzzle  
**Framework:** Phaser 3  
**Language:** JavaScript  
**Build Tool:** Vite  
**Platform:** Web Browser

---

### License

This project is developed for educational and development purposes.

Add an appropriate open-source license if you intend to distribute the source code publicly.

---

**PORTAL SHIFT**

_Bend Gravity. Break the Rules. Explore Beyond Limits._
