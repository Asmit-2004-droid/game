
import Phaser from "phaser";
import { SaveManager } from "../systems/SaveManager.js";

export class Player {
  applySkin() {
  const skin = SaveManager.getSkin(
    SaveManager.getEquippedSkin()
  );

  this.sprite.setFillStyle(skin.color);
  this.sprite.setStrokeStyle(2, skin.stroke);

  this.bodyGlow.setFillStyle(skin.color);

  this.eye.setFillStyle(0x7357ff);
}
  constructor(scene, x, y) {
    this.scene = scene;

    this.gravityDirection = 1;
    this.shiftCooldown = 0;
    this.speed = 255;
    this.jumpVelocity = 440;
    this.destroyed = false;

    // Get currently equipped skin.
    const skin = SaveManager.getSkin(
      SaveManager.getEquippedSkin()
    );

    this.bodyGlow = scene.add.circle(
      x, y, 19, skin.color, 0.18
    );

    this.sprite = scene.add.rectangle(
      x, y, 28, 38, skin.color, 1
    ).setStrokeStyle(2, skin.stroke);

    this.eye = scene.add.circle(
      x + 7, y - 4, 3, 0x7357ff
    );

    scene.physics.add.existing(this.sprite);

    this.body = this.sprite.body;

    this.body.setSize(24, 34);
    this.body.setGravityY(900);
    this.body.setCollideWorldBounds(false);
    this.body.setBounce(0);
    this.body.setMaxVelocity(420, 650);
    this.applySkin();
  }

  setGravity(direction) {
    if (this.destroyed) return;

    this.gravityDirection = direction;

    this.body.setGravityY(direction * 900);
    this.body.setVelocityY(direction * 80);

    this.sprite.setAngle(direction === 1 ? 0 : 180);
  }

  shift() {
    if (this.destroyed || this.shiftCooldown > 0) {
      return false;
    }

    this.setGravity(this.gravityDirection * -1);

    this.shiftCooldown = 0.28;

    this.scene.cameras.main.shake(90, 0.002);

    this.scene.events.emit(
      "gravity-shift",
      this.gravityDirection
    );

    return true;
  }

  update(delta, input) {
    if (this.destroyed || !this.body || !this.body.enable) {
      return;
    }

    this.shiftCooldown = Math.max(
      0,
      this.shiftCooldown - delta / 1000
    );

    const left = input.left.isDown || input.left.pointerDown;
    const right = input.right.isDown || input.right.pointerDown;

    const direction = (right ? 1 : 0) - (left ? 1 : 0);

    this.body.setVelocityX(direction * this.speed);

    if (input.jump.justDown || input.jump.pointerJustDown) {
      const touching =
        this.gravityDirection === 1
          ? this.body.blocked.down || this.body.touching.down
          : this.body.blocked.up || this.body.touching.up;

      if (touching) {
        this.body.setVelocityY(
          -this.gravityDirection * this.jumpVelocity
        );
      }
    }

    const x = this.sprite.x;
    const y = this.sprite.y;

    this.bodyGlow
      .setPosition(x, y)
      .setAlpha(
        0.13 + Math.sin(this.scene.time.now / 110) * 0.04
      );

    this.eye.setPosition(
      x + (direction < 0 ? -7 : 7),
      y - 4 * this.gravityDirection
    );
  }

  destroy() {
    if (this.destroyed) return;

    this.destroyed = true;

    if (this.bodyGlow) this.bodyGlow.destroy();
    if (this.sprite) this.sprite.destroy();
    if (this.eye) this.eye.destroy();
  }
}
