(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "bg";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width, height, snow, stars;

  function resize() {
    width = canvas.width = innerWidth;
    height = canvas.height = innerHeight;
    snow = Array.from({ length: Math.min(90, Math.floor(width / 12)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.6 + Math.random() * 1.5,
      dx: (Math.random() - 0.5) * 0.12,
      dy: 0.12 + Math.random() * 0.28,
      alpha: 0.18 + Math.random() * 0.34
    }));
    stars = Array.from({ length: Math.min(38, Math.floor(width / 34)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.72,
      radius: 0.35 + Math.random() * 0.75,
      alpha: 0.12 + Math.random() * 0.28
    }));
  }

  function draw() {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#081827");
    gradient.addColorStop(0.48, "#0b2230");
    gradient.addColorStop(1, "#102d22");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    for (const star of stars) {
      ctx.fillStyle = `rgba(220, 236, 226, ${star.alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const flake of snow) {
      flake.x += flake.dx;
      flake.y += flake.dy;
      if (flake.y > height + 4) {
        flake.y = -4;
        flake.x = Math.random() * width;
      }
      if (flake.x < -4) flake.x = width + 4;
      if (flake.x > width + 4) flake.x = -4;

      ctx.fillStyle = `rgba(225, 236, 232, ${flake.alpha})`;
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
