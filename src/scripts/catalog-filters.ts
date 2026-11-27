import { matchesCatalogProduct } from "../lib/catalog-filter.mjs";

const PAGE_SIZE = 9;

const form = document.querySelector<HTMLFormElement>("[data-catalog-filters]");

if (form) {
  const searchInput = form.querySelector<HTMLInputElement>("[data-filter-search]");
  const categorySelect = form.querySelector<HTMLSelectElement>("[data-filter-category]");
  const productTypeSelect = form.querySelector<HTMLSelectElement>("[data-filter-type]");
  const coolingTypeSelect = form.querySelector<HTMLSelectElement>("[data-filter-cooling]");
  const productCards = Array.from(document.querySelectorAll<HTMLElement>("[data-product-card]"));
  const resultCount = document.querySelector<HTMLElement>("[data-results-count]");
  const emptyResults = document.querySelector<HTMLElement>("[data-empty-results]");
  const pagination = document.querySelector<HTMLElement>("[data-pagination]");
  const grid = document.querySelector<HTMLElement>("[data-product-grid]");

  let filteredCards: HTMLElement[] = [];
  let currentPage = 1;

  const baseButtonClass =
    "inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";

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

  function updateResults(): void {
    const filters = {
      search: searchInput?.value ?? "",
      category: categorySelect?.value ?? "",
      productType: productTypeSelect?.value ?? "",
      coolingType: coolingTypeSelect?.value ?? "",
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

    currentPage = 1;
    showPage();
  }

  form.addEventListener("input", updateResults);
  form.addEventListener("change", updateResults);
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("reset", () => requestAnimationFrame(updateResults));

  updateResults();
}
