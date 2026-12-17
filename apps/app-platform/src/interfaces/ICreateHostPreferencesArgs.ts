import type { Language } from "@fundusstack/module-sdk";
import type { IPlatformRuntime } from "@fundusstack/module-sdk/host";
import type { IHostPreferences } from "./IHostPreferences.ts";

/** The arguments of `createHostPreferences`. */
export interface ICreateHostPreferencesArgs {
  /** The signed-in user, whose choices this browser keeps as the fallback. */
  readonly userId: string;
  /** The language of the session (the account's `locale`, else the browser's), when no choice was saved. */
  readonly language: Language;
  /** The language and theme saved on the account; they win over what this browser kept. */
  readonly account: Partial<IHostPreferences>;
  /** The runtime every module of the page shares; it receives the language and the resolved theme. */
  readonly runtime: IPlatformRuntime;
}
