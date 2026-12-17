import type { IUserAttributes } from "./IUserAttributes.ts";

/** Props of `UserProfileSection`. */
export interface IUserProfileSectionProps {
  /** The user's id. */
  readonly userId: string;
  /** The user's attributes as read. */
  readonly attributes: IUserAttributes;
}
