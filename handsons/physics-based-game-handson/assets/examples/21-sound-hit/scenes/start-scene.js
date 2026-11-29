// スタート画面

class StartScene extends Phaser.Scene {
  constructor() {
    super('Start');
  }

  create() {
    this.add
      .text(200, 220, 'スイカゲーム風', {
        fontSize: '32px',
        color: '#8b5a2b',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const startText = this.add
      .text(200, 340, '▶ スタート', {
        fontSize: '28px',
        color: '#ffffff',
        backgroundColor: '#e08e3c',
        padding: { x: 24, y: 12 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    startText.on('pointerdown', () => this.scene.start('Game'));
  }
}
