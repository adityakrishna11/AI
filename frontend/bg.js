(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "bg";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width, height, snow;

  function resize() {
    width = canvas.width = innerWidth;
    height = canvas.height = innerHeight;
    snow = Array.from({ length: Math.min(260, Math.floor(width / 5)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1 + Math.random() * 3.2,
      dx: (Math.random() - 0.5) * 0.5,
      dy: 0.45 + Math.random() * 1.25,
      alpha: 0.48 + Math.random() * 0.5
    }));
  }

  function cloud(x, y, scale) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
    ctx.beginPath();
    ctx.arc(x, y, 55 * scale, 0, Math.PI * 2);
    ctx.arc(x + 58 * scale, y - 12 * scale, 72 * scale, 0, Math.PI * 2);
    ctx.arc(x + 126 * scale, y + 3 * scale, 48 * scale, 0, Math.PI * 2);
    ctx.arc(x + 172 * scale, y + 12 * scale, 38 * scale, 0, Math.PI * 2);
    ctx.rect(x - 58 * scale, y, 230 * scale, 55 * scale);
    ctx.fill();
  }

  function pine(x, y, scale, light = false) {
    ctx.fillStyle = "#6f4d34";
    ctx.fillRect(x - 3 * scale, y - 34 * scale, 6 * scale, 34 * scale);
    ctx.fillStyle = document.body.classList.contains("traditional-christmas")
      ? (light ? "#4e9262" : "#2f7650")
      : (light ? "#72bfc4" : "#3f9da3");

    for (let i = 0; i < 4; i++) {
      const top = y - (78 - i * 18) * scale;
      const widthBottom = (26 + i * 8) * scale;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x - widthBottom, top + 38 * scale);
      ctx.lineTo(x + widthBottom, top + 38 * scale);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(255,255,255,0.82)";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(x - 18 * scale, y - 78 * scale);
    ctx.lineTo(x + 2 * scale, y - 73 * scale);
    ctx.moveTo(x - 22 * scale, y - 57 * scale);
    ctx.lineTo(x + 18 * scale, y - 49 * scale);
    ctx.moveTo(x - 28 * scale, y - 38 * scale);
    ctx.lineTo(x + 24 * scale, y - 30 * scale);
    ctx.stroke();
  }

  function cabin(x, y, scale) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(x - 24 * scale, y - 22 * scale, 48 * scale, 24 * scale);
    ctx.fillStyle = "#fff6ed";
    ctx.beginPath();
    ctx.moveTo(x - 31 * scale, y - 21 * scale);
    ctx.lineTo(x, y - 42 * scale);
    ctx.lineTo(x + 31 * scale, y - 21 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#7d332f";
    ctx.beginPath();
    ctx.moveTo(x - 26 * scale, y - 22 * scale);
    ctx.lineTo(x, y - 40 * scale);
    ctx.lineTo(x + 26 * scale, y - 22 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f4b75f";
    ctx.fillRect(x - 7 * scale, y - 14 * scale, 14 * scale, 14 * scale);
  }

  function snowman() {
    const scale = Math.min(1.25, Math.max(0.72, width / 1180));
    const x = width - 190 * scale;
    const y = height - 38 * scale;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(0, -42, 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -118, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2d2b31";
    ctx.fillRect(-38, -180, 76, 12);
    ctx.fillRect(-29, -222, 58, 48);

    ctx.fillStyle = "#f5c3a4";
    ctx.beginPath();
    ctx.arc(0, -122, 35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#263047";
    ctx.beginPath();
    ctx.arc(-12, -128, 4, 0, Math.PI * 2);
    ctx.arc(12, -128, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ef6c28";
    ctx.beginPath();
    ctx.moveTo(0, -116);
    ctx.lineTo(42, -106);
    ctx.lineTo(0, -105);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#253343";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-38, -92);
    ctx.quadraticCurveTo(-68, -62, -92, -48);
    ctx.moveTo(38, -92);
    ctx.quadraticCurveTo(68, -62, 96, -48);
    ctx.stroke();

    ctx.fillStyle = "#7d1e25";
    ctx.beginPath();
    ctx.moveTo(-42, -80);
    ctx.lineTo(42, -80);
    ctx.lineTo(32, -58);
    ctx.lineTo(-32, -58);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#263047";
    ctx.beginPath();
    ctx.arc(-12, -62, 4, 0, Math.PI * 2);
    ctx.arc(0, -55, 4, 0, Math.PI * 2);
    ctx.arc(12, -62, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#c92632";
    ctx.beginPath();
    ctx.ellipse(-96, -42, 20, 13, -0.2, 0, Math.PI * 2);
    ctx.ellipse(96, -42, 20, 13, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function draw() {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#bfe8ef");
    sky.addColorStop(0.62, "#dff5f7");
    sky.addColorStop(1, "#eef9f8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    cloud(-80, height * 0.08, 0.9);
    cloud(width * 0.18, height * 0.12, 1.15);
    cloud(width * 0.62, height * 0.03, 1.25);

    const snowbankY = height * 0.63;
    ctx.fillStyle = "#eefafa";
    ctx.beginPath();
    ctx.moveTo(0, snowbankY);
    ctx.quadraticCurveTo(width * 0.22, height * 0.48, width * 0.43, height * 0.67);
    ctx.quadraticCurveTo(width * 0.7, height * 0.52, width, height * 0.64);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    cabin(width * 0.09, height * 0.67, Math.max(0.7, width / 1800));
    cabin(width * 0.21, height * 0.69, Math.max(0.7, width / 2000));
    cabin(width * 0.88, height * 0.72, Math.max(0.7, width / 1900));

    const pinePositions = [0.12, 0.31, 0.39, 0.58, 0.68, 0.78, 0.82];
    pinePositions.forEach((position, index) => {
      pine(width * position, height * (0.68 + (index % 2) * 0.06),
        Math.max(0.55, width / 1300) * (0.72 + (index % 3) * 0.12), index % 2 === 0);
    });

    ctx.fillStyle = "#f9ffff";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.76);
    ctx.quadraticCurveTo(width * 0.22, height * 0.7, width * 0.46, height * 0.76);
    ctx.quadraticCurveTo(width * 0.72, height * 0.67, width, height * 0.74);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    snowman();

    for (const flake of snow) {
      flake.x += flake.dx;
      flake.y += flake.dy;
      if (flake.y > height + 5) {
        flake.y = -5;
        flake.x = Math.random() * width;
      }
      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) requestAnimationFrame(draw);
  }

  addEventListener("resize", resize);
  resize();
  draw();
})();
