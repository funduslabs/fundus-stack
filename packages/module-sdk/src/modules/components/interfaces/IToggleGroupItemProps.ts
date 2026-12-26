import { type VariantProps } from "class-variance-authority";
import type { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import type { toggleVariants } from "../services/toggleVariants.ts";

/** Props of {@link ToggleGroupItem}: those of the Radix `ToggleGroup.Item` and the variants of a `Toggle`. */
export type IToggleGroupItemProps = ComponentProps<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants>;
