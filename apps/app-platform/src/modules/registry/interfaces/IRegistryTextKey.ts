import type en from "../locales/en/registry.json";

/** The key of a text of the registry screens in `locales/<language>/registry.json`, e.g. `register`. */
export type IRegistryTextKey = keyof typeof en;
