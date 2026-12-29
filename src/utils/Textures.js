function points(...entries) {
  return entries.map(([x, y]) => ({ x, y }));
}

function drawShip(graphics) {
  graphics.fillStyle(0x2ad8ff, 0.16);
  graphics.fillPoints(
    points([32, 1], [52, 30], [42, 58], [32, 48], [22, 58], [12, 30]),
    true
  );

  graphics.fillStyle(0x0a2438, 1);
  graphics.fillPoints(points([32, 6], [44, 34], [35, 57], [32, 48], [29, 57], [20, 34]), true);

  graphics.fillStyle(0x1a6f96, 1);
  graphics.fillPoints(points([32, 16], [39, 34], [32, 50], [25, 34]), true);

  graphics.fillStyle(0x2fa8d8, 0.95);
  graphics.fillPoints(points([20, 34], [10, 47], [22, 42]), true);
  graphics.fillPoints(points([44, 34], [54, 47], [42, 42]), true);

  graphics.lineStyle(2, 0x8ff3ff, 1);
  graphics.strokePoints(points([32, 6], [44, 34], [35, 57], [32, 48], [29, 57], [20, 34]), true);

  graphics.fillStyle(0xd8fbff, 1);
  graphics.fillCircle(32, 31, 6);
  graphics.fillStyle(0xffffff, 1);
  graphics.fillCircle(32, 31, 2.5);

  graphics.fillStyle(0xffd166, 1);
  graphics.fillRect(26, 53, 5, 7);
  graphics.fillRect(33, 53, 5, 7);
  graphics.fillStyle(0xff8a3d, 0.9);
  graphics.fillRect(27, 55, 3, 4);
  graphics.fillRect(34, 55, 3, 4);
}

function drawEngineFlame(graphics) {
  graphics.fillStyle(0xff8a3d, 0.32);
  graphics.fillPoints(points([16, 0], [4, 28], [10, 46], [22, 46], [28, 28]), true);

  graphics.fillStyle(0xffd166, 0.78);
  graphics.fillPoints(points([16, 4], [8, 26], [13, 44], [19, 44], [24, 26]), true);

  graphics.fillStyle(0xffffff, 0.92);
  graphics.fillPoints(points([16, 10], [12, 28], [15, 42], [17, 42], [20, 28]), true);
}

function drawBasicEnemy(graphics) {
  graphics.fillStyle(0xff4d6d, 0.16);
  graphics.fillPoints(
    points([28, 52], [10, 22], [20, 15], [28, 26], [36, 15], [46, 22]),
    true
  );

  graphics.fillStyle(0x5a1226, 1);
  graphics.fillPoints(points([28, 52], [10, 22], [20, 15], [28, 26], [36, 15], [46, 22]), true);

  graphics.fillStyle(0xff5b7a, 1);
  graphics.fillPoints(points([28, 44], [20, 27], [28, 22], [36, 27]), true);

  graphics.fillStyle(0xffe6e6, 1);
  graphics.fillCircle(28, 28, 5);

  graphics.lineStyle(1.5, 0xffb3c4, 0.95);
  graphics.strokePoints(points([28, 52], [10, 22], [20, 15], [28, 26], [36, 15], [46, 22]), true);
}

function drawFastEnemy(graphics) {
  graphics.fillStyle(0xff4dd2, 0.18);
  graphics.fillPoints(points([22, 40], [6, 14], [16, 10], [22, 21], [28, 10], [38, 14]), true);

  graphics.fillStyle(0x4a1050, 1);
  graphics.fillPoints(points([22, 40], [6, 14], [16, 10], [22, 21], [28, 10], [38, 14]), true);

  graphics.fillStyle(0xff7bd9, 1);
  graphics.fillPoints(points([22, 35], [15, 21], [22, 18], [29, 21]), true);

  graphics.fillStyle(0xffe6fb, 1);
  graphics.fillCircle(22, 24, 4);

  graphics.lineStyle(1.5, 0xffb3f0, 0.95);
  graphics.strokePoints(points([22, 40], [6, 14], [16, 10], [22, 21], [28, 10], [38, 14]), true);
}

function drawHeavyEnemy(graphics) {
  const octagon = points(
    [48, 4], [84, 20], [92, 48], [84, 76], [48, 92], [12, 76], [4, 48], [12, 20]
  );

  graphics.fillStyle(0x9b5cff, 0.18);
  graphics.fillPoints(octagon, true);

  graphics.fillStyle(0x2a1a4a, 1);
  graphics.fillPoints(octagon, true);

  graphics.lineStyle(2, 0xb48cff, 1);
  graphics.strokePoints(octagon, true);

  const hull = points(
    [48, 20], [70, 32], [76, 58], [60, 80], [36, 80], [20, 58], [26, 32]
  );
  graphics.fillStyle(0x4b2a78, 1);
  graphics.fillPoints(hull, true);

  graphics.fillStyle(0x6a42a0, 1);
  graphics.fillRect(24, 44, 10, 6);
  graphics.fillRect(62, 44, 10, 6);
  graphics.fillRect(44, 24, 8, 18);

  graphics.fillStyle(0xd8b6ff, 1);
  graphics.fillCircle(48, 52, 13);
  graphics.fillStyle(0xffffff, 1);
  graphics.fillCircle(48, 52, 6);
}

