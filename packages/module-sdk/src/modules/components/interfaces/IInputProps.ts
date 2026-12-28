import { type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import type { fieldBoxVariants } from "../services/fieldBoxVariants.ts";

/** Props of {@link Input}. */
export interface IInputProps
  extends Omit<ComponentProps<"input">, "size">, VariantProps<typeof fieldBoxVariants> {
  /** Icon or text inside the box, before the value; the search icon by default with `type="search"`. */
  readonly leading?: ReactNode;
  /** Content inside the box, after the value (e.g. a unit, a shortcut or a button). */
  readonly trailing?: ReactNode;
  /** Classes for the `<input>` element itself; `className` styles the outer box. */
  readonly inputClassName?: string;
}
