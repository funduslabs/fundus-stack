/** What happened to a product the console cannot load, and on its own line what can be done, by problem. */
export const PRODUCT_LOAD_PROBLEM_TEXTS = {
  incompatible: { what: "productsCannotLoadIncompatible", hint: "productsUpdateHint" },
  unreachable: { what: "productsCannotLoadUnreachable", hint: "productsRetryHint" },
  failed: { what: "productsCannotLoadFailed", hint: "productsRetryHint" },
} as const;
