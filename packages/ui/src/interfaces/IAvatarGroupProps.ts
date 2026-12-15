import { type ComponentProps } from "react";
import type { IAvatarProps } from "./IAvatarProps.ts";

export interface IAvatarGroupProps extends ComponentProps<"div"> {
  /** Show at most this many avatars, then a "+N" counter. */
  max?: number;
  size?: IAvatarProps["size"];
}
