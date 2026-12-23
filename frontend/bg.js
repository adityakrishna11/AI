(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "bg";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width, height, particles;

  function resize() {
    width = canvas.width = innerWidth;
    height = canvas.height = innerHeight;
    particles = Array.from({ length: Math.min(220, Math.floor(width / 7)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1 + Math.random() * 2.8,
      dx: (Math.random() - 0.5) * 0.45,
      dy: 0.35 + Math.random() * 1.1,
      alpha: 0.55 + Math.random() * 0.45
    }));
  }

  function draw() {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#07182a");
    gradient.addColorStop(0.55, "#102c46");
    gradient.addColorStop(1, "#061722");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    for (const particle of particles) {
      particle.x += particle.dx;
      particle.y += particle.dy;
      if (particle.y > height + 4) {
        particle.y = -4;
        particle.alpha = 0.55 + Math.random() * 0.45;
      }
      if (particle.x < -4) particle.x = width + 4;
      if (particle.x > width + 4) particle.x = -4;

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${particle.alpha})`;
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const scale = Math.min(1.15, Math.max(0.72, width / 1500));
    const santaX = width - 118 * scale;
    const santaY = height - 112 * scale;
    ctx.save();
    ctx.translate(santaX, santaY);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#c92632";
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-28, -20);
    ctx.quadraticCurveTo(-35, -70, 18, -62);
    ctx.quadraticCurveTo(42, -42, 28, -18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fffaf2";
    ctx.beginPath();
    ctx.arc(0, 3, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-30, -28);
    ctx.quadraticCurveTo(-20, -70, 18, -63);
    ctx.quadraticCurveTo(44, -48, 30, -22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f4c9b0";
    ctx.beginPath();
    ctx.arc(0, -28, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(0, -7, 27, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(-7, -31, 2, 0, Math.PI * 2);
    ctx.arc(7, -31, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = "rgba(235, 244, 250, 0.72)";
    ctx.fillRect(0, height - 24, width, 24);

    const snowmanScale = Math.min(1.05, Math.max(0.68, width / 1500));
    const snowmanX = 92 * snowmanScale;
    const snowmanY = height - 20 * snowmanScale;
    ctx.save();
    ctx.translate(snowmanX, snowmanY);
    ctx.scale(snowmanScale, snowmanScale);

    ctx.fillStyle = "#f5f8fc";
    ctx.beginPath();
    ctx.arc(0, -38, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -82, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#c92632";
    ctx.fillRect(-23, -112, 46, 7);
    ctx.fillRect(-16, -137, 32, 25);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(-18, -137, 36, 5);

    ctx.fillStyle = "#172033";
    ctx.beginPath();
    ctx.arc(-7, -86, 2.2, 0, Math.PI * 2);
    ctx.arc(7, -86, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.lineTo(18, -72);
    ctx.lineTo(0, -69);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#5d4037";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-18, -55);
    ctx.lineTo(-48, -70);
    ctx.moveTo(18, -55);
    ctx.lineTo(48, -72);
    ctx.stroke();

    ctx.restore();

    if (!reducedMotion) requestAnimationFrame(draw);
  }

  addEventListener("resize", resize);
  resize();
  draw();
})();
