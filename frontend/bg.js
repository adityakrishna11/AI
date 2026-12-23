(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "bg";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width, height, twinkles;

  function resize() {
    width = canvas.width = innerWidth;
    height = canvas.height = innerHeight;
    twinkles = Array.from({ length: 75 }, (_, i) => ({
      x: 0,
      y: 0,
      phase: i * 0.73,
      alpha: 0.4 + Math.random() * 0.6
    }));
  }

  function roundRect(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function drawWreath(x, y, radius) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "#31583a";
    ctx.lineWidth = radius * 0.34;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#557b48";
    ctx.lineWidth = radius * 0.1;
    for (let i = 0; i < 18; i++) {
      const angle = i / 18 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * radius * 0.52, Math.sin(angle) * radius * 0.52);
      ctx.lineTo(Math.cos(angle) * radius * 0.94, Math.sin(angle) * radius * 0.94);
      ctx.stroke();
    }

    ctx.fillStyle = "#b63a3d";
    for (let i = 0; i < 10; i++) {
      const angle = i / 10 * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * radius * 0.72, Math.sin(angle) * radius * 0.72,
        radius * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStocking(x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#f4eee5";
    ctx.fillRect(-4, -52, 34, 15);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-2, -38);
    ctx.quadraticCurveTo(-9, 5, 18, 20);
    ctx.quadraticCurveTo(42, 34, 48, 8);
    ctx.quadraticCurveTo(43, -10, 25, -38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCandle(x, y, scale, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#eee1bc";
    ctx.fillRect(-5, -30, 10, 30);
    ctx.fillStyle = "#fff4b0";
    ctx.beginPath();
    ctx.moveTo(0, -38 + Math.sin(time * 5 + x) * 2);
    ctx.quadraticCurveTo(8, -28, 0, -20);
    ctx.quadraticCurveTo(-8, -28, 0, -38);
    ctx.fill();
    ctx.restore();
  }

  function drawPine(x, y, scale, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#5d3a28";
    ctx.fillRect(-10, -24, 20, 24);

    for (let i = 0; i < 11; i++) {
      const top = -260 + i * 22;
      const half = 18 + i * 7;
      ctx.fillStyle = i % 2 ? "#1f4d39" : "#285e43";
      ctx.beginPath();
      ctx.moveTo(0, top);
      ctx.lineTo(-half, top + 62);
      ctx.quadraticCurveTo(0, top + 48, half, top + 62);
      ctx.closePath();
      ctx.fill();
    }

    const colors = ["#c74745", "#d9b45d", "#b6202b", "#e7dfc5"];
    for (let i = 0; i < 42; i++) {
      const row = i % 10;
      const column = Math.floor(i / 10);
      const ballX = -78 + row * 17 + (column % 2) * 8;
      const ballY = -238 + column * 26 + row * 3;
      if (ballX < -95 || ballX > 95 || ballY > -28) continue;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(ballX, ballY, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "#c3a15e";
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-70 + i * 30, -238 + i * 20);
      ctx.quadraticCurveTo(0, -185 + i * 31, 78 - i * 24, -200 + i * 35);
      ctx.stroke();
    }

    ctx.fillStyle = "#dcb75d";
    ctx.beginPath();
    ctx.moveTo(0, -278);
    ctx.lineTo(12, -258);
    ctx.lineTo(0, -263);
    ctx.lineTo(-12, -258);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function gift(x, y, w, h, color, ribbon) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = ribbon;
    ctx.fillRect(x + w * 0.42, y - h, w * 0.16, h);
    ctx.fillRect(x, y - h * 0.68, w, h * 0.14);
  }

  function draw(time) {
    const wall = ctx.createLinearGradient(0, 0, width, height);
    wall.addColorStop(0, "#191714");
    wall.addColorStop(0.5, "#32231c");
    wall.addColorStop(1, "#171a17");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, width, height);

    const panelWidth = width / 7;
    ctx.strokeStyle = "rgba(206, 174, 134, 0.16)";
    ctx.lineWidth = 3;
    for (let x = panelWidth; x < width; x += panelWidth) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height * 0.67);
      ctx.stroke();
    }

    drawWreath(width * 0.34, height * 0.21, Math.min(82, width * 0.065));

    const mantleY = height * 0.62;
    ctx.fillStyle = "#4a3428";
    ctx.fillRect(width * 0.06, mantleY - 28, width * 0.48, 30);
    ctx.fillStyle = "#2b211c";
    ctx.fillRect(width * 0.04, mantleY + 2, width * 0.52, height * 0.07);

    const fireplaceX = width * 0.16;
    const fireplaceW = width * 0.28;
    const fireplaceY = mantleY + 5;
    ctx.fillStyle = "#b7a18a";
    ctx.fillRect(fireplaceX, fireplaceY, fireplaceW, height * 0.26);
    ctx.fillStyle = "#241a16";
    ctx.beginPath();
    ctx.roundRect(fireplaceX + fireplaceW * 0.13, fireplaceY + height * 0.06,
      fireplaceW * 0.74, height * 0.20, 45);
    ctx.fill();

    const glow = ctx.createRadialGradient(
      fireplaceX + fireplaceW * 0.5, fireplaceY + height * 0.16,
      10, fireplaceX + fireplaceW * 0.5, fireplaceY + height * 0.16,
      fireplaceW * 0.42
    );
    glow.addColorStop(0, "rgba(255, 180, 70, 0.45)");
    glow.addColorStop(1, "rgba(255, 120, 40, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(fireplaceX - 100, fireplaceY - 30, fireplaceW + 200, height * 0.34);

    drawStocking(width * 0.15, mantleY - 5, 0.9, "#b62d35");
    drawStocking(width * 0.27, mantleY - 5, 0.9, "#9f2931");

    drawCandle(width * 0.12, mantleY - 28, 0.7, time);
    drawCandle(width * 0.20, mantleY - 28, 0.7, time);
    drawCandle(width * 0.38, mantleY - 28, 0.7, time);
    drawCandle(width * 0.46, mantleY - 28, 0.7, time);

    const floorGradient = ctx.createLinearGradient(0, height * 0.75, 0, height);
    floorGradient.addColorStop(0, "#6a422d");
    floorGradient.addColorStop(1, "#3e2a20");
    ctx.fillStyle = floorGradient;
    ctx.fillRect(0, height * 0.75, width, height * 0.25);

    drawPine(width * 0.68, height * 0.76, Math.min(1.25, Math.max(0.72, width / 1200)), time);

    gift(width * 0.52, height * 0.92, width * 0.10, height * 0.08, "#b62d35", "#dcb75d");
    gift(width * 0.61, height * 0.94, width * 0.08, height * 0.06, "#d7bf7b", "#9e2b32");
    gift(width * 0.72, height * 0.92, width * 0.12, height * 0.09, "#8f3034", "#d8c18b");
    gift(width * 0.84, height * 0.94, width * 0.08, height * 0.07, "#c5ad75", "#a92b32");

    roundRect(width * 0.06, height * 0.82, width * 0.36, height * 0.12, 30, "#283028");
    roundRect(width * 0.02, height * 0.90, width * 0.43, height * 0.10, 20, "#6f2027");

    ctx.fillStyle = "rgba(255, 232, 168, 0.14)";
    for (let i = 0; i < 18; i++) {
      const x = width * 0.48 + (i % 6) * 28;
      const y = height * 0.30 + Math.floor(i / 6) * 42;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + Math.sin(time * 2 + i), 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) requestAnimationFrame(draw);
  }

  addEventListener("resize", resize);
  resize();
  draw();
})();
