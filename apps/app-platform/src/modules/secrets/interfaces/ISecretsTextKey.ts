import type en from "../locales/en/secrets.json";

/** The key of a text of the secret pages in `locales/<language>/secrets.json`, e.g. `title`. */
export type ISecretsTextKey = keyof typeof en;
