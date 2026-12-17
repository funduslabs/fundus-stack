import type { IRoleVersion } from "./IRoleVersion.ts";

/** Props of `DeleteRoleButton`. */
export interface IDeleteRoleButtonProps {
  /** The role as read. */
  readonly version: IRoleVersion;
  /** Its name, for the question and the toast. */
  readonly name: string;
}
