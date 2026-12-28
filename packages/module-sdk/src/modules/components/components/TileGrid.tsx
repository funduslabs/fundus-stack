import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

/**
 * Lays out `Tile`s in two columns, one on phones. For a single choice, put it into a `RadioGroup`; for several, into a
 * `Fieldset`.
 *
 * @param props The props of a `<div>`, passed on; the tiles as children.
 * @returns The grid; the tiles of a row are equally high.
 */
export function TileGrid({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="tile-grid"
      className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2", className)}
      {...props}
    />
  );
}
