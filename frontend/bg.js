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
    particles = Array.from({ length: Math.min(160, Math.floor(width / 8)) }, () => ({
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
      if (particle.y > height + 4) particle.y = -4;
      if (particle.y > height - 38) particle.alpha *= 0.995;
      if (particle.x < -4) particle.x = width + 4;
      if (particle.x > width + 4) particle.x = -4;

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${particle.alpha})`;
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) requestAnimationFrame(draw);
  }

  addEventListener("resize", resize);
  resize();
  draw();
})();
