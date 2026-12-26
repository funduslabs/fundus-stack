import type en from "../locales/en/ui.json";
import type { IKeysOf } from "./IKeysOf.ts";

/** The key of a text of the UI kit in `locales/<language>/ui.json`, e.g. `dialog.close`. */
export type IUiTextKey = IKeysOf<typeof en>;
