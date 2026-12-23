(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "bg";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width, height, particles, stars;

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
    stars = Array.from({ length: Math.min(70, Math.floor(width / 20)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.72,
      radius: 0.5 + Math.random() * 1.2,
      alpha: 0.25 + Math.random() * 0.55
    }));
  }

  function drawMoon() {
    const moonX = width * 0.78;
    const moonY = height * 0.16;
    const moonRadius = Math.min(46, Math.max(28, width * 0.035));

    const glow = ctx.createRadialGradient(moonX, moonY, moonRadius * 0.25, moonX, moonY, moonRadius * 2.6);
    glow.addColorStop(0, "rgba(255, 248, 215, 0.28)");
    glow.addColorStop(1, "rgba(255, 248, 215, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius * 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff9dc";
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMountain(x, baseY, peakX, peakY, endX, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(peakX, peakY);
    ctx.lineTo(endX, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(225, 236, 242, 0.78)";
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX - (peakX - x) * 0.25, peakY + (baseY - peakY) * 0.32);
    ctx.lineTo(peakX - (peakX - x) * 0.08, peakY + (baseY - peakY) * 0.22);
    ctx.lineTo(peakX + (endX - peakX) * 0.14, peakY + (baseY - peakY) * 0.28);
    ctx.lineTo(endX, baseY);
    ctx.closePath();
    ctx.fill();
  }

  function drawPine(x, baseY, size) {
    ctx.fillStyle = "#3f3028";
    ctx.fillRect(x - size * 0.06, baseY - size * 0.42, size * 0.12, size * 0.42);

    ctx.fillStyle = "#1b4d3f";
    for (let level = 0; level < 3; level++) {
      const levelY = baseY - size + level * size * 0.24;
      const levelWidth = size * (0.24 + level * 0.09);
      ctx.beginPath();
      ctx.moveTo(x, levelY);
      ctx.lineTo(x - levelWidth, levelY + size * 0.34);
      ctx.lineTo(x + levelWidth, levelY + size * 0.34);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(225, 239, 238, 0.82)";
      ctx.beginPath();
      ctx.moveTo(x, levelY);
      ctx.lineTo(x - levelWidth * 0.55, levelY + size * 0.09);
      ctx.lineTo(x - levelWidth * 0.18, levelY + size * 0.12);
      ctx.lineTo(x, levelY + size * 0.03);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#1b4d3f";
    }
  }

  function draw() {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    if (document.body.classList.contains("carry-stories-theme")) {
      gradient.addColorStop(0, "#24182f");
      gradient.addColorStop(0.55, "#4b2d4b");
      gradient.addColorStop(1, "#1d3440");
    } else {
      gradient.addColorStop(0, "#07182a");
      gradient.addColorStop(0.55, "#102c46");
      gradient.addColorStop(1, "#061722");
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    for (const star of stars) {
      ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!document.body.classList.contains("carry-stories-theme")) {
      drawMoon();
    }

    drawMountain(-width * 0.12, height * 0.72, width * 0.13, height * 0.38, width * 0.38, "#1a3d55");
    drawMountain(width * 0.22, height * 0.72, width * 0.52, height * 0.34, width * 0.78, "#224960");
    drawMountain(width * 0.58, height * 0.72, width * 0.82, height * 0.42, width * 1.12, "#17384d");

    const groundY = height - 24;
    ctx.fillStyle = "rgba(8, 32, 43, 0.42)";
    ctx.beginPath();
    ctx.moveTo(0, groundY - 42);
    ctx.quadraticCurveTo(width * 0.22, groundY - 68, width * 0.44, groundY - 38);
    ctx.quadraticCurveTo(width * 0.72, groundY - 70, width, groundY - 35);
    ctx.lineTo(width, groundY);
    ctx.lineTo(0, groundY);
    ctx.closePath();
    ctx.fill();

    const pineCount = Math.max(5, Math.floor(width / 230));
    for (let i = 0; i < pineCount; i++) {
      const pineX = (i + 0.4) * width / pineCount;
      const pineSize = Math.min(155, Math.max(95, width * 0.09)) * (0.82 + (i % 3) * 0.09);
      drawPine(pineX, groundY - 8, pineSize);
    }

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
