import { type VariantProps } from "class-variance-authority";
import type { Avatar as AvatarPrimitive } from "radix-ui";
import { type ComponentProps } from "react";
import type { avatarVariants } from "../services/avatarVariants.ts";

export interface IAvatarProps
  extends Omit<ComponentProps<typeof AvatarPrimitive.Root>, "children">, VariantProps<typeof avatarVariants> {
  /** Person or entity shown; used for the image alt text and the initials fallback. */
  readonly name: string;
  readonly src?: string | undefined;
}
