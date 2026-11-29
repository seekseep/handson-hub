new Phaser.Game({
  type: Phaser.AUTO,
  width: 400,
  height: 600,
  backgroundColor: '#fdf6e3',
  scene: {
    create: function () {
      this.add.circle(200, 300, 30, "#333333");
    }
  },
});
