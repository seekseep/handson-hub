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
      const radius = 30;

      const ball = this.add.circle(200, 100, radius, "#333333");

      this.matter.add.gameObject(ball, {
        shape: {
          type: 'circle',
          radius: radius
        },
      });
    }
  },
});
