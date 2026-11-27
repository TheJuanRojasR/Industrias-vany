type ScrollController = {
  stop: () => void;
  start: () => void;
};

const ZOOM_SCALE = 2.2;
const SWIPE_THRESHOLD = 48;

const getLenis = () => (window as typeof window & { __lenis?: ScrollController }).__lenis;

const galleries = document.querySelectorAll<HTMLElement>("[data-product-gallery]");

for (const gallery of galleries) {
  const slides = Array.from(gallery.querySelectorAll<HTMLElement>("[data-gallery-slide]"));
  const thumbs = Array.from(gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-thumb]"));
  const viewerThumbs = Array.from(
    gallery.querySelectorAll<HTMLButtonElement>("[data-gallery-viewer-thumb]"),
  );
  const row = gallery.querySelector<HTMLElement>("[data-gallery-thumbs-row]");
  const viewport = gallery.querySelector<HTMLElement>("[data-gallery-thumbs]");
  const prevButton = gallery.querySelector<HTMLButtonElement>("[data-gallery-prev]");
  const nextButton = gallery.querySelector<HTMLButtonElement>("[data-gallery-next]");

  const dialog = gallery.querySelector<HTMLDialogElement>("[data-gallery-dialog]");
  const openButton = gallery.querySelector<HTMLButtonElement>("[data-gallery-open]");
  const viewerSlides = Array.from(
    gallery.querySelectorAll<HTMLElement>("[data-gallery-viewer-slide]"),
  );
  const counters = Array.from(gallery.querySelectorAll<HTMLElement>("[data-gallery-counter]"));
  const captions = Array.from(gallery.querySelectorAll<HTMLElement>("[data-gallery-caption]"));
  const viewerPrev = gallery.querySelector<HTMLButtonElement>("[data-gallery-viewer-prev]");
  const viewerNext = gallery.querySelector<HTMLButtonElement>("[data-gallery-viewer-next]");
  const zoomButton = gallery.querySelector<HTMLButtonElement>("[data-gallery-zoom]");
  const closeButton = gallery.querySelector<HTMLButtonElement>("[data-gallery-close]");
  const stage = gallery.querySelector<HTMLElement>("[data-gallery-stage]");
  const zoomLayer = gallery.querySelector<HTMLElement>("[data-gallery-zoom-layer]");
  const viewerHint = gallery.querySelector<HTMLElement>("[data-gallery-hint]");

  let activeIndex = 0;
  let zoomed = false;
  let panX = 0;
  let panY = 0;
  let previousOverflow = "";
  let previousPaddingRight = "";
  const panBounds = { x: 0, y: 0 };

  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

  const lockScroll = () => {
    previousOverflow = document.documentElement.style.overflow;
    previousPaddingRight = document.body.style.paddingRight;

    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = gap > 0 ? `${gap}px` : "";
    document.documentElement.style.overflow = "hidden";
    getLenis()?.stop();
  };

  const unlockScroll = () => {
    document.documentElement.style.overflow = previousOverflow;
    document.body.style.paddingRight = previousPaddingRight;
    getLenis()?.start();
  };

  const applyTransform = (animate: boolean) => {
    if (!zoomLayer) {
      return;
    }

    zoomLayer.style.transition = animate ? "" : "none";
    zoomLayer.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${
      zoomed ? ZOOM_SCALE : 1
    })`;
  };

  const updateZoomUI = () => {
    zoomButton?.setAttribute("aria-pressed", String(zoomed));
    zoomButton?.setAttribute("aria-label", zoomed ? "Quitar zoom" : "Activar zoom");

    if (stage) {
      stage.classList.toggle("cursor-zoom-out", zoomed);
      stage.classList.toggle("cursor-zoom-in", !zoomed);
    }

    if (viewerHint) {
      viewerHint.textContent = zoomed
        ? "Arrastra para mover la imagen · Toca para alejar"
        : "Toca la foto para ampliar · Desliza para navegar";
    }
  };

  const setZoom = (next: boolean, origin?: { x: number; y: number }) => {
    if (!stage || !zoomLayer) {
      return;
    }

    zoomed = next;
    panX = 0;
    panY = 0;
    panBounds.x = 0;
    panBounds.y = 0;

    if (zoomed) {
      const stageRect = stage.getBoundingClientRect();
      const image = viewerSlides[activeIndex]?.querySelector("img");
      const imageRect = image?.getBoundingClientRect();
      const width = imageRect?.width ?? stageRect.width;
      const height = imageRect?.height ?? stageRect.height;

      panBounds.x = Math.max(0, (width * ZOOM_SCALE - stageRect.width) / 2);
      panBounds.y = Math.max(0, (height * ZOOM_SCALE - stageRect.height) / 2);

      if (origin) {
        panX = clamp(
          (stageRect.left + stageRect.width / 2 - origin.x) * (ZOOM_SCALE - 1),
          -panBounds.x,
          panBounds.x,
        );
        panY = clamp(
          (stageRect.top + stageRect.height / 2 - origin.y) * (ZOOM_SCALE - 1),
          -panBounds.y,
          panBounds.y,
        );
      }
    }

    applyTransform(true);
    updateZoomUI();
  };

  const resetZoom = () => {
    zoomed = false;
    panX = 0;
    panY = 0;
    panBounds.x = 0;
    panBounds.y = 0;
    applyTransform(true);
    updateZoomUI();
  };

  const updateThumbStates = (
    thumbList: HTMLButtonElement[],
    activeThumbIndex: number,
    tileSelector: string,
  ) => {
    thumbList.forEach((thumb, thumbIndex) => {
      const isActive = thumbIndex === activeThumbIndex;
      const tile = thumb.querySelector<HTMLElement>(tileSelector);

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

  const setActive = (index: number) => {
    activeIndex = index;

    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("hidden", slideIndex !== index);
    });

    updateThumbStates(thumbs, index, "[data-gallery-thumb-tile]");
    updateThumbStates(viewerThumbs, index, "[data-gallery-viewer-thumb-tile]");

    viewerSlides.forEach((slide, slideIndex) => {
      slide.classList.toggle("hidden", slideIndex !== index);
      slide.setAttribute("aria-hidden", String(slideIndex !== index));
    });

    const caption = viewerSlides[index]?.dataset.caption ?? "";
    const fallback = `Vista ${index + 1}`;

    counters.forEach((counter) => {
      counter.textContent = `${index + 1} / ${slides.length}`;
    });
    captions.forEach((captionElement) => {
      captionElement.textContent = caption || fallback;
    });

    resetZoom();
  };

  const navigate = (delta: number) => {
    const count = viewerSlides.length;

    if (count === 0) {
      return;
    }

    setActive((activeIndex + delta + count) % count);
  };

  if (slides.length > 1 && thumbs.length > 0) {
    thumbs.forEach((thumb, index) => {
      thumb.addEventListener("click", () => setActive(index));
    });
  }

  viewerThumbs.forEach((thumb, index) => {
    thumb.addEventListener("click", () => setActive(index));
  });

  if (row && viewport && prevButton && nextButton) {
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

  openButton?.addEventListener("click", () => {
    if (!dialog || dialog.open) {
      return;
    }

    setActive(activeIndex);
    dialog.showModal();
    lockScroll();
  });

  closeButton?.addEventListener("click", () => {
    dialog?.close();
  });

  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  viewerPrev?.addEventListener("click", () => navigate(-1));
  viewerNext?.addEventListener("click", () => navigate(1));

  zoomButton?.addEventListener("click", () => {
    setZoom(!zoomed);
  });

  dialog?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      navigate(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigate(-1);
    }
  });

  dialog?.addEventListener("close", () => {
    resetZoom();
    unlockScroll();
  });

  if (stage) {
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let startPanX = 0;
    let startPanY = 0;
    let lastDx = 0;
    let lastDy = 0;
    let dragging = false;

    stage.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }

      if (event.target instanceof Element && event.target.closest("button, a")) {
        return;
      }

      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startPanX = panX;
      startPanY = panY;
      lastDx = 0;
      lastDy = 0;
      dragging = false;

      if (zoomed && zoomLayer) {
        zoomLayer.style.transition = "none";
      }

      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture can fail if the pointer is no longer active.
      }
    });

    stage.addEventListener("pointermove", (event) => {
      if (pointerId !== event.pointerId) {
        return;
      }

      lastDx = event.clientX - startX;
      lastDy = event.clientY - startY;

      if (!dragging && Math.hypot(lastDx, lastDy) > 8) {
        dragging = true;
      }

      if (!dragging || !zoomed) {
        return;
      }

      panX = clamp(startPanX + lastDx, -panBounds.x, panBounds.x);
      panY = clamp(startPanY + lastDy, -panBounds.y, panBounds.y);
      applyTransform(false);
    });

    const finishPointer = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) {
        return;
      }

      pointerId = null;
      lastDx = event.clientX - startX;
      lastDy = event.clientY - startY;

      const wasDragging = dragging;
      const dx = lastDx;
      const dy = lastDy;
      dragging = false;

      if (zoomed) {
        applyTransform(true);
      }

      if (!wasDragging) {
        setZoom(!zoomed, { x: event.clientX, y: event.clientY });
        return;
      }

      if (zoomed) {
        return;
      }

      if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.2) {
        navigate(dx < 0 ? 1 : -1);
      }
    };

    stage.addEventListener("pointerup", finishPointer);
    stage.addEventListener("pointercancel", () => {
      pointerId = null;
      dragging = false;

      if (zoomed) {
        applyTransform(true);
      }
    });
  }
}
