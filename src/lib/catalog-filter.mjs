/**
 * @param {string | undefined | null} value
 * @returns {string}
 */
export function normalizeCatalogSearch(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

/**
 * @param {ReadonlyArray<{ slug: string, category: string }>} productTypes
 * @param {string | undefined | null} category
 * @returns {string[]}
 */
export function getProductTypeSlugsForCategory(productTypes, category) {
  if (!category) {
    return productTypes.map((productType) => productType.slug);
  }

  return productTypes
    .filter((productType) => productType.category === category)
    .map((productType) => productType.slug);
}

/**
 * @param {ReadonlyArray<{ category: string, coolingTypes: string[] }>} products
 * @param {string | undefined | null} category
 * @returns {boolean}
 */
export function shouldShowCoolingFilter(products, category) {
  if (!category) {
    return true;
  }

  return products.some(
    (product) => product.category === category && product.coolingTypes.length > 0,
  );
}

/**
 * @param {{ searchText: string, category: string, productType: string, coolingTypes: string[] }} product
 * @param {{ search?: string, category?: string, productType?: string, coolingType?: string }} filters
 * @returns {boolean}
 */
export function matchesCatalogProduct(product, filters = {}) {
  const search = normalizeCatalogSearch(filters.search);
  const searchText = normalizeCatalogSearch(product.searchText);

  return (
    (!search || searchText.includes(search)) &&
    (!filters.category || product.category === filters.category) &&
    (!filters.productType || product.productType === filters.productType) &&
    (!filters.coolingType || product.coolingTypes.includes(filters.coolingType))
  );
}
