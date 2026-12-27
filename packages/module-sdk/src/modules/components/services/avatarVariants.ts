import { cva } from "class-variance-authority";
import type { ClassProp } from "class-variance-authority/types";

/** Returns the classes of an `Avatar` by its `size` and `shape`. */
export const avatarVariants: (
  props?: {
    size?: "lg" | "xs" | "sm" | "md" | "xl" | null | undefined;
    shape?: "circle" | "square" | null | undefined;
  } & ClassProp,
) => string = cva(
  "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden font-medium text-white bg-[#1b7250]",
  {
    variants: {
      size: {
        xs: "size-4 text-[0.5rem]",
        sm: "size-5 text-[0.5625rem]",
        md: "size-6 text-[0.625rem]",
        lg: "size-8 text-sm",
        xl: "size-10 text-md",
      },
      shape: {
        circle: "rounded-full",
        square: "rounded-md",
      },
    },
    defaultVariants: { size: "md", shape: "circle" },
  },
);
