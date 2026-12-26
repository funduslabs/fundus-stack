import type { JSX } from "react";
import { TYPOGRAPHY_DEFAULT_HEADING_SIZE } from "../constants/TYPOGRAPHY_DEFAULT_HEADING_SIZE.ts";
import type { IHeadingProps } from "../interfaces/IHeadingProps.ts";
import { cn } from "../services/cn.ts";
import { headingVariants } from "../services/headingVariants.ts";

/**
 * A heading whose level sets the document outline and whose `size` sets how large it looks; by default the
 * size follows the level.
 *
 * @param props See {@link IHeadingProps}.
 * @returns The `<h1>` to `<h6>` element.
 */
export function Heading({ level = 2, size, className, ...props }: IHeadingProps): JSX.Element {
  const Tag = `h${level}` as const;
  return (
    <Tag
      data-slot="heading"
      className={cn(headingVariants({ size: size ?? TYPOGRAPHY_DEFAULT_HEADING_SIZE[level] }), className)}
      {...props}
    />
  );
}
