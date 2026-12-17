import type en from "../locales/en/webhooks.json";

/** The key of a text of the webhook screens in `locales/<language>/webhooks.json`, e.g. `formTitle`. */
export type IWebhooksTextKey = keyof typeof en;
