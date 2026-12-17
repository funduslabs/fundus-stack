import type { Application } from "@fundusstack/platform-sdk";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";

/** The arguments of `applicationConfirmationOf`. */
export interface IApplicationConfirmationOfArgs {
  /** The host's texts. */
  readonly i18n: IHostI18n;
  /** The application as read again before the question. */
  readonly application: Application;
  /** The change the question confirms. */
  readonly run: () => Promise<void>;
}
