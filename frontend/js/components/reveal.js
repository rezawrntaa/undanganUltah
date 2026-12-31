/** Fades content in the first time it scrolls into view. */
export function initReveals() {
  const items = document.querySelectorAll(".section-inner, .closing > *");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    // A fixed distance also works for sections much taller than the screen.
    { rootMargin: "0px 0px -90px" },
  );

  items.forEach((item) => {
    item.classList.add("reveal-ready");
    observer.observe(item);
  });
}
