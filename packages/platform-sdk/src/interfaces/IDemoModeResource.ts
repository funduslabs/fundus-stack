import type { IApiError, IRequestSettings } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IDemoMode } from "./IDemoMode.ts";

/** The demo mode of the organisation, `/organization/demo-mode`; every caller of the organisation may read it. */
export interface IDemoModeResource {
  /**
   * `GET /organization/demo-mode`. A service does not decide with it: it asks
   * for a feature by name with `createRequireFeature`.
   */
  readonly get: (options?: IRequestSettings) => Promise<IResult<IDemoMode, IApiError>>;
}
