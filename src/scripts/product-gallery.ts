const galleries = document.querySelectorAll<HTMLElement>("[data-product-gallery]");

for (const gallery of galleries) {
  const slides = Array.from(gallery.querySelectorAll<HTMLElement>("[data-gallery-slide]"));
  const thumbs = Array.from(gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-thumb]"));
  const row = gallery.querySelector<HTMLElement>("[data-gallery-thumbs-row]");
  const viewport = gallery.querySelector<HTMLElement>("[data-gallery-thumbs]");
  const prevButton = gallery.querySelector<HTMLButtonElement>("[data-gallery-prev]");
  const nextButton = gallery.querySelector<HTMLButtonElement>("[data-gallery-next]");

  if (slides.length > 1 && thumbs.length > 0) {
    const activate = (activeIndex: number) => {
      slides.forEach((slide, index) => {
        slide.classList.toggle("hidden", index !== activeIndex);
      });

      thumbs.forEach((thumb, index) => {
        const isActive = index === activeIndex;
        const tile = thumb.querySelector<HTMLElement>("[data-gallery-thumb-tile]");

        thumb.setAttribute("aria-pressed", String(isActive));

        if (!tile) {
          return;
        }

        tile.classList.toggle("border-accent-500", isActive);
        tile.classList.toggle("border-steel-200", !isActive);
        tile.classList.toggle("ring-2", isActive);
        tile.classList.toggle("ring-accent-500/30", isActive);
      });
    };

    thumbs.forEach((thumb, index) => {
      thumb.addEventListener("click", () => activate(index));
    });
  }

  if (!row || !viewport || !prevButton || !nextButton) {
    continue;
  }

  const getStep = () => {
    const firstItem = viewport.querySelector<HTMLElement>("li");

    if (!firstItem) {
      return viewport.clientWidth;
    }

    const gap = Number.parseFloat(getComputedStyle(viewport).columnGap) || 0;

    return firstItem.getBoundingClientRect().width + gap;
  };

  const updateButtons = () => {
    const maxScroll = viewport.scrollWidth - viewport.clientWidth;

    prevButton.disabled = viewport.scrollLeft <= 1;
    nextButton.disabled = viewport.scrollLeft >= maxScroll - 1;
  };

  const updateArrows = () => {
    const hasOverflow = viewport.scrollWidth > row.clientWidth + 1;

    prevButton.classList.toggle("hidden", !hasOverflow);
    nextButton.classList.toggle("hidden", !hasOverflow);
    prevButton.classList.toggle("inline-flex", hasOverflow);
    nextButton.classList.toggle("inline-flex", hasOverflow);

    if (hasOverflow) {
      updateButtons();
    }
  };

  prevButton.addEventListener("click", () => {
    viewport.scrollBy({ left: -getStep(), behavior: "smooth" });
  });

  nextButton.addEventListener("click", () => {
    viewport.scrollBy({ left: getStep(), behavior: "smooth" });
  });

  viewport.addEventListener("scroll", updateButtons, { passive: true });
  window.addEventListener("resize", updateArrows);
  updateArrows();
}
