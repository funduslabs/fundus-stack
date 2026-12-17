import type { Application } from "@fundusstack/platform-sdk";
import type { IRegistryTranslate } from "./IRegistryTranslate.ts";

/** The arguments of `applicationConfirmationOf`. */
export interface IApplicationConfirmationOfArgs {
  /** The texts of the registry screens. */
  readonly t: IRegistryTranslate;
  /** The application as read again before the question. */
  readonly application: Application;
  /** The change the question confirms. */
  readonly run: () => Promise<void>;
}
