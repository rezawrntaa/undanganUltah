import { initCake } from "./components/cake.js";
import { burst } from "./components/confetti.js";
import { initCountdown } from "./components/countdown.js";
import { initDetails } from "./components/details.js";
import { initDressCode } from "./components/dressCode.js";
import { initGuestGate } from "./components/guestGate.js";
import { initMusic } from "./components/music.js";
import { startPetals } from "./components/petals.js";
import { initReveals } from "./components/reveal.js";
import { initRsvp } from "./components/rsvp.js";
import { initScrollProgress } from "./components/scrollProgress.js";
import { loadWishes } from "./components/wishes.js";
import { byId } from "./utils/dom.js";

const COVER_EXIT_MS = 650;

const cover = document.querySelector(".opening");
const invitation = byId("invitation");
const music = initMusic();
const rsvp = initRsvp();

function showInvitation(name) {
  byId("guestGreeting").textContent = `A warm welcome to you, ${name}.`;
  rsvp.setGuestName(name);

  // Changing the guest name later must not restart everything below.
  if (invitation.classList.contains("visible")) return;

  cover.hidden = true;
  invitation.classList.add("visible");
  window.scrollTo({ top: 0, behavior: "auto" });
  initReveals();
  startPetals();
  loadWishes();
}

initCountdown();
initDressCode();
initCake();
initDetails();
initScrollProgress();

const returningGuest = initGuestGate({
  onSubmit(name) {
    music.start();
    if (cover.hidden) {
      showInvitation(name);
      return;
    }
    cover.classList.add("leaving");
    burst();
    setTimeout(() => showInvitation(name), COVER_EXIT_MS);
  },
});
if (returningGuest) showInvitation(returningGuest);
