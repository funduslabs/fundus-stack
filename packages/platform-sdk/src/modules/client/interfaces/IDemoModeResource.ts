import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IDemoMode } from "./IDemoMode.ts";

/** The demo mode of the organisation, `/organization/demo-mode`; every caller of the organisation may read it. */
export interface IDemoModeResource {
  /**
   * `GET /organization/demo-mode`. A service does not decide with it whether
   * a feature is on: it asks for the feature by name with
   * `createRequireFeature`. It reads here how long ago a demo was handed over
   * and how many people it has had, and treats an absent value as unknown.
   */
  readonly get: (options?: IRequestSettings) => Promise<IResult<IDemoMode, IApiError>>;
}
