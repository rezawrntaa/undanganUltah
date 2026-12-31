import { EVENT } from "../config.js";
import { byId } from "../utils/dom.js";

export function initCountdown() {
  const countdown = byId("countdown");
  const message = byId("countdownMessage");
  let timer;

  function update() {
    const now = Date.now();
    const seconds = Math.ceil((EVENT.start - now) / 1000);

    if (seconds <= 0) {
      countdown.hidden = true;
      message.hidden = false;
      const today = now < EVENT.dayEnd;
      message.textContent = today
        ? "Today is the day. The celebration has begun!"
        : "The celebration has taken place. Thank you for being part of Reva's day.";
      if (!today) clearInterval(timer);
      return;
    }

    const values = {
      days: Math.floor(seconds / 86400),
      hours: Math.floor(seconds / 3600) % 24,
      minutes: Math.floor(seconds / 60) % 60,
      seconds: seconds % 60,
    };
    for (const [unit, value] of Object.entries(values)) {
      countdown.querySelector(`[data-unit="${unit}"]`).textContent = value;
    }
  }

  timer = setInterval(update, 1000);
  update();
}
