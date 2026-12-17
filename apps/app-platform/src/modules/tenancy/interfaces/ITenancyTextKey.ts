import type en from "../locales/en/tenancy.json";

/** The key of a text of the organisation's settings in `locales/<language>/tenancy.json`, e.g. `saved`. */
export type ITenancyTextKey = keyof typeof en;
