export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create() {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode') === 'advanced' ? 'advanced' : 'simple';

    this.scene.start("GameScene", {
      round: 1,
      mistakes: 0,
      startTime: performance.now(),
      mode,
    });
  }
}
