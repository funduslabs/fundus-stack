import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IDemoMode } from "./IDemoMode.ts";

/** The demo mode of the organisation, `/organization/demo-mode`; every caller of the organisation may read it. */
export interface IDemoModeResource {
  /**
   * `GET /organization/demo-mode`. A service does not decide with it: it asks
   * for a feature by name with `createRequireFeature`.
   */
  readonly get: (options?: IRequestSettings) => Promise<IResult<IDemoMode, IApiError>>;
}
