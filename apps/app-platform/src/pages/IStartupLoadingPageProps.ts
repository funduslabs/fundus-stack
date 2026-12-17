import type { IHostI18n } from "../interfaces/IHostI18n.ts";

/** The props of `StartupLoadingPage`. */
export interface IStartupLoadingPageProps {
  /** The host's texts in the language of the console. */
  readonly i18n: IHostI18n;
}
