import type { IUserCredentialSectionProps } from "./IUserCredentialSectionProps.ts";
import type { IUserSessionAttributes } from "./IUserSessionAttributes.ts";

/** Props of `EndAllSessionsButton`. */
export type IEndAllSessionsButtonProps = Pick<
  IUserCredentialSectionProps<IUserSessionAttributes>,
  "userId" | "name" | "act"
>;
