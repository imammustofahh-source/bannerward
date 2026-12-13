// BANNERWARD particles: clash sparks, rout dust, banner motes, keg fire,
// shrine light. Pure canvas, pooled array, updated once per frame.

const particles = [];
const MAX = 420;

export function spawn(x, y, kind, n = 12) {
  const styles = {
    spark: { color: '#ffd60a', speed: 2.6, life: 26, size: 2.4, grav: 0.05 },
    dust: { color: '#c9b896', speed: 1.4, life: 44, size: 3.2, grav: -0.01 },
    mote: { color: '#ffe8b0', speed: 0.5, life: 80, size: 2.0, grav: -0.02 },
    fire: { color: '#ff7b33', speed: 3.2, life: 34, size: 3.6, grav: -0.06 },
    heal: { color: '#8aff80', speed: 0.8, life: 52, size: 2.6, grav: -0.04 },
    rout: { color: '#adb5bd', speed: 2.0, life: 40, size: 2.8, grav: 0.01 },
  };
  const s = styles[kind] || styles.spark;
  for (let i = 0; i < n && particles.length < MAX; i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = s.speed * (0.35 + Math.random());
    particles.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 0.6,
      life: s.life * (0.6 + Math.random() * 0.7),
      maxLife: s.life,
      size: s.size * (0.6 + Math.random()),
      color: s.color,
      grav: s.grav,
    });
  }
}

export function burstAtTile(tileX, tileY, kind, layout, n = 14) {
  const cx = layout.boardX + tileX * layout.tileW + layout.tileW / 2;
  const cy = layout.boardY + tileY * layout.tileH + layout.tileH / 2;
  spawn(cx, cy, kind, n);
}

export function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.grav;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

export function drawParticles(ctx) {
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function particleCount() {
  return particles.length;
}

export function clearParticles() {
  particles.length = 0;
}
