import { ShapePiece } from "../prefabs/ShapePiece.js";
export class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
  }
  createAmbient() {
    this.ambientGroup = [];
    const count = Math.max(6, Math.floor(Math.min(this.w, this.h) / 120));
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(0, this.w);
      const y = Phaser.Math.Between(0, this.h);
      const r = Phaser.Math.Between(6, 14);
      const c = this.add.circle(x, y, r, 0xffffff, 0.04);
      c.setDepth(-1);
      this.ambientGroup.push(c);
      const dx = Phaser.Math.Between(-40, 40);
      const dy = Phaser.Math.Between(-40, 40);
      this.tweens.add({
        targets: c,
        x: c.x + dx,
        y: c.y + dy,
        alpha: { from: 0.02, to: 0.08 },
        duration: Phaser.Math.Between(4000, 10000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }
  init(data) {
    this.round = data.round;
    this.mistakes = data.mistakes;
    this.startTime = data.startTime;
    this.placed = 0;
    this.mode = data.mode || 'simple';
    this.adaptive = data.adaptive || {
      toleranceFactor: 1,
      rotationRange: 30,
      scaleMin: 0.9,
      scaleMax: 1.1,
      distractorMultiplier: 1
    };
  }
  create() {
    this.w = this.scale.width;
    this.h = this.scale.height;
    if (this.round === 3) {
      this.shapesPerRound = Phaser.Math.Between(8, 10);
    } else {
      this.shapesPerRound = [4, 6][this.round - 1];
    }
  const baseTolerance = Math.max(28, Math.min(this.w, this.h) * 0.06) - this.round * 2;
  const modeFactor = this.mode === 'advanced' ? 0.85 : 1;
  this.tolerance = Math.round(baseTolerance * this.adaptive.toleranceFactor * modeFactor);
    this.targets = [];
    this.pieces = [];
  this.snapPreview = this.add.circle(0, 0, 10, 0x00ff00, 0.12).setVisible(false).setDepth(20);
  this.currentPreviewTarget = null;
  this.createBoard();
  this.createShapes();
  this.createAmbient();
  this.registerDragEvents();
    this.scale.on('resize', this.onResize, this);
  }
  createBoard() {
    const simpleTypes = ["circle", "square", "triangle", "rectangle"];
    const advancedExtras = ["star", "heart", "kurdish"];
    const types = this.mode === 'advanced' ? simpleTypes.concat(advancedExtras) : simpleTypes;
    Phaser.Utils.Array.Shuffle(types);
  const cols = Math.ceil(Math.sqrt(this.shapesPerRound));
  const rows = Math.ceil(this.shapesPerRound / cols);
  const gridMaxWidth = this.w * 0.8; 
  const cellW = Math.min(140, gridMaxWidth / cols);
  const gridWidth = cellW * cols;
  const startX = (this.w - gridWidth) / 2 + cellW / 2;
  const startY = Math.max(80, this.h * 0.12);
  for (let i = 0; i < this.shapesPerRound; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * cellW;
      const y = startY + row * (cellW + 10);
  const g = this.add.graphics({ x, y });
      g.lineStyle(3, 0x777777);
      const radius = Math.min(35, cellW * 0.25);
      g.strokeCircle(0, 0, radius);
      g.fillStyle(0x404040, 0.25);
      g.fillCircle(0, 0, radius);
  g._radius = radius;
      g.setAlpha(0);
      g.setScale(0.6);
      this.tweens.add({
        targets: g,
        alpha: 1,
        scaleX: 1,
        scaleY: 1,
        ease: 'Back.easeOut',
        duration: 500,
        delay: i * 60
      });
      g.expected = types[i % types.length];
      this.targets.push(g);
    }
  }
  createShapes() {
    Phaser.Utils.Array.Shuffle(this.targets);
    const spawnAtEdge = () => {
      const options = [1,2,3];
      const side = Phaser.Utils.Array.GetRandom(options);
      const pad = 30;
      let x, y;
      switch (side) {
        case 1:
          x = Phaser.Math.Between(this.w - pad - 10, this.w + 40);
          y = Phaser.Math.Between(pad, this.h - pad);
          break;
        case 2:
          x = Phaser.Math.Between(pad, this.w - pad);
          y = Phaser.Math.Between(this.h - Math.max(40, pad), this.h + 40);
          break;
        case 3:
        default:
          x = Phaser.Math.Between(-40, Math.max(pad, this.w * 0.12));
          y = Phaser.Math.Between(pad, this.h - pad);
          break;
      }
      return { x, y, side };
    };
    this.targets.forEach((target, index) => {
      const pos = spawnAtEdge();
      const piece = new ShapePiece(this, pos.x, pos.y, target.expected, target);
      const rotRange = this.adaptive.rotationRange;
      const rotation = Phaser.Math.Between(-rotRange, rotRange);
      const scale = Phaser.Math.FloatBetween(this.adaptive.scaleMin, this.adaptive.scaleMax);
      piece.setRotation(Phaser.Math.DegToRad(rotation));
      piece.desiredScale = scale;
      piece.updateInteractive();
      let startX = pos.x;
      let startY = pos.y;
      const innerPad = 40;
      if (pos.side === 1) { 
        startX = Math.min(this.w - innerPad, this.w - innerPad - Phaser.Math.Between(0, 40));
        startY = Phaser.Math.Clamp(pos.y, innerPad, this.h - innerPad);
      } else if (pos.side === 2) { 
        startY = Math.min(this.h - innerPad, this.h - innerPad - Phaser.Math.Between(0, 40));
        startX = Phaser.Math.Clamp(pos.x, innerPad, this.w - innerPad);
      } else { 
        startX = Math.max(innerPad, innerPad + Phaser.Math.Between(0, 40));
        startY = Phaser.Math.Clamp(pos.y, innerPad, this.h - innerPad);
      }
      piece.startPos = { x: startX, y: startY };
      piece.placed = false;
      this.pieces.push(piece);
      const entranceDelay = index * 80;
      this.time.delayedCall(entranceDelay, () => piece.animateEntrance(0, piece.startPos.x, piece.startPos.y));
    });
    if (this.round === 3) {
      const baseDistractors = Math.max(1, Math.floor(this.shapesPerRound * 0.2));
      const distractorCount = Math.min(6, Math.round(baseDistractors * this.adaptive.distractorMultiplier));
      const allTypes = (this.mode === 'advanced')
        ? ["circle", "square", "triangle", "rectangle", "star", "heart", "kurdish"]
        : ["circle", "square", "triangle", "rectangle", "star"];
      for (let i = 0; i < distractorCount; i++) {
        const pos = spawnAtEdge();
        const type = Phaser.Utils.Array.GetRandom(allTypes);
        const piece = new ShapePiece(this, pos.x, pos.y, type, null);
        const rotRange = this.adaptive.rotationRange;
        piece.setRotation(Phaser.Math.DegToRad(Phaser.Math.Between(-rotRange, rotRange)));
        piece.desiredScale = Phaser.Math.FloatBetween(this.adaptive.scaleMin, this.adaptive.scaleMax);
        piece.updateInteractive();
        const innerPad = 40;
        let startX = pos.x;
        let startY = pos.y;
        if (pos.side === 1) { 
          startX = Math.min(this.w - innerPad, this.w - innerPad - Phaser.Math.Between(0, 40));
          startY = Phaser.Math.Clamp(pos.y, innerPad, this.h - innerPad);
        } else if (pos.side === 2) { 
          startY = Math.min(this.h - innerPad, this.h - innerPad - Phaser.Math.Between(0, 40));
          startX = Phaser.Math.Clamp(pos.x, innerPad, this.w - innerPad);
        } else { 
          startX = Math.max(innerPad, innerPad + Phaser.Math.Between(0, 40));
          startY = Phaser.Math.Clamp(pos.y, innerPad, this.h - innerPad);
        }
        piece.startPos = { x: startX, y: startY };
        piece.placed = false;
        this.pieces.push(piece);
        const entranceDelay = i * 120;
        this.time.delayedCall(entranceDelay, () => piece.animateEntrance(0, piece.startPos.x, piece.startPos.y));
      }
    }
  }
  registerDragEvents() {
    this.input.on("drag", (_, obj, x, y) => {
      const margin = 8;
      const minX = margin;
      const maxX = this.w - margin;
      const minY = margin;
      const maxY = this.h - margin;
      obj.x = Phaser.Math.Clamp(x, minX, maxX);
      obj.y = Phaser.Math.Clamp(y, minY, maxY);
      const previewThreshold = this.tolerance * 1.15;
      let nearest = null;
      let nearestDist = Infinity;
      for (const t of this.targets) {
        const d = Phaser.Math.Distance.Between(obj.x, obj.y, t.x, t.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = t;
        }
      }
      if (nearest && nearestDist < previewThreshold) {
        const match = obj.type === nearest.expected;
        this.showSnapPreview(nearest, match);
      } else {
        this.clearSnapPreview();
      }
    });
    this.input.on("dragend", (_, obj) => {
      this.clearSnapPreview();
      const target = obj.target;
      if (!target) {
        this.mistakes++;
        obj.bounceBack();
        return;
      }
      const dist = Phaser.Math.Distance.Between(obj.x, obj.y, target.x, target.y);
      if (dist < this.tolerance) {
        if (obj.type === target.expected) {
          obj.snapTo(target);
          obj.placed = true;
          obj.x = target.x;
          obj.y = target.y;
          this.placed++;
          if (this.placed === this.shapesPerRound) {
            this.completeRound();
          }
        } else {
          this.mistakes++;
          const radius = (target._radius) ? target._radius : 28;
          const flash = this.add.circle(target.x, target.y, radius, 0xff0000, 0.35);
          this.tweens.add({ targets: flash, alpha: 0, duration: 600, onComplete: () => flash.destroy() });
          this.tweens.add({
            targets: obj,
            angle: { from: -12, to: 12 },
            duration: 220,
            yoyo: true,
            ease: 'Sine.easeInOut',
            onComplete: () => obj.bounceBack()
          });
        }
      } else {
        this.mistakes++;
        obj.bounceBack();
      }
    });
  }
  onResize(gameSize) {
    let width = this.scale.width;
    let height = this.scale.height;
    if (gameSize && gameSize.width) {
      width = gameSize.width;
      height = gameSize.height;
    }
    this.w = width;
    this.h = height;
  const cols = Math.ceil(Math.sqrt(this.shapesPerRound));
  const rows = Math.ceil(this.shapesPerRound / cols);
  const cellW = Math.min(140, (this.w * 0.8) / cols);
  const gridWidth = cellW * cols;
  const startX = (this.w - gridWidth) / 2 + cellW / 2;
  const startY = Math.max(80, this.h * 0.12);
    this.targets.forEach((target, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * cellW;
      const y = startY + row * (cellW + 10);
      target.x = x;
      target.y = y;
    });
    const spawnXMin = Math.max(40, this.w * 0.05);
    const spawnXMax = Math.min(this.w - 40, this.w * 0.95);
    const spawnYMin = Math.max(this.h * 0.5, 120);
    const spawnYMax = Math.min(this.h - 40, this.h * 0.9);
    this.pieces.forEach((piece) => {
      if (piece.placed) {
        piece.x = piece.target.x;
        piece.y = piece.target.y;
        piece.updateInteractive();
      } else {
        const x = Phaser.Math.Between(spawnXMin, spawnXMax);
        const y = Phaser.Math.Between(spawnYMin, spawnYMax);
        const margin = 12;
        const sx = Phaser.Math.Clamp(x, margin, this.w - margin);
        const sy = Phaser.Math.Clamp(y, margin, this.h - margin);
        piece.x = sx;
        piece.y = sy;
        piece.startPos = { x: sx, y: sy };
        piece.updateInteractive();
      }
    });
    if (this.currentPreviewTarget) {
      this.snapPreview.setPosition(this.currentPreviewTarget.x, this.currentPreviewTarget.y);
    }
  }
  showSnapPreview(target, match) {
    this.currentPreviewTarget = target;
    const radius = (target._radius) ? target._radius : 28;
    this.snapPreview.setVisible(true);
    this.snapPreview.setPosition(target.x, target.y);
    this.snapPreview.setFillStyle(match ? 0x00ff00 : 0xff0000, 0.12);
    if (this._previewTween) this._previewTween.stop();
    this._previewTween = this.tweens.add({
      targets: this.snapPreview,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    this.tweens.add({ targets: target, scaleX: 1.03, scaleY: 1.03, duration: 200, yoyo: true, repeat: 0 });
  }
  clearSnapPreview() {
    this.currentPreviewTarget = null;
    if (this._previewTween) { this._previewTween.stop(); this._previewTween = null; }
    this.snapPreview.setVisible(false);
  }
  completeRound() {
    this.targets.forEach((t, i) => {
      this.tweens.add({
        targets: t,
        scaleX: 1.12,
        scaleY: 1.12,
        duration: 260,
        yoyo: true,
        delay: i * 40,
        ease: 'Sine.easeOut'
      });
    });
    const flash = this.add.rectangle(this.w/2, this.h/2, this.w, this.h, 0xffffff, 0.06).setDepth(50);
    this.tweens.add({ targets: flash, alpha: 0, duration: 400, ease: 'Sine.easeOut', onComplete: ()=> flash.destroy() });
    const confettiCount = 72;
    for (let i = 0; i < confettiCount; i++) {
      const cx = Phaser.Math.Between(0, this.w);
      const cy = Phaser.Math.Between(this.h * 0.15, this.h * 0.6);
      const c = this.add.circle(cx, cy, Phaser.Math.Between(3, 7), Phaser.Display.Color.RandomRGB().color).setDepth(60);
      c.setAlpha(0.95);
      const vy = Phaser.Math.Between(120, 420);
      const ang = Phaser.Math.Between(-720, 720);
      this.tweens.add({
        targets: c,
        y: c.y - vy,
        alpha: 0,
        angle: ang,
        duration: Phaser.Math.Between(900, 1700),
        ease: 'Cubic.easeOut',
        onComplete: () => c.destroy()
      });
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(880, ctx.currentTime);
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        o.connect(g);
        g.connect(ctx.destination);
        g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.01);
        o.start();
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
        setTimeout(()=>{ o.stop(); if (ctx.close) ctx.close(); }, 800);
      }
    } catch (e) {
    }
    this.time.delayedCall(1200, () => {
      const nextAdaptive = Object.assign({}, this.adaptive);
      const elapsed = Math.floor((performance.now() - this.startTime) / 1000);
      if (this.mistakes <= 1 && elapsed < Math.max(20, this.shapesPerRound * 4)) {
        nextAdaptive.rotationRange = Math.min(80, nextAdaptive.rotationRange + 8);
        nextAdaptive.scaleMin = Math.max(0.75, nextAdaptive.scaleMin - 0.04);
        nextAdaptive.scaleMax = Math.min(1.35, nextAdaptive.scaleMax + 0.05);
        nextAdaptive.toleranceFactor = Math.max(0.7, nextAdaptive.toleranceFactor * 0.95);
        nextAdaptive.distractorMultiplier = Math.min(2, nextAdaptive.distractorMultiplier + 0.15);
      }
      if (this.mistakes > Math.max(2, Math.floor(this.shapesPerRound / 2))) {
        nextAdaptive.toleranceFactor = Math.min(2.0, nextAdaptive.toleranceFactor * 1.15);
        nextAdaptive.rotationRange = Math.max(10, nextAdaptive.rotationRange - 6);
        nextAdaptive.distractorMultiplier = Math.max(0.6, nextAdaptive.distractorMultiplier - 0.1);
      }
      if (this.round < 3) {
        this.scene.restart({
          round: this.round + 1,
          mistakes: this.mistakes,
          startTime: this.startTime,
          mode: this.mode,
          adaptive: nextAdaptive
        });
      } else {
        this.scene.start("ResultScene", {
          mistakes: this.mistakes,
          time: elapsed,
        });
      }
    });
  }
}