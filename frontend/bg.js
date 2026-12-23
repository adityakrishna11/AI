(() => {
  const cv = document.createElement("canvas");
  cv.id = "bg";
  document.body.prepend(cv);
  const c = cv.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, flakes;

  function setup() {
    W = cv.width = innerWidth;
    H = cv.height = innerHeight;
    flakes = Array.from({ length: Math.min(200, Math.floor(W / 8)) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1 + Math.random() * 2.5,
      v: 20 + Math.random() * 40
    }));
  }

  function dot(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  function line(x1, y1, x2, y2) {
    c.strokeStyle = "#78350f";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  }

  function snowman(t) {
    const s = Math.min(1.4, W / 500);
    c.save();
    c.translate(20 * s, H - 20);
    c.scale(s, s);

    dot(60, -32, 34, "#fff");
    dot(60, -78, 24, "#fff");

    const wave = Math.sin(t * 3) * 14;
    line(38, -42, 6, -64 + wave);
    line(82, -42, 114, -52);

    dot(52, -84, 3, "#000");
    dot(68, -84, 3, "#000");

    c.fillStyle = "#f97316";
    c.beginPath();
    c.moveTo(60, -79);
    c.lineTo(84, -74);
    c.lineTo(60, -72);
    c.fill();

    c.fillStyle = "#dc2626";
    c.fillRect(39, -62, 42, 8);
    c.fillRect(42, -103, 36, 7);
    c.fillRect(48, -126, 24, 24);
    c.restore();
  }

  function draw(ms = 0) {
    const t = ms / 1000;
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0f172a");
    sky.addColorStop(1, "#3b6fb6");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);

    c.fillStyle = "#e2e8f0";
    c.fillRect(0, H - 30, W, 30);
    snowman(t);

    flakes.forEach(f => {
      const y = (f.y + t * f.v) % H;
      dot(f.x + Math.sin(t + f.y) * 10, y, f.r, "rgba(255,255,255,0.9)");
    });

    if (!still) requestAnimationFrame(draw);
  }

  addEventListener("resize", () => { setup(); if (still) draw(); });
  setup();
  draw();
})();
