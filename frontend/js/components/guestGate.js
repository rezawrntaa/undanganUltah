import { byId } from "../utils/dom.js";
import { KEYS, load, save } from "../utils/storage.js";

/**
 * The "Who are we welcoming?" dialog.
 * Returns the guest's name when they can skip the cover, otherwise "".
 * A personal link such as /?to=Dina fills in the name for the guest.
 */
export function initGuestGate({ onSubmit }) {
  const gate = byId("guestGate");
  const field = byId("guestName");
  const invitedName = (new URLSearchParams(location.search).get("to") ?? "").trim().slice(0, 60);
  const savedName = load(KEYS.guestName);
  let opener;

  function open(event) {
    opener = event.currentTarget;
    field.value = load(KEYS.guestName) || invitedName;
    if (opener.id === "openButton" && invitedName) field.value = invitedName;
    gate.classList.add("show");
    setTimeout(() => field.focus(), 150);
  }

  function close() {
    gate.classList.remove("show");
    opener?.focus();
  }

  byId("openButton").addEventListener("click", open);
  byId("changeGuest").addEventListener("click", open);
  byId("closeGate").addEventListener("click", close);
  gate.addEventListener("click", (event) => {
    if (event.target === gate) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && gate.classList.contains("show")) close();
  });

  byId("guestForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = field.value.trim();
    if (!name) return;
    save(KEYS.guestName, name);
    close();
    onSubmit(name);
  });

  // A link made for someone else shows the cover again.
  return invitedName && invitedName !== savedName ? "" : savedName;
}
