import type { IUserDetailsProps } from "./IUserDetailsProps.ts";

/** Props of `UserBreakGlassSection`. */
export interface IUserBreakGlassSectionProps extends IUserDetailsProps {
  /** The user's name, for the toast. */
  readonly name: string;
  /** Whether the viewer may change it (`platform.manage_users`); else the switch is read-only. */
  readonly canManage: boolean;
}
