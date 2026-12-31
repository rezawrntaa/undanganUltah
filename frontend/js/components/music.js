import { byId } from "../utils/dom.js";
import { showToast } from "./toast.js";

const FADE_MS = 2000;

export function initMusic() {
  const audio = byId("partyMusic");
  const button = byId("musicButton");
  const status = byId("musicStatus");
  const player = document.querySelector(".music");
  let fadeTimer;

  function render(playing) {
    button.textContent = playing ? "Ⅱ" : "▶";
    button.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    button.title = playing ? "Pause music" : "Play music";
    status.textContent = playing ? "Now playing" : "Paused";
    player.classList.toggle("playing", playing);
  }

  function fadeIn() {
    clearInterval(fadeTimer);
    const from = audio.volume;
    const startedAt = Date.now();
    fadeTimer = setInterval(() => {
      const progress = Math.min(1, (Date.now() - startedAt) / FADE_MS);
      audio.volume = from + (1 - from) * progress;
      if (progress === 1) clearInterval(fadeTimer);
    }, 40);
  }

  async function start() {
    if (!audio.paused) return;
    try {
      if (audio.currentTime === 0) audio.volume = 0;
      await audio.play();
      fadeIn();
      render(true);
    } catch (error) {
      if (error.name === "NotAllowedError") {
        showToast("Tap the play button to start the music.");
      } else if (error.name !== "AbortError") {
        status.textContent = "Music unavailable";
      }
    }
  }

  function pause() {
    audio.pause();
    clearInterval(fadeTimer);
    render(false);
  }

  button.addEventListener("click", () => (audio.paused ? start() : pause()));
  return { start };
}
