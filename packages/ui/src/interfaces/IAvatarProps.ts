import { type VariantProps } from "class-variance-authority";
import type { Avatar as AvatarPrimitive } from "radix-ui";
import { type ComponentProps } from "react";
import type { avatarVariants } from "../services/avatarVariants.ts";

/** Props of {@link Avatar}. */
export interface IAvatarProps
  extends Omit<ComponentProps<typeof AvatarPrimitive.Root>, "children">, VariantProps<typeof avatarVariants> {
  /** Person or entity shown; used for the image alt text and the initials fallback. */
  readonly name: string;
  /** URL of the picture; the initials show while it loads or when it fails. */
  readonly src?: string | undefined;
}
