export class ResultScene extends Phaser.Scene {
  constructor() {
    super("ResultScene");
  }
  init(data) {
    this.mistakes = data.mistakes;
    this.time = data.time;
  }
  create() {
    const stars =
      this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    this.add.text(640, 250, "PUZZLE COMPLETE", {
      fontSize: 42,
      color: "#ffffff",
    }).setOrigin(0.5);
    this.add.text(640, 320, `Mistakes: ${this.mistakes}`, {
      fontSize: 26,
    }).setOrigin(0.5);
    this.add.text(640, 360, `Time: ${this.time}s`, {
      fontSize: 26,
    }).setOrigin(0.5);
    this.add.text(640, 420, `Stars: ${"★".repeat(stars)}`, {
      fontSize: 36,
      color: "#ffd700",
    }).setOrigin(0.5);
  }
}