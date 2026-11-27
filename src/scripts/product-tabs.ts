const tabRoots = document.querySelectorAll<HTMLElement>("[data-product-tabs]");

for (const root of tabRoots) {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-product-tab]"));
  const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-product-panel]"));

  if (tabs.length === 0) {
    continue;
  }

  const activate = (activeIndex: number, focusTab = false) => {
    tabs.forEach((tab, index) => {
      const isActive = index === activeIndex;

      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      tab.classList.toggle("border-accent-500", isActive);
      tab.classList.toggle("text-ink-950", isActive);
      tab.classList.toggle("border-transparent", !isActive);
      tab.classList.toggle("text-steel-500", !isActive);
    });

    panels.forEach((panel, index) => {
      panel.classList.toggle("hidden", index !== activeIndex);
    });

    if (focusTab) {
      tabs[activeIndex]?.focus();
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(index));
  });

  const tablist = root.querySelector<HTMLElement>('[role="tablist"]');

  tablist?.addEventListener("keydown", (event) => {
    const currentIndex = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");

    if (currentIndex === -1) {
      return;
    }

    let nextIndex: number;

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    activate(nextIndex, true);
  });
}
