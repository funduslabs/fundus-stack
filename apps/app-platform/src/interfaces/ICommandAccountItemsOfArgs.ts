import type { ISupport } from "@fundusstack/module-sdk";
import type { IHostContextValue } from "./IHostContextValue.ts";
import type { IOpenAccount } from "./IOpenAccount.ts";
import type { ITour } from "./ITour.ts";

/** The arguments of `commandAccountItemsOf`. */
export interface ICommandAccountItemsOfArgs {
  /** The host's state. */
  readonly host: IHostContextValue;
  /** The tours the user can start. */
  readonly tours: readonly ITour[];
  /** The help of the installation. */
  readonly support: ISupport;
  /** Opens an area of the user's account. */
  readonly openAccount: IOpenAccount;
}
