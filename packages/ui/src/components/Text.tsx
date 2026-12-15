import { createElement, type JSX } from "react";
import type { ITextProps } from "../interfaces/ITextProps.ts";
import { cn } from "../services/cn.ts";
import { textVariants } from "../services/textVariants.ts";

/** Body text in the stack's type scale. */
export function Text({ as = "p", size, tone, weight, className, ...props }: ITextProps): JSX.Element {
  return createElement(as, {
    "data-slot": "text",
    className: cn(textVariants({ size, tone, weight }), className),
    ...props,
  });
}
