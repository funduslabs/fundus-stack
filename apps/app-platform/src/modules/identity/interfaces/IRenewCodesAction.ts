import type { IRowAction } from "@fundusstack/module-sdk/components";
import type { IMfaFactor } from "./IMfaFactor.ts";
import type { IMfaFactorRowActions } from "./IMfaFactorRowActions.ts";

/** The action that renews the recovery codes of an authenticator app, and the codes it answers. */
export interface IRenewCodesAction extends Pick<IMfaFactorRowActions, "codes" | "forgetCodes"> {
  /** The action of an app. */
  readonly renewActionOf: (factor: IMfaFactor) => IRowAction;
}
