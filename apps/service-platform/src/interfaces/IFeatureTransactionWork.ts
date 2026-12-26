import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { DEMO_FEATURES } from "../constants/DEMO_FEATURES.ts";
import type { ITenantTransactionWork } from "./ITenantTransactionWork.ts";

/**
 * The work of a change that belongs to a feature which is off in demos.
 */
export interface IFeatureTransactionWork<TValue, TError extends IRequestError> extends ITenantTransactionWork<
  TValue,
  TError
> {
  /** The feature the operation offers; a name that is not declared does not compile. */
  readonly feature: (typeof DEMO_FEATURES)[number]["name"];
}
