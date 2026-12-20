/**
 * The state of a module in the administration: `active` loaded and checked
 * on this page, `off` a customer module that is switched off, `loading`,
 * `unavailable` and `defective` as the host found it, and `nextLoad` a
 * module this page did not load yet, which takes effect on the next page load.
 */
export type IModuleRowState = "active" | "off" | "loading" | "unavailable" | "defective" | "nextLoad";
