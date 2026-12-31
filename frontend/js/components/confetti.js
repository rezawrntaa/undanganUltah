import { OUTFIT_COLORS } from "../config.js";
import { byId, prefersReducedMotion } from "../utils/dom.js";

const COLORS = [...Object.values(OUTFIT_COLORS).map((color) => color.hex), "#c86c8b"];
const LIFETIME_MS = 2600;
let pieces = [];
let lastFrame = 0;

function draw(now) {
  const canvas = byId("confetti");
  const context = canvas.getContext("2d");
  const step = Math.min(3, (now - lastFrame) / 16.7);
  lastFrame = now;
  context.clearRect(0, 0, canvas.width, canvas.height);

  pieces = pieces.filter((piece) => now - piece.bornAt < LIFETIME_MS);
  for (const piece of pieces) {
    piece.speedY += 0.22 * step;
    piece.x += piece.speedX * step;
    piece.y += piece.speedY * step;
    piece.angle += piece.spin * step;

    context.save();
    context.globalAlpha = 1 - Math.max(0, now - piece.bornAt) / LIFETIME_MS;
    context.translate(piece.x, piece.y);
    context.rotate(piece.angle);
    context.fillStyle = piece.color;
    context.beginPath();
    context.ellipse(0, 0, piece.size, piece.size / 2, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  if (pieces.length) requestAnimationFrame(draw);
}

/** Throws petals from a point on the screen; the middle by default. */
export function burst(x = innerWidth / 2, y = innerHeight / 2, count = 90) {
  if (prefersReducedMotion()) return;

  const idle = pieces.length === 0;
  const now = performance.now();
  for (let i = 0; i < count; i++) {
    const direction = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 8;
    pieces.push({
      x,
      y,
      speedX: Math.cos(direction) * speed,
      speedY: Math.sin(direction) * speed - 4,
      angle: Math.random() * Math.PI,
      spin: Math.random() * 0.3 - 0.15,
      size: 4 + Math.random() * 5,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      bornAt: now,
    });
  }

  if (idle) {
    const canvas = byId("confetti");
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    lastFrame = now;
    requestAnimationFrame(draw);
  }
}

export function burstFrom(element, count) {
  const box = element.getBoundingClientRect();
  burst(box.left + box.width / 2, box.top + box.height / 2, count);
}
