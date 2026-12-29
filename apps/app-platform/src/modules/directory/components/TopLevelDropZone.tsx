import { cn } from "@fundusstack/module-sdk/components";
import { type DragEvent, type JSX, useState } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { ITopLevelDropZoneProps } from "../interfaces/ITopLevelDropZoneProps.ts";

/**
 * Where a dragged subteam is dropped to become a top-level team. It stays in view at the bottom of the page.
 *
 * @param props What a drop does.
 * @returns The place.
 */
export function TopLevelDropZone({ onDrop }: ITopLevelDropZoneProps): JSX.Element {
  const t = useDirectoryText();
  const [isOver, setIsOver] = useState(false);
  function handleDragOver(event: DragEvent): void {
    event.preventDefault();
    setIsOver(true);
  }
  function handleDrop(event: DragEvent): void {
    event.preventDefault();
    onDrop();
  }
  return (
    <div
      className={cn(
        "sticky bottom-4 z-2 mt-3 animate-fade-in rounded-md border border-dashed border-border-strong bg-surface-raised px-3 py-4 text-center font-medium text-fg-muted shadow-card",
        { "border-accent text-accent-fg": isOver },
      )}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
    >
      {t.fixed("teamsMoveToTopLevel")}
    </div>
  );
}
