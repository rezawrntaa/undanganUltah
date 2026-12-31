/** Everything about the event that the scripts need. Edit the visible text in index.html too. */
export const EVENT = {
  title: "Reva's Sweet 17th",
  start: new Date("2026-12-22T13:00:00+07:00"),
  // The invitation says "until the celebration ends", so the day itself is the limit.
  dayEnd: new Date("2026-12-23T00:00:00+07:00"),
};

export const OUTFIT_COLORS = {
  pastel: { label: "Pastel", hex: "#e9d9ef", note: "Dreamy and gentle" },
  "baby-blue": { label: "Baby blue", hex: "#b9def2", note: "Fresh like a clear sky" },
  "baby-yellow": { label: "Baby yellow", hex: "#f5e5a9", note: "Warm like morning sun" },
  sage: { label: "Sage", hex: "#bdcdb5", note: "Calm like a garden" },
  "baby-pink": { label: "Baby pink", hex: "#f1bfd0", note: "Sweet like a rose petal" },
};

export const MAX_GUESTS = 5;
