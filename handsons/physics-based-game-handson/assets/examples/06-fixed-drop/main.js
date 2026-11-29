new Phaser.Game({
  type: Phaser.AUTO,
  width: 400,
  height: 600,
  backgroundColor: '#fdf6e3',
  physics: {
    default: 'matter',
    matter: { gravity: { y: 1 } },
  },
  scene: {
    create: function () {
      const box = {
        left: 60,
        right: 340,
        top: 150,
        bottom: 540,
        wall: 12
      };

      const g = this.add.graphics();
      g.fillStyle("#e74c3c", 1);
      g.fillRect(box.left - box.wall, box.top, box.wall, box.bottom - box.top);

      g.fillStyle("#2ecc71", 1);
      g.fillRect(box.right, box.top, box.wall, box.bottom - box.top);

      g.fillStyle("#3498db", 1);
      g.fillRect(box.left - box.wall, box.bottom, box.right - box.left + box.wall * 2, box.wall);

      const wallH = box.bottom - box.top;
      const wallCY = (box.top + box.bottom) / 2;
      this.matter.add.rectangle(box.left - box.wall / 2, wallCY, box.wall, wallH, { isStatic: true });
      this.matter.add.rectangle(box.right + box.wall / 2, wallCY, box.wall, wallH, { isStatic: true });
      const floorW = box.right - box.left + box.wall * 2;
      this.matter.add.rectangle((box.left + box.right) / 2, box.bottom + box.wall / 2, floorW, box.wall, { isStatic: true });

      this.input.on('pointerdown', (pointer) => {
        const radius = 25;
        const dropY = 100;

        // 箱の内側からはみ出さないよう X を制限する
        const x = Phaser.Math.Clamp(pointer.x, box.left + radius, box.right - radius);

        const ball = this.add.circle(x, dropY, radius, "#333333");

        this.matter.add.gameObject(ball, {
          shape: {
            type: 'circle',
            radius: radius
          },
          restitution: 0.2, // 跳ね返りの強さ（0=跳ねない 〜 1=よく跳ねる）
        });
      });
    }
  },
});
