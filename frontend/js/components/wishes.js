import { OUTFIT_COLORS } from "../config.js";
import { fetchWishes } from "../services/api.js";
import { byId } from "../utils/dom.js";

function createWish({ name, message, color }) {
  const item = document.createElement("li");
  item.className = "wish";
  const hex = OUTFIT_COLORS[color]?.hex;
  if (hex) item.style.setProperty("--wish-color", `${hex}80`);

  // textContent, never innerHTML: guests write this text.
  const text = document.createElement("p");
  text.textContent = message;
  const author = document.createElement("b");
  author.textContent = name;
  item.append(text, author);
  return item;
}

export async function loadWishes() {
  const note = byId("wishesNote");
  try {
    const wishes = await fetchWishes();
    byId("wishesList").replaceChildren(...wishes.map(createWish));
    note.textContent = "No wishes yet. Yours could be the first.";
    note.hidden = wishes.length > 0;
  } catch {
    note.textContent = "Wishes can't be loaded right now.";
    note.hidden = false;
  }
}
