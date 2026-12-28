import type { JSX } from "react";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import type { ITagListProps } from "../interfaces/ITagListProps.ts";
import { cn } from "../services/cn.ts";
import { fieldBoxVariants } from "../services/fieldBoxVariants.ts";
import { Badge } from "./Badge.tsx";

/**
 * What a `TagInput` would hold, to read only: the tags in a flat grey box, e.g. what somebody inherits,
 * above the field for what they get in addition.
 *
 * @param props See {@link ITagListProps}.
 * @returns The box with the tags, or with the text for an empty list.
 */
export function TagList({ options, emptyText, className }: ITagListProps): JSX.Element {
  const { id, labelId, "aria-describedby": describedBy } = useFieldControl({});
  return (
    <div
      id={id}
      // Named by the label of its field; a `fieldset` would want a legend of its own.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="group"
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      data-slot="tag-list"
      className={cn(
        fieldBoxVariants(),
        "h-auto min-h-9 bg-surface-sunken bg-none px-1.5 py-1.5 shadow-none hover:border-border",
        className,
      )}
    >
      {options.length === 0 ? (
        <span className="px-1.5 text-fg-muted">{emptyText}</span>
      ) : (
        <ul className="flex min-w-0 flex-wrap gap-1.5">
          {options.map((option) => (
            <li key={option.value} className="flex max-w-full min-w-0">
              <Badge tone="data" className="max-w-full min-w-0 shrink text-fg">
                {option.icon}
                <span className="truncate">{option.label}</span>
                {option.description && (
                  <span className="truncate font-normal text-fg-muted">{option.description}</span>
                )}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
