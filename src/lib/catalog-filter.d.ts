export interface CatalogFilterableProduct {
  searchText: string;
  category: string;
  productType: string;
  coolingTypes: string[];
}

export interface CatalogFilters {
  search?: string;
  category?: string;
  productType?: string;
  coolingType?: string;
}

export interface CatalogProductType {
  slug: string;
  category: string;
}

export interface CatalogFilterableCoolingProduct {
  category: string;
  coolingTypes: string[];
}

export function normalizeCatalogSearch(value?: string | null): string;

export function getProductTypeSlugsForCategory(
  productTypes: ReadonlyArray<CatalogProductType>,
  category?: string | null,
): string[];

export function shouldShowCoolingFilter(
  products: ReadonlyArray<CatalogFilterableCoolingProduct>,
  category?: string | null,
): boolean;

export function matchesCatalogProduct(
  product: CatalogFilterableProduct,
  filters?: CatalogFilters,
): boolean;
