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

class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    const box = {
      left: 60,
      right: 340,
      top: 150,
      bottom: 540,
      wall: 12
    };

    this.radius = 25;
    this.lineY = 190;
    this.balls = [];
    this.isOver = false;

    const g = this.add.graphics();
    g.fillStyle("#e74c3c", 1);
    g.fillRect(box.left - box.wall, box.top, box.wall, box.bottom - box.top);

    g.fillStyle("#2ecc71", 1);
    g.fillRect(box.right, box.top, box.wall, box.bottom - box.top);

    g.fillStyle("#3498db", 1);
    g.fillRect(box.left - box.wall, box.bottom, box.right - box.left + box.wall * 2, box.wall);

    g.lineStyle(2, "#c0392b", 0.8);
    g.beginPath();
    g.moveTo(box.left, this.lineY);
    g.lineTo(box.right, this.lineY);
    g.strokePath();

    const wallH = box.bottom - box.top;
    const wallCY = (box.top + box.bottom) / 2;
    this.matter.add.rectangle(box.left - box.wall / 2, wallCY, box.wall, wallH, { isStatic: true });
    this.matter.add.rectangle(box.right + box.wall / 2, wallCY, box.wall, wallH, { isStatic: true });
    const floorW = box.right - box.left + box.wall * 2;
    this.matter.add.rectangle((box.left + box.right) / 2, box.bottom + box.wall / 2, floorW, box.wall, { isStatic: true });

    this.input.on('pointerdown', (pointer) => {
      if (this.isOver) return;

      const dropY = 100;

      // 箱の内側からはみ出さないよう X を制限する
      const x = Phaser.Math.Clamp(pointer.x, box.left + this.radius, box.right - this.radius);

      const ball = this.add.circle(x, dropY, this.radius, "#333333");

      this.matter.add.gameObject(ball, {
        shape: {
          type: 'circle',
          radius: this.radius
        },
        restitution: 0.2, // 跳ね返りの強さ（0=跳ねない 〜 1=よく跳ねる）
      });

      this.balls.push(ball);
    });
  }

  update(time, delta) {
    if (this.isOver) return;

    // 落下中は速いので、止まって線を超え続けたときだけゲームオーバー（誤検出を防ぐ）
    for (const ball of this.balls) {
      if (!ball.body) continue;
      const isSlow = ball.body.speed < 1;
      const top = ball.y - this.radius;
      if (!isSlow || top >= this.lineY) {
        ball.overLineTime = 0;
        continue;
      }
      ball.overLineTime = (ball.overLineTime ?? 0) + delta;
      if (ball.overLineTime > 1000) {
        this.isOver = true;
        this.scene.start('GameOver');
        return;
      }
    }
  }
}

class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create() {
    this.add
      .text(200, 240, 'ゲームオーバー', {
        fontSize: '32px',
        color: '#c0392b',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(200, 320, 'クリックでスタートに戻る', {
        fontSize: '18px',
        color: '#555555',
      })
      .setOrigin(0.5);

    this.input.once('pointerdown', () => this.scene.start('Start'));
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: 400,
  height: 600,
  backgroundColor: '#fdf6e3',
  physics: {
    default: 'matter',
    matter: { gravity: { y: 1 } },
  },
  scene: [StartScene, GameScene, GameOverScene],
});
