import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";

/** Props of `ConsentPage`. */
export interface IConsentPageProps {
  /** The language of the page. */
  readonly i18n: Pick<IHostI18n, "language">;
  /** The platform's `fetch` of the screens without the console. */
  readonly fetch: PlatformFetch;
  /** The `authorization` parameter of `/consent?authorization=<id>`. */
  readonly authorizationId: string | null;
  /** Sends the browser to the application. */
  readonly navigate: (url: string) => void;
}
