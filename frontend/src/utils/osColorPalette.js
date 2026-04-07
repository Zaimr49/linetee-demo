/**
 * Shared fabric / label swatches for OS draft steps (Colourway, Necklabel, etc.).
 * @typedef {{ name: string, hex: string }} ColorSwatch
 */

/** Full palette for garment colour and woven labels. */
export const OS_FULL_COLOR_PALETTE = [
  { name: "Mustard", hex: "#D4A017" },
  { name: "Burnt Orange", hex: "#CC6A28" },
  { name: "Red", hex: "#C0392B" },
  { name: "Burgundy", hex: "#7B241C" },
  { name: "Plum", hex: "#6C3483" },
  { name: "Deep Purple", hex: "#4A235A" },
  { name: "Teal", hex: "#148F77" },
  { name: "Forest Green", hex: "#1E5631" },
  { name: "Olive", hex: "#6B8E23" },
  { name: "Sage", hex: "#8A9A5B" },
  { name: "Dark Olive", hex: "#4B5320" },
  { name: "Steel Blue", hex: "#4682B4" },
  { name: "Navy", hex: "#1B2A4A" },
  { name: "Indigo", hex: "#2E2B5F" },
  { name: "Slate", hex: "#5D6D7E" },
  { name: "Charcoal", hex: "#555555" },
  { name: "Dark Gray", hex: "#444444" },
  { name: "Silver", hex: "#BBBBBB" },
  { name: "Sand", hex: "#D2C6A5" },
  { name: "Khaki", hex: "#B5A67D" },
  { name: "Coffee", hex: "#6F4E37" },
  { name: "Chocolate", hex: "#5C3A21" },
  { name: "Ash Gray", hex: "#9E9E9E" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Black", hex: "#111111" },
];

const LIGHT_SWATCH_HEXES = new Set([
  "#FFFFFF",
  "#BBBBBB",
  "#D2C6A5",
  "#B5A67D",
  "#9E9E9E",
  "#D4A017",
  "#8A9A5B",
  "#6B8E23",
]);

/** True when a swatch needs a ring so it reads on a white card. */
export function isLightSwatchHex(hex) {
  return LIGHT_SWATCH_HEXES.has(hex);
}

export const OS_POLYESTER_SWATCHES = [
  { name: "White", hex: "#FFFFFF" },
  { name: "Black", hex: "#111111" },
];

export const OS_COTTON_CANVAS_SWATCHES = [{ name: "Natural", hex: "#D2C6A5" }];

/**
 * Label colour options by material (polyester = B/W only, etc.).
 * @param {string} material
 * @returns {ColorSwatch[]}
 */
export function getLabelColorOptions(material) {
  if (material === "polyester") return OS_POLYESTER_SWATCHES;
  if (material === "cotton-canvas") return OS_COTTON_CANVAS_SWATCHES;
  return OS_FULL_COLOR_PALETTE;
}
