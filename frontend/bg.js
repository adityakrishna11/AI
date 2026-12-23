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
