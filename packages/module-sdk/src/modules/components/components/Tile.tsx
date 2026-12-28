import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

/**
 * A bordered box around one choice: a `RadioGroupItem`, or a horizontal `Field` with a `Checkbox`. A click anywhere
 * on it chooses, and it is highlighted while chosen. Put several into a `TileGrid`.
 *
 * @param props The props of a `<div>`, passed on; the choice as children.
 * @returns The tile.
 */
export function Tile({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="tile"
      className={cn(
        "relative rounded-md border border-border bg-surface-raised px-4 py-3 transition-colors",
        // The label of the choice is the title of the tile and covers it.
        "[&_label]:font-medium [&_label]:after:absolute [&_label]:after:inset-0 [&_label]:after:rounded-md",
        // Above the label, so a click on the checkbox or radio button itself reaches it.
        "[&_[role=checkbox]]:relative [&_[role=checkbox]]:z-1 [&_[role=radio]]:relative [&_[role=radio]]:z-1",
        // The checkbox or radio button is always at the top right.
        "*:data-[slot=field]:flex-row-reverse *:data-[slot=field]:justify-between *:data-[slot=field]:gap-4",
        "*:data-[slot=radio-group-item]:flex-row-reverse *:data-[slot=radio-group-item]:justify-between *:data-[slot=radio-group-item]:gap-4",
        "has-enabled:hover:bg-hover has-disabled:bg-surface-sunken",
        "has-enabled:has-data-[state=checked]:border-accent has-enabled:has-data-[state=checked]:bg-accent-subtle",
        className,
      )}
      {...props}
    />
  );
}
