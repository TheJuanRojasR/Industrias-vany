import assert from "node:assert/strict";
import test from "node:test";
import {
  getProductTypeSlugsForCategory,
  matchesCatalogProduct,
  shouldShowCoolingFilter,
} from "../src/lib/catalog-filter.mjs";

const sampleProduct = {
  searchText: "Nevera vertical refrigeracion acero inoxidable",
  category: "refrigeracion",
  productType: "neveras-verticales",
  coolingTypes: ["congelacion", "refrigeracion", "mixta"],
};

test("matches a product when no filters are selected", () => {
  assert.equal(matchesCatalogProduct(sampleProduct, {}), true);
});

test("search ignores case and accent differences", () => {
  assert.equal(matchesCatalogProduct(sampleProduct, { search: "REFRIGERACIÓN" }), true);
});

test("filters by category", () => {
  assert.equal(matchesCatalogProduct(sampleProduct, { category: "coccion" }), false);
});

test("filters by product type", () => {
  assert.equal(
    matchesCatalogProduct(sampleProduct, { productType: "neveras-horizontales" }),
    false,
  );
});

test("matches a cooling type offered by the product", () => {
  assert.equal(matchesCatalogProduct(sampleProduct, { coolingType: "mixta" }), true);
});

const sampleProductTypes = [
  { slug: "neveras-verticales", category: "refrigeracion" },
  { slug: "vitrinas-refrigeradas", category: "refrigeracion" },
  { slug: "freidoras-alto-rendimiento", category: "coccion" },
  { slug: "mesones", category: "mobiliario" },
];

test("returns every product type when no category is selected", () => {
  assert.deepEqual(getProductTypeSlugsForCategory(sampleProductTypes, ""), [
    "neveras-verticales",
    "vitrinas-refrigeradas",
    "freidoras-alto-rendimiento",
    "mesones",
  ]);
});

test("returns only the product types of the selected category", () => {
  assert.deepEqual(getProductTypeSlugsForCategory(sampleProductTypes, "refrigeracion"), [
    "neveras-verticales",
    "vitrinas-refrigeradas",
  ]);
});

test("returns an empty list when the category has no product types", () => {
  assert.deepEqual(getProductTypeSlugsForCategory(sampleProductTypes, "unknown"), []);
});

const sampleCatalogProducts = [
  { category: "refrigeracion", coolingTypes: ["refrigeracion", "congelacion"] },
  { category: "coccion", coolingTypes: [] },
  { category: "mobiliario", coolingTypes: [] },
];

test("shows the cooling filter when no category is selected", () => {
  assert.equal(shouldShowCoolingFilter(sampleCatalogProducts, ""), true);
});

test("shows the cooling filter for a category with cooling types", () => {
  assert.equal(shouldShowCoolingFilter(sampleCatalogProducts, "refrigeracion"), true);
});

test("hides the cooling filter for a category without cooling types", () => {
  assert.equal(shouldShowCoolingFilter(sampleCatalogProducts, "coccion"), false);
  assert.equal(shouldShowCoolingFilter(sampleCatalogProducts, "mobiliario"), false);
});

test("combines search and filters", () => {
  assert.equal(
    matchesCatalogProduct(sampleProduct, {
      search: "vertical",
      category: "refrigeracion",
      productType: "neveras-verticales",
      coolingType: "congelacion",
    }),
    true,
  );
});
