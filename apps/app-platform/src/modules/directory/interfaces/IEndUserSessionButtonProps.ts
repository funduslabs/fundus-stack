import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { IUserCredentialSectionProps } from "./IUserCredentialSectionProps.ts";
import type { IUserSessionAttributes } from "./IUserSessionAttributes.ts";

/** Props of `EndUserSessionButton`. */
export interface IEndUserSessionButtonProps extends Pick<
  IUserCredentialSectionProps<IUserSessionAttributes>,
  "userId" | "name" | "act"
> {
  /** The session to end. */
  readonly session: IResourceObject<IUserSessionAttributes>;
}
