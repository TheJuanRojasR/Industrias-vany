import { PRODUCT_TYPES } from "../config/catalog";
import {
  getProductTypeSlugsForCategory,
  matchesCatalogProduct,
  shouldShowCoolingFilter,
} from "../lib/catalog-filter.mjs";

const PAGE_SIZE = 9;

function closeAllSelects(): void {
  for (const wrapper of document.querySelectorAll<HTMLElement>("[data-select]")) {
    wrapper.querySelector("[data-select-list]")?.classList.add("hidden");
    wrapper.querySelector("[data-select-trigger]")?.setAttribute("aria-expanded", "false");
    wrapper.querySelector("[data-select-chevron]")?.classList.remove("rotate-180");
  }
}

function setupCustomSelect(wrapper: HTMLElement): void {
  const trigger = wrapper.querySelector<HTMLButtonElement>("[data-select-trigger]");
  const valueLabel = wrapper.querySelector<HTMLElement>("[data-select-value]");
  const list = wrapper.querySelector<HTMLElement>("[data-select-list]");
  const chevron = wrapper.querySelector<HTMLElement>("[data-select-chevron]");
  const input = wrapper.querySelector<HTMLInputElement>("input[type=hidden]");

  if (!trigger || !valueLabel || !list || !input) {
    return;
  }

  const options = Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'));
  const visibleOptions = (): HTMLElement[] => options.filter((option) => !option.hidden);
  const isOpen = (): boolean => !list.classList.contains("hidden");

  function sync(): void {
    const selected =
      options.find((option) => option.dataset.value === (input?.value ?? "")) ?? options[0];
    if (!selected) {
      return;
    }

    valueLabel!.textContent = selected.textContent?.trim() ?? "";
    for (const option of options) {
      option.setAttribute("aria-selected", String(option === selected));
    }
  }

  function close(): void {
    list!.classList.add("hidden");
    trigger!.setAttribute("aria-expanded", "false");
    chevron?.classList.remove("rotate-180");
  }

  function open(): void {
    closeAllSelects();
    list!.classList.remove("hidden");
    trigger!.setAttribute("aria-expanded", "true");
    chevron?.classList.add("rotate-180");
    const selected =
      visibleOptions().find((option) => option.dataset.value === (input?.value ?? "")) ??
      visibleOptions()[0];
    selected?.focus();
  }

  function selectOption(option: HTMLElement): void {
    input!.value = option.dataset.value ?? "";
    sync();
    close();
    trigger!.focus();
    input!.dispatchEvent(new Event("change", { bubbles: true }));
  }

  trigger.addEventListener("click", () => (isOpen() ? close() : open()));
  trigger.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      open();
    } else if (event.key === "Escape") {
      close();
    }
  });

  for (const option of options) {
    option.tabIndex = -1;
    option.addEventListener("click", () => selectOption(option));
    option.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectOption(option);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        const visible = visibleOptions();
        visible[visible.indexOf(option) + 1]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        const visible = visibleOptions();
        visible[visible.indexOf(option) - 1]?.focus();
      } else if (event.key === "Escape") {
        close();
        trigger.focus();
      }
    });
  }

  input.addEventListener("change", sync);
  wrapper.closest("form")?.addEventListener("reset", () => requestAnimationFrame(sync));

  sync();
}

document.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  if (!target.closest("[data-select]")) {
    closeAllSelects();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAllSelects();
  }
});

for (const wrapper of document.querySelectorAll<HTMLElement>("[data-select]")) {
  setupCustomSelect(wrapper);
}

const form = document.querySelector<HTMLFormElement>("[data-catalog-filters]");

