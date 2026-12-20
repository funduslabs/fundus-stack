import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { RouterHistory } from "@tanstack/react-router";
import type { IFederationRuntime } from "./IFederationRuntime.ts";

/** The arguments of `bootHost`. */
export interface IBootHostArgs {
  /** The platform API with the session of the page. */
  readonly fetch: PlatformFetch;
  /** The Module Federation runtime the modules load with. */
  readonly federation: IFederationRuntime;
  /** `navigator.language`, for a user without a `locale`. */
  readonly browserLanguage: string;
  /** Browser history by default; stories pass a memory history. */
  readonly history?: RouterHistory;
  /** How long a module may take to arrive; 10 s by default. */
  readonly moduleTimeoutMs?: number;
  /** Loads the page again, e.g. after a local module changed; `location.reload` by default, stories count it. */
  readonly reload?: () => void;
}
