import { prefersReducedMotion } from "../utils/dom.js";

const SYMBOLS = ["✿", "❀", "✽", "·"];

function dropPetal() {
  if (document.hidden) return;
  const petal = document.createElement("span");
  petal.className = "float-petal";
  petal.setAttribute("aria-hidden", "true");
  petal.textContent = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  petal.style.left = `${Math.random() * 100}vw`;
  petal.style.fontSize = `${12 + Math.random() * 18}px`;
  petal.style.setProperty("--sway", `${Math.random() * 140 - 70}px`);
  petal.style.animationDuration = `${8 + Math.random() * 8}s`;
  petal.addEventListener("animationend", () => petal.remove());
  document.body.append(petal);
}

export function startPetals() {
  if (!prefersReducedMotion()) setInterval(dropPetal, 850);
}
