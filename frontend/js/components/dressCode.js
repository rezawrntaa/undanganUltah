import { OUTFIT_COLORS } from "../config.js";
import { byId } from "../utils/dom.js";
import { KEYS, load, save } from "../utils/storage.js";
import { burstFrom } from "./confetti.js";

/** Lets guests pick an outfit color. The choice is sent along with their RSVP. */
export function initDressCode() {
  const buttons = byId("dressPalette").querySelectorAll("[data-color]");

  function select(key) {
    const color = OUTFIT_COLORS[key];
    if (!color) return;
    buttons.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.color === key)),
    );
    byId("chosenDot").style.background = color.hex;
    byId("chosenTitle").textContent = `You'll wear ${color.label.toLowerCase()}`;
    byId("chosenNote").textContent = color.note;
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      select(button.dataset.color);
      save(KEYS.outfitColor, button.dataset.color);
      burstFrom(button, 18);
    }),
  );
  select(load(KEYS.outfitColor));
}
