// ゲームオーバー画面

class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  init(data) {
    this.finalScore = data.score ?? 0;
  }

  create() {
    this.add
      .text(200, 220, 'ゲームオーバー', {
        fontSize: '32px',
        color: '#c0392b',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(200, 300, 'スコア: ' + this.finalScore, {
        fontSize: '28px',
        color: '#333333',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(200, 360, 'クリックでスタートに戻る', {
        fontSize: '18px',
        color: '#555555',
      })
      .setOrigin(0.5);

    this.input.once('pointerdown', () => this.scene.start('Start'));
  }
}
