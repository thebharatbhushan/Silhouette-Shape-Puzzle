export class ShapePiece extends Phaser.GameObjects.Graphics {
  constructor(scene, x, y, type, target) {
    super(scene);
    this.scene = scene;
    this.type = type;
    this.target = target;
    this.startPos = { x, y };
    this.drawShape(type, 0xffffff);
    this.setPosition(x, y);
    this.baseHitSize = 50;
    this.updateInteractive();
    scene.input.setDraggable(this);
    scene.add.existing(this);
    this.setAlpha(0);
    this.setScale(0.6);
  }
  drawShape(type, color) {
    this.clear();
    this.fillStyle(color, 1);
    switch (type) {
      case "circle":
        this.fillCircle(0, 0, 35);
        break;
      case "square":
        this.fillRect(-35, -35, 70, 70);
        break;
      case "triangle":
        this.beginPath();
        this.moveTo(0, -35);
        this.lineTo(35, 35);
        this.lineTo(-35, 35);
        this.closePath();
        this.fillPath();
        break;
      case "rectangle":
        this.fillRect(-45, -25, 90, 50);
        break;
      case "star":
        this.drawStar(0, 0, 5, 35, 15);
        break;
      case "heart":
        this.drawHeart(0, 0, 36);
        break;
      case "kurdish":
        this.drawKurdish(0, 0, 36);
        break;
    }
  }
  drawStar(cx, cy, spikes, outerR, innerR) {
    let rot = Math.PI / 2 * 3;
    let step = Math.PI / spikes;
    this.beginPath();
    this.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      this.lineTo(
        cx + Math.cos(rot) * outerR,
        cy + Math.sin(rot) * outerR
      );
      rot += step;
      this.lineTo(
        cx + Math.cos(rot) * innerR,
        cy + Math.sin(rot) * innerR
      );
      rot += step;
    }
    this.closePath();
    this.fillPath();
  }
  drawHeart(cx, cy, size) {
    const s = size;
    this.fillCircle(cx - s * 0.25, cy - s * 0.12, s * 0.28);
    this.fillCircle(cx + s * 0.25, cy - s * 0.12, s * 0.28);
    this.fillTriangle(
      cx - s * 0.5,
      cy + s * 0.05,
      cx,
      cy + s * 0.72,
      cx + s * 0.5,
      cy + s * 0.05
    );
  }
  drawKurdish(cx, cy, size) {
    const s = size;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rx = Math.cos(a) * s * 0.6;
      const ry = Math.sin(a) * s * 0.6;
      this.fillEllipse(cx + rx, cy + ry, s * 0.35, s * 0.18);
    }
    this.beginPath();
    this.moveTo(cx, cy - s * 0.45);
    this.lineTo(cx + s * 0.28, cy);
    this.lineTo(cx, cy + s * 0.45);
    this.lineTo(cx - s * 0.28, cy);
    this.closePath();
    this.fillPath();
    this.fillCircle(cx - s * 0.5, cy - s * 0.12, s * 0.07);
    this.fillCircle(cx + s * 0.5, cy + s * 0.12, s * 0.07);
  }
  bounceBack() {
    this.scene.tweens.add({
      targets: this,
      x: this.startPos.x,
      y: this.startPos.y,
      duration: 400,
      ease: "Back.easeOut",
    });
  }
  snapTo(target) {
    this.disableInteractive();
    this.scene.tweens.add({
      targets: this,
      x: target.x,
      y: target.y,
      scale: 1.1,
      yoyo: true,
      duration: 300,
      ease: "Back.easeOut",
    });
  }
  animateEntrance(delay = 0, toX = null, toY = null) {
    const targetScaleX = (typeof this.desiredScale === 'number') ? this.desiredScale : (this.scaleX || 1);
    const targetScaleY = targetScaleX;
    this.setScale(0.6);
    const props = {
      alpha: 1,
      scaleX: { from: 0.6, to: targetScaleX },
      scaleY: { from: 0.6, to: targetScaleY }
    };
    if (typeof toX === 'number' && typeof toY === 'number') {
      props.x = toX;
      props.y = toY;
    }
    this.scene.tweens.add(Object.assign({
      targets: this,
      ease: 'Back.easeOut',
      duration: 600,
      delay
    }, props));
  }
  updateInteractive() {
    const size = this.baseHitSize * (this.scaleX || 1);
    const rect = new Phaser.Geom.Rectangle(-size, -size, size * 2, size * 2);
    this.setInteractive(rect, Phaser.Geom.Rectangle.Contains);
  }
}