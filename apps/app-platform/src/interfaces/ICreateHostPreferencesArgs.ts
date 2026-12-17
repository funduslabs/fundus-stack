import type { Language } from "@fundusstack/module-sdk";
import type { IPlatformRuntime } from "@fundusstack/module-sdk/host";

/** The arguments of `createHostPreferences`. */
export interface ICreateHostPreferencesArgs {
  /** The signed-in user, whose choices this browser keeps. */
  readonly userId: string;
  /** The language of the account (its `locale`, else the browser's), until the user chooses another. */
  readonly language: Language;
  /** The runtime every module of the page shares; it receives the language and the resolved theme. */
  readonly runtime: IPlatformRuntime;
}
