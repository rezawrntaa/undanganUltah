import { byId } from "../utils/dom.js";

export function initScrollProgress() {
  const bar = byId("scrollProgress");
  addEventListener(
    "scroll",
    () => {
      const distance = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${distance > 0 ? scrollY / distance : 0})`;
    },
    { passive: true },
  );
}
