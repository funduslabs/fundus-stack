import type { IHostI18n } from "../interfaces/IHostI18n.ts";

/** The props of `StartupErrorPage`. */
export interface IStartupErrorPageProps {
  /** The host's texts in the language the page starts with. */
  readonly i18n: IHostI18n;
  /** Tries to start the host again. */
  readonly onRetry: () => void;
}
