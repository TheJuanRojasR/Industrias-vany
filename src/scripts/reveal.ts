const REVEAL_SELECTOR = "[data-reveal]";
const PENDING_CLASS = "reveal-pending";
const REVEALED_CLASS = "is-revealed";

export function initReveal(): void {
  const elements = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));

  if (elements.length === 0) {
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (reduceMotion.matches) {
    elements.forEach((element) => element.classList.add(REVEALED_CLASS));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }

        const element = entry.target as HTMLElement;
        element.classList.remove(PENDING_CLASS);
        element.classList.add(REVEALED_CLASS);
        currentObserver.unobserve(element);
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );

  document.addEventListener("focusin", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const pending = target.closest<HTMLElement>(`${REVEAL_SELECTOR}.${PENDING_CLASS}`);

    if (!pending) {
      return;
    }

    pending.classList.remove(PENDING_CLASS);
    pending.classList.add(REVEALED_CLASS);
    observer.unobserve(pending);
  });

  elements.forEach((element) => {
    const rect = element.getBoundingClientRect();

    if (rect.top < window.innerHeight * 0.95) {
      element.classList.add(REVEALED_CLASS);
      return;
    }

    element.classList.add(PENDING_CLASS);
    observer.observe(element);
  });
}
