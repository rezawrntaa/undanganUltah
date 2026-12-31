import { MAX_GUESTS } from "../config.js";
import { sendRsvp } from "../services/api.js";
import { byId } from "../utils/dom.js";
import { KEYS, load, save } from "../utils/storage.js";
import { burstFrom } from "./confetti.js";
import { loadWishes } from "./wishes.js";

const THANK_YOU = {
  yes: "Thank you! We can't wait to see you.",
  maybe: "Thank you! We hope you can make it.",
  no: "Thank you for letting us know. You will be missed.",
};

export function initRsvp() {
  const form = byId("rsvpForm");
  const status = byId("rsvpStatus");
  const submit = form.querySelector('[type="submit"]');
  const steps = [...form.querySelectorAll("[data-step]")];
  let guests = 1;

  function changeGuests(step) {
    guests = Math.min(MAX_GUESTS, Math.max(1, guests + step));
    byId("guestTotal").textContent = guests;
    steps.forEach((button) => {
      button.disabled = guests === (button.dataset.step === "1" ? MAX_GUESTS : 1);
    });
  }

  function showStatus(message, isError) {
    status.textContent = message;
    status.classList.toggle("error", isError);
  }

  steps.forEach((button) =>
    button.addEventListener("click", () => changeGuests(Number(button.dataset.step))),
  );
  changeGuests(0);

  form.addEventListener("change", () => {
    byId("guestCount").hidden = form.elements.attendance.value === "no";
  });
  form.elements.message.addEventListener("input", (event) => {
    byId("messageLength").textContent = event.target.value.length;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const attendance = form.elements.attendance.value;
    submit.disabled = true;
    showStatus("Sending…", false);

    try {
      const { id } = await sendRsvp({
        // Sending the same id again updates this guest's earlier answer.
        id: load(KEYS.rsvpId) || undefined,
        name: form.elements.name.value,
        attendance,
        guests,
        color: load(KEYS.outfitColor),
        message: form.elements.message.value,
      });
      save(KEYS.rsvpId, id);
      showStatus(THANK_YOU[attendance], false);
      submit.textContent = "Update RSVP";
      if (attendance !== "no") burstFrom(submit, 100);
      loadWishes();
    } catch (error) {
      showStatus(error.message, true);
    } finally {
      submit.disabled = false;
    }
  });

  return {
    setGuestName(name) {
      form.elements.name.value = name;
    },
  };
}
