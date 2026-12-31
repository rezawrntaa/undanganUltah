import { byId } from "../utils/dom.js";
import { burstFrom } from "./confetti.js";

export function initCake() {
  const candles = [...byId("cake").querySelectorAll(".candle")];
  const message = byId("cakeMessage");
  const relight = byId("relightButton");
  const invitation = message.textContent;

  candles.forEach((candle) =>
    candle.addEventListener("click", () => {
      if (candle.classList.contains("out")) return;
      candle.classList.add("out");

      if (candles.every((item) => item.classList.contains("out"))) {
        message.textContent = "Happy 17th birthday, Reva! May every wish come true.";
        relight.hidden = false;
        burstFrom(byId("cake"), 140);
      } else {
        message.textContent = "One more candle to go";
      }
    }),
  );

  relight.addEventListener("click", () => {
    candles.forEach((candle) => candle.classList.remove("out"));
    message.textContent = invitation;
    relight.hidden = true;
    candles[0].focus();
  });
}
