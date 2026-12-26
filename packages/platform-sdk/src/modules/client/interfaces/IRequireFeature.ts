import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IPlatformClient } from "./IPlatformClient.ts";

/** Refuses a feature in a demo, as `createRequireFeature` returns it. */
export interface IRequireFeature<TName extends string> {
  /**
   * Asks the platform whether the feature is available to the caller's tenant.
   *
   * @param caller - The platform client of the caller.
   * @param name - The declared name of the feature.
   * @returns Nothing, or `403` `feature_off_in_demo` or `503` `demo_mode_unknown`.
   */
  (caller: Pick<IPlatformClient, "demoMode">, name: TName): Promise<IResult<void, IApiError>>;
}
