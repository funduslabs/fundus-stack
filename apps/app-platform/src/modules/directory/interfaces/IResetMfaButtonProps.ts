import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { IMfaFactorAttributes } from "./IMfaFactorAttributes.ts";
import type { IUserCredentialSectionProps } from "./IUserCredentialSectionProps.ts";

/** Props of `ResetMfaButton`. */
export interface IResetMfaButtonProps extends Pick<
  IUserCredentialSectionProps<IMfaFactorAttributes>,
  "userId" | "name" | "act"
> {
  /** The authenticator app to reset. */
  readonly factor: IResourceObject<IMfaFactorAttributes>;
}
