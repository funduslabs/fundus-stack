/** The states of a product in the order of the page's sections, each with its heading and the badge of its cards. */
export const PRODUCT_STATES = [
  { state: "warning", title: "productsSectionWarning", label: "productsWarning", tone: "warning" },
  { state: "enabled", title: "productsSectionEnabled", label: "productsEnabled", tone: "success" },
  { state: "notEnabled", title: "productsSectionNotEnabled", label: "productsNotEnabled", tone: "neutral" },
] as const;
