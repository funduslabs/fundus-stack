import { type ComponentProps } from "react";
import type { IAvatarProps } from "./IAvatarProps.ts";

/** Props of {@link AvatarGroup}. */
export interface IAvatarGroupProps extends ComponentProps<"div"> {
  /** Show at most this many avatars, then a "+N" counter. */
  readonly max?: number;
  /** The size of every avatar in the group. */
  readonly size?: IAvatarProps["size"];
}
