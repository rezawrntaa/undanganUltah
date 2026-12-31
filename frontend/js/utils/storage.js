/** localStorage that never throws, e.g. when the browser blocks it. */
export const KEYS = {
  guestName: "revaBirthdayGuestName",
  outfitColor: "revaBirthdayOutfitColor",
  rsvpId: "revaBirthdayRsvpId",
};

export function load(key) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The page still works, it just will not remember this next time.
  }
}
