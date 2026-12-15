import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

/**
 * Placeholder shape shown while content loads. Size it with `className`.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The placeholder.
 */
export function Skeleton({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-shimmer rounded-md bg-active", className)}
      {...props}
    />
  );
}
