import type { Language } from "@fundusstack/module-sdk";
import type { IAuthPage } from "./IAuthPage.ts";

/** What a screen without the console is built from. */
export interface ICreateAuthPageArgs {
  /** The screen. */
  readonly page: IAuthPage;
  /** The language of the screen. */
  readonly language: Language;
  /** The query of the address: `returnTo` and `prompt` of the sign-in, `authorization` of the consent. */
  readonly search: string;
  /** The fragment of the address: `token` of an invitation link. */
  readonly hash?: string;
  /** Leaves the screen for a path or URL. */
  readonly leave: (target: string) => void;
}
