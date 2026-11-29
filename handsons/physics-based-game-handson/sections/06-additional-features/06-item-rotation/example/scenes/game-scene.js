// ゲーム本編

// twemoji のコードポイント名（段階が上がるほど後ろのフルーツ）
const FRUITS = ['1f352', '1f353', '1f347', '1f34a', '1f34e', '1f350', '1f349'];

// フルーツを回す速さ。正の値で時計回り。0.004 で約26秒に1回転
const SPIN = 0.004;

class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  preload() {
    FRUITS.forEach((cp, i) => this.load.image('fruit' + i, 'assets/' + cp + '.png'));
    this.load.audio('merge', 'assets/merge.wav');
    this.load.audio('drop', 'assets/drop.wav');
    this.load.audio('bgm', 'assets/bgm.wav');
  }

  create() {
    const box = {
      left: 60,
      right: 340,
      top: 150,
      bottom: 540,
      wall: 12
    };

    this.lineY = 190;
    this.balls = [];
    this.pendingRemoval = new Set();
    this.pendingMerge = [];
    this.isOver = false;
    this.score = 0;

    // 未設定なら ON 扱い
    this.sfxOn = localStorage.getItem('suika-sfx') !== 'off';
    this.bgmOn = localStorage.getItem('suika-bgm') !== 'off';

    const g = this.add.graphics();
    g.fillStyle(0xe74c3c, 1);
    g.fillRect(box.left - box.wall, box.top, box.wall, box.bottom - box.top);

    g.fillStyle(0x2ecc71, 1);
    g.fillRect(box.right, box.top, box.wall, box.bottom - box.top);

    g.fillStyle(0x3498db, 1);
    g.fillRect(box.left - box.wall, box.bottom, box.right - box.left + box.wall * 2, box.wall);

    g.lineStyle(2, 0xc0392b, 0.8);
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

    // シーンを抜けるとき止める
    this.bgm = this.sound.add('bgm', { loop: true, volume: 0.4 });
    if (this.bgmOn) this.bgm.play();
    this.events.once('shutdown', () => this.bgm.stop());

    this.scoreText = this.add.text(16, 16, 'スコア: 0', {
      fontSize: '24px',
      color: '#333333',
      fontStyle: 'bold',
    });

    this.input.on('pointerdown', (pointer) => {
      if (this.isOver) return;

      const dropY = 100;

      // 落とすフルーツは下から3段階（grade 0〜2）の中からランダムに選ぶ
      const grade = Phaser.Math.Between(0, 2);

      // 箱の内側からはみ出さないよう X を制限する。半径は段階で変わる
      const radius = 20 + grade * 10;
      const x = Phaser.Math.Clamp(pointer.x, box.left + radius, box.right - radius);

      const ball = this.spawnBall(x, dropY, grade);
      this.balls.push(ball);
      if (this.sfxOn) this.sound.play('drop');
    });

    this.matter.world.on('collisionstart', (event) => {
      for (const pair of event.pairs) {
        const ballA = pair.bodyA.gameObject;
        const ballB = pair.bodyB.gameObject;
        if (!ballA || !ballB) continue;
        if (this.pendingRemoval.has(ballA) || this.pendingRemoval.has(ballB)) continue;
        // 同じ段階どうしだけ合体する（違う大きさはぶつかるだけ）
        if (ballA.grade !== ballB.grade) continue;

        this.pendingRemoval.add(ballA);
        this.pendingRemoval.add(ballB);
        const newGrade = ballA.grade + 1;
        this.pendingMerge.push({
          x: (ballA.x + ballB.x) / 2,
          y: (ballA.y + ballB.y) / 2,
          grade: newGrade,
        });

        this.score += newGrade * 10;
        this.scoreText.setText('スコア: ' + this.score);
        if (this.sfxOn) this.sound.play('merge');
      }
    });
  }

  spawnBall(x, y, grade) {
    const radius = 20 + grade * 10;
    const key = 'fruit' + Phaser.Math.Clamp(grade, 0, FRUITS.length - 1);

    const ball = this.add.image(x, y, key);
    ball.setDisplaySize(radius * 2, radius * 2);
    ball.grade = grade;
    ball.radius = radius; // 線の判定などで使うので半径を持たせておく
    this.matter.add.gameObject(ball, {
      shape: {
        type: 'circle',
        radius: radius
      },
      restitution: 0.2, // 跳ね返りの強さ（0=跳ねない 〜 1=よく跳ねる）
    });
    return ball;
  }

  update(time, delta) {
    if (this.pendingRemoval.size > 0) {
      for (const ball of this.pendingRemoval) {
        Phaser.Utils.Array.Remove(this.balls, ball);
        ball.destroy();
      }
      this.pendingRemoval.clear();
    }

    if (this.pendingMerge.length > 0) {
      for (const m of this.pendingMerge) {
        const ball = this.spawnBall(m.x, m.y, m.grade);
        this.balls.push(ball);
      }
      this.pendingMerge.length = 0;
    }

    // 毎フレーム回転の速さを入れ直して、ゆっくり時計回りに回し続ける。
    // ぶつかって回転が止められても次のフレームで戻るので、山全体がじわじわ動く
    for (const ball of this.balls) {
      if (!ball.body) continue;
      ball.setAngularVelocity(SPIN);
    }

    if (this.isOver) return;

    // 落下中は速いので、止まって線を超え続けたときだけゲームオーバー（誤検出を防ぐ）
    for (const ball of this.balls) {
      if (!ball.body) continue;
      const isSlow = ball.body.speed < 1;
      const top = ball.y - ball.radius;
      if (!isSlow || top >= this.lineY) {
        ball.overLineTime = 0;
        continue;
      }
      ball.overLineTime = (ball.overLineTime ?? 0) + delta;
      if (ball.overLineTime > 1000) {
        this.isOver = true;
        this.scene.start('GameOver', { score: this.score });
        return;
      }
    }
  }
}