function drawPlayerBullet(graphics) {
  graphics.fillStyle(0x3ad8ff, 0.25);
  graphics.fillRect(0, 0, 12, 40);
  graphics.fillStyle(0x66e0ff, 0.55);
  graphics.fillRect(3, 0, 6, 40);
  graphics.fillStyle(0xffffff, 0.95);
  graphics.fillRect(5, 0, 2, 40);
  graphics.fillStyle(0xffffff, 1);
  graphics.fillRect(5, 0, 2, 4);
}

function drawEnemyBullet(graphics) {
  graphics.fillStyle(0xff4d6d, 0.24);
  graphics.fillCircle(16, 16, 15);
  graphics.fillStyle(0xff8a3d, 0.58);
  graphics.fillCircle(16, 16, 10);
  graphics.fillStyle(0xffd166, 0.92);
  graphics.fillCircle(16, 16, 6);
  graphics.fillStyle(0xffffff, 1);
  graphics.fillCircle(16, 16, 2.5);
}

function drawStar(graphics) {
  graphics.fillStyle(0xffffff, 0.28);
  graphics.fillCircle(4, 4, 3.6);
  graphics.fillStyle(0xffffff, 1);
  graphics.fillCircle(4, 4, 1.8);
}

function drawSpaceBackground(scene) {
  const texture = scene.textures.createCanvas('space-bg', 1280, 720);
  const ctx = texture.getContext();

  ctx.fillStyle = '#030514';
  ctx.fillRect(0, 0, 1280, 720);

  const nebula = (x, y, radius, color, midColor) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.45, midColor);
    gradient.addColorStop(1, 'rgba(3,5,20,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
  };

  nebula(250, 150, 520, 'rgba(74,52,170,0.65)', 'rgba(74,52,170,0.22)');
  nebula(980, 250, 620, 'rgba(20,95,190,0.5)', 'rgba(20,95,190,0.2)');
  nebula(690, 640, 540, 'rgba(110,35,150,0.45)', 'rgba(110,35,150,0.18)');

  for (let index = 0; index < 240; index += 1) {
    const x = Math.random() * 1280;
    const y = Math.random() * 720;
    const radius = Math.random() * 1.4 + 0.4;
    const alpha = Math.random() * 0.6 + 0.15;
    const tint = Math.random();
    ctx.fillStyle =
      tint > 0.85
        ? `rgba(190,160,255,${alpha})`
        : tint > 0.6
          ? `rgba(150,210,255,${alpha})`
          : `rgba(220,240,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  texture.refresh();
}

function drawHudPanel(scene) {
  const texture = scene.textures.createCanvas('hud-panel', 1280, 84);
  const ctx = texture.getContext();

  const gradient = ctx.createLinearGradient(0, 0, 0, 84);
  gradient.addColorStop(0, 'rgba(4,12,26,0.94)');
  gradient.addColorStop(0.72, 'rgba(4,12,26,0.78)');
  gradient.addColorStop(1, 'rgba(4,12,26,0.5)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 84);

  const lineGradient = ctx.createLinearGradient(0, 80, 1280, 80);
  lineGradient.addColorStop(0, 'rgba(70,220,255,0.1)');
  lineGradient.addColorStop(0.5, 'rgba(110,180,255,0.85)');
  lineGradient.addColorStop(1, 'rgba(190,120,255,0.1)');
  ctx.fillStyle = lineGradient;
  ctx.fillRect(0, 82, 1280, 2);

  ctx.fillStyle = 'rgba(140,220,255,0.22)';
  ctx.fillRect(0, 0, 1280, 1);

  ctx.fillStyle = 'rgba(140,200,255,0.035)';
  for (let y = 0; y < 84; y += 3) ctx.fillRect(0, y, 1280, 1);

  texture.refresh();
}

function createTextures(scene) {
  const graphics = scene.make.graphics({ x: 0, y: 0, add: false });

  drawShip(graphics);
  graphics.generateTexture('player-ship', 64, 64);
  graphics.clear();

  drawEngineFlame(graphics);
  graphics.generateTexture('engine-flame', 32, 48);
  graphics.clear();

  drawBasicEnemy(graphics);
  graphics.generateTexture('enemy-basic', 56, 56);
  graphics.clear();

  drawFastEnemy(graphics);
  graphics.generateTexture('enemy-fast', 44, 44);
  graphics.clear();

  drawHeavyEnemy(graphics);
  graphics.generateTexture('enemy-heavy', 96, 96);
  graphics.clear();

  drawPlayerBullet(graphics);
  graphics.generateTexture('player-bullet', 12, 40);
  graphics.clear();

  drawEnemyBullet(graphics);
  graphics.generateTexture('enemy-bullet', 32, 32);
  graphics.clear();

  drawStar(graphics);
  graphics.generateTexture('star', 8, 8);
  graphics.destroy();

  drawSpaceBackground(scene);
  drawHudPanel(scene);

  const spark = scene.textures.createCanvas('spark', 64, 64);
  const ctx = spark.getContext();
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.22, 'rgba(255,245,200,0.95)');
  gradient.addColorStop(0.48, 'rgba(255,170,80,0.55)');
  gradient.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  spark.refresh();
}

export function ensureTextures(scene) {
  if (scene.textures.exists('player-ship')) return;
  createTextures(scene);
}