if (form) {
  const searchInput = form.querySelector<HTMLInputElement>("[data-filter-search]");
  const categoryInput = form.querySelector<HTMLInputElement>("[data-filter-category]");
  const productTypeInput = form.querySelector<HTMLInputElement>("[data-filter-type]");
  const coolingTypeInput = form.querySelector<HTMLInputElement>("[data-filter-cooling]");
  const productTypeOptions = Array.from(
    productTypeInput?.closest("[data-select]")?.querySelectorAll<HTMLElement>('[role="option"]') ??
      [],
  );
  const productCards = Array.from(document.querySelectorAll<HTMLElement>("[data-product-card]"));
  const catalogProducts = productCards.map((card) => ({
    category: card.dataset.category ?? "",
    coolingTypes: card.dataset.coolingTypes?.split(/\s+/).filter(Boolean) ?? [],
  }));
  const coolingTypeSelect = coolingTypeInput?.closest<HTMLElement>("[data-select]");
  const selectGroup = form.querySelector<HTMLElement>("[data-select-group]");
  const resultCount = document.querySelector<HTMLElement>("[data-results-count]");
  const emptyResults = document.querySelector<HTMLElement>("[data-empty-results]");
  const pagination = document.querySelector<HTMLElement>("[data-pagination]");
  const grid = document.querySelector<HTMLElement>("[data-product-grid]");
  const activeFilters = document.querySelector<HTMLElement>("[data-active-filters]");

  let filteredCards: HTMLElement[] = [];
  let currentPage = 1;

  const baseButtonClass =
    "inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";

  function buttonClass(active = false): string {
    return `${baseButtonClass} ${
      active
        ? "border-accent-500 bg-accent-500 text-white"
        : "border-steel-200 bg-white text-ink-950 hover:bg-steel-50"
    }`;
  }

  function goToPage(page: number): void {
    currentPage = page;
    showPage(true);
  }

  function renderPagination(totalPages: number): void {
    if (!pagination) {
      return;
    }

    pagination.replaceChildren();

    if (totalPages <= 1) {
      pagination.classList.add("hidden");
      pagination.classList.remove("flex");
      return;
    }

    pagination.classList.remove("hidden");
    pagination.classList.add("flex");

    const previous = document.createElement("button");
    previous.type = "button";
    previous.textContent = "Anterior";
    previous.className = buttonClass();
    previous.disabled = currentPage === 1;
    previous.addEventListener("click", () => goToPage(currentPage - 1));
    pagination.append(previous);

    for (let page = 1; page <= totalPages; page += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(page);
      button.className = buttonClass(page === currentPage);
      button.setAttribute("aria-label", `Página ${page}`);
      if (page === currentPage) {
        button.setAttribute("aria-current", "page");
      }
      button.addEventListener("click", () => goToPage(page));
      pagination.append(button);
    }

    const next = document.createElement("button");
    next.type = "button";
    next.textContent = "Siguiente";
    next.className = buttonClass();
    next.disabled = currentPage === totalPages;
    next.addEventListener("click", () => goToPage(currentPage + 1));
    pagination.append(next);
  }

  function showPage(scrollToGrid = false): void {
    const totalPages = Math.max(1, Math.ceil(filteredCards.length / PAGE_SIZE));
    currentPage = Math.min(Math.max(1, currentPage), totalPages);

    const start = (currentPage - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;

    for (const card of productCards) {
      card.hidden = true;
    }
    for (const card of filteredCards.slice(start, end)) {
      card.hidden = false;
    }

    renderPagination(totalPages);

    if (scrollToGrid && grid) {
      grid.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  let lastFiltersKey = "";

  function renderActiveFilters(filters: {
    search: string;
    category: string;
    productType: string;
    coolingType: string;
  }): void {
    if (!activeFilters) {
      return;
    }

    const filtersKey = JSON.stringify(filters);
    if (filtersKey === lastFiltersKey) {
      return;
    }
    lastFiltersKey = filtersKey;

    activeFilters.replaceChildren();

    const active: Array<{ label: string; clear: () => void }> = [];

    if (filters.search) {
      active.push({
        label: `“${filters.search}”`,
        clear: () => {
          if (searchInput) {
            searchInput.value = "";
          }
        },
      });
    }

    const addSelectFilter = (input: HTMLInputElement | null, value: string) => {
      if (!value || !input) {
        return;
      }

      const option = input
        .closest("[data-select]")
        ?.querySelector<HTMLElement>(`[role="option"][data-value="${CSS.escape(value)}"]`);

      active.push({
        label: option?.textContent?.trim() ?? value,
        clear: () => {
          input.value = "";
          input.dispatchEvent(new Event("change", { bubbles: true }));
        },
      });
    };

    addSelectFilter(categoryInput, filters.category);
    addSelectFilter(productTypeInput, filters.productType);
    addSelectFilter(coolingTypeInput, filters.coolingType);

    if (active.length === 0) {
      activeFilters.classList.add("hidden");
      activeFilters.classList.remove("flex");
      return;
    }

    activeFilters.classList.remove("hidden");
    activeFilters.classList.add("flex");

    const label = document.createElement("span");
    label.className = "font-semibold text-ink-950";
    label.textContent = "Filtros activos:";
    activeFilters.append(label);

    for (const filter of active) {
      const chip = document.createElement("span");
      chip.className =
        "inline-flex items-center gap-1 rounded-full bg-steel-100 py-1 pr-1.5 pl-3 text-xs font-medium text-steel-700";

      const text = document.createElement("span");
      text.textContent = filter.label;

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className =
        "inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-steel-500 transition-colors hover:bg-steel-200 hover:text-ink-950";
      removeButton.setAttribute("aria-label", `Quitar filtro ${filter.label}`);
      removeButton.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" class="size-3.5"><path d="m6 6 8 8M14 6l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>';
      removeButton.addEventListener("click", () => {
        filter.clear();
        updateResults();
      });

      chip.append(text, removeButton);
      activeFilters.append(chip);
    }

    const clearAll = document.createElement("button");
    clearAll.type = "button";
    clearAll.textContent = "Limpiar todo";
    clearAll.className =
      "cursor-pointer text-sm font-semibold text-accent-700 underline-offset-4 transition-colors hover:text-accent-600 hover:underline";
    clearAll.addEventListener("click", () => form?.reset());
    activeFilters.append(clearAll);
  }

  function syncProductTypeOptions(category: string): void {
    if (!productTypeInput || productTypeOptions.length === 0) {
      return;
    }

    const visibleSlugs = new Set(getProductTypeSlugsForCategory(PRODUCT_TYPES, category));

    for (const option of productTypeOptions) {
      const value = option.dataset.value ?? "";
      option.hidden = Boolean(value) && !visibleSlugs.has(value);
    }

    if (productTypeInput.value && !visibleSlugs.has(productTypeInput.value)) {
      productTypeInput.value = "";
      productTypeInput.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function syncCoolingTypeFilter(category: string): void {
    if (!coolingTypeInput || !coolingTypeSelect) {
      return;
    }

    const visible = shouldShowCoolingFilter(catalogProducts, category);
    coolingTypeSelect.hidden = !visible;

    if (selectGroup) {
      selectGroup.classList.toggle("sm:grid-cols-2", !visible);
      selectGroup.classList.toggle("sm:grid-cols-3", visible);
    }

    if (!visible && coolingTypeInput.value) {
      coolingTypeInput.value = "";
      coolingTypeInput.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function updateResults(): void {
    const category = categoryInput?.value ?? "";
    syncProductTypeOptions(category);
    syncCoolingTypeFilter(category);

    const filters = {
      search: searchInput?.value ?? "",
      category,
      productType: productTypeInput?.value ?? "",
      coolingType: coolingTypeInput?.value ?? "",
    };

    filteredCards = productCards.filter((card) => {
      const coolingTypes = card.dataset.coolingTypes?.split(/\s+/).filter(Boolean) ?? [];
      return matchesCatalogProduct(
        {
          searchText: card.dataset.search ?? "",
          category: card.dataset.category ?? "",
          productType: card.dataset.productType ?? "",
          coolingTypes,
        },
        filters,
      );
    });

    if (resultCount) {
      const noun = filteredCards.length === 1 ? "producto" : "productos";
      resultCount.textContent = `${filteredCards.length} ${noun}`;
    }

    if (emptyResults) {
      emptyResults.hidden = filteredCards.length > 0;
    }

    renderActiveFilters(filters);

    currentPage = 1;
    showPage();
  }

  form.addEventListener("input", updateResults);
  form.addEventListener("change", (event) => {
    if (event.target === searchInput) {
      return;
    }
    updateResults();
  });
  searchInput?.addEventListener("search", updateResults);
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("reset", () => {
    for (const input of form.querySelectorAll<HTMLInputElement>(
      "[data-select] input[type=hidden]",
    )) {
      input.value = "";
    }
    requestAnimationFrame(updateResults);
  });

  const searchParams = new URLSearchParams(window.location.search);
  const initialFilterValues = [
    { input: searchInput, value: searchParams.get("q") ?? "" },
    { input: categoryInput, value: searchParams.get("categoria") ?? "" },
    { input: productTypeInput, value: searchParams.get("tipo") ?? "" },
    { input: coolingTypeInput, value: searchParams.get("frio") ?? "" },
  ];

  for (const { input, value } of initialFilterValues) {
    if (!input || !value) {
      continue;
    }

    input.value = value;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  updateResults();
}
