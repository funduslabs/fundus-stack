import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import type { IMfaFactor } from "./IMfaFactor.ts";

/** The menu of the user's authenticator apps, with the codes a renewal answers. */
export interface IMfaFactorRowActions extends IRowActions<IMfaFactor> {
  /** The new recovery codes, until the user is done with them. */
  readonly codes: readonly string[] | undefined;
  /** Forgets the codes. */
  readonly forgetCodes: () => void;
}
