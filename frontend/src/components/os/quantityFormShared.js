/** Shared between QuantityStep and SampleOverview quantity editor. */

export const QUANTITY_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];

export function emptySizeMap() {
  return Object.fromEntries(QUANTITY_SIZES.map((s) => [s, 0]));
}

export function selectedSizesFromMap(map = {}) {
  return QUANTITY_SIZES.filter((s) => Boolean(map[s]));
}

export function mapFromSelectedSizes(selected = []) {
  const set = new Set(selected);
  return Object.fromEntries(QUANTITY_SIZES.map((s) => [s, set.has(s)]));
}

export function toggleSizeMap(map, key) {
  return { ...map, [key]: !map[key] };
}
