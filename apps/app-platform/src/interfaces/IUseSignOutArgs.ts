import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { QueryClient } from "@tanstack/react-query";
import type { IHostI18n } from "./IHostI18n.ts";

/** Arguments of `useSignOut`. */
export interface IUseSignOutArgs {
  /** The platform API with the session of the page. */
  readonly fetch: PlatformFetch;
  /** The host's texts in the current language. */
  readonly i18n: IHostI18n;
  /** The console's query client. */
  readonly queryClient: QueryClient;
  /** Leaves the console once the session has ended. */
  readonly onSignedOut: () => void;
}
