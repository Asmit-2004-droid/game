import Phaser from "phaser";

export function createSpike(scene, x, y, width, height) {
  const graphic = scene.add.graphics();
  graphic.fillStyle(0xff426d, 1);
  const count = Math.max(2, Math.floor(width / 22));
  const step = width / count;
  for (let i = 0; i < count; i++) {
    graphic.fillTriangle(x + i * step, y + height, x + (i + 0.5) * step, y, x + (i + 1) * step, y + height);
  }
  const zone = scene.add.zone(x + width / 2, y + height / 2, width, height);
  scene.physics.add.existing(zone, true);
  return { graphic, zone };
}

export function createLaser(scene, x, y, width, height) {
  const glow = scene.add.rectangle(x, y, width + 12, height, 0xff386c, 0.14);
  const beam = scene.add.rectangle(x, y, width, height, 0xff4b79, 0.9);
  const zone = scene.add.zone(x, y, width + 10, height);
  scene.physics.add.existing(zone, true);
  scene.tweens.add({ targets: [glow, beam], alpha: { from: 0.45, to: 1 }, duration: 450, yoyo: true, repeat: -1 });
  return { glow, beam, zone };
}
