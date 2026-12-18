import Phaser from "phaser";

export function createCrystal(scene, x, y) {
  const glow = scene.add.circle(x, y, 15, 0x31e8ff, 0.15);
  const gem = scene.add.polygon(
    x, y,
    [0, -12, 10, -2, 0, 12, -10, -2],
    0x53eaff, 1
  ).setStrokeStyle(2, 0xc4fbff);

  scene.tweens.add({
    targets: [glow, gem],
    y: y - 7,
    duration: 850,
    yoyo: true,
    repeat: -1,
    ease: "Sine.inOut"
  });

  // Important: the GameScene overlap callback checks this flag.
  return {
    active: true,
    glow,
    gem,
    destroy() {
      glow.destroy();
      gem.destroy();
    }
  };
}
