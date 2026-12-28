import type { IRole } from "@fundusstack/platform-sdk";

/** Props of `RoleName`. */
export interface IRoleNameProps {
  /** The role. */
  readonly role: IRole;
  /** The searched text, marked in the name and the description. */
  readonly search: string;
}
