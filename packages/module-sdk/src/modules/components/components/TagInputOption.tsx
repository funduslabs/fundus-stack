import { type JSX, useEffect, useRef } from "react";
import { MENU_ITEM_BASE_CLASSES } from "../constants/MENU_ITEM_BASE_CLASSES.ts";
import type { ITagInputOptionProps } from "../interfaces/ITagInputOptionProps.ts";
import { cn } from "../services/cn.ts";

/** The label of a suggestion and the description below it. */
function OptionText({ option }: Pick<ITagInputOptionProps, "option">): JSX.Element {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate">{option.label}</span>
      {option.description && <span className="truncate text-sm text-fg-muted">{option.description}</span>}
    </span>
  );
}

/**
 * One suggestion of a `TagInput`. The focus stays in the text field, which names the active suggestion.
 *
 * @param props See {@link ITagInputOptionProps}.
 * @returns The suggestion.
 */
export function TagInputOption(props: ITagInputOptionProps): JSX.Element {
  const { id, option, index, isActive, onActivate, onChoose } = props;
  const ref = useRef<HTMLDivElement>(null);
  const isDisabled = option.disabled ?? false;
  useEffect(() => {
    if (isActive) ref.current?.scrollIntoView({ block: "nearest" });
  }, [isActive]);
  function handleClick(): void {
    if (!isDisabled) onChoose(option.value);
  }
  function handleMouseMove(): void {
    if (!isDisabled && !isActive) onActivate(index);
  }
  return (
    // The text field handles the keys.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events
    <div
      ref={ref}
      tabIndex={-1}
      id={id}
      // An option of a listbox, not of a `select`: the text field keeps the focus and handles the keys (ARIA APG).
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="option"
      aria-selected={isActive}
      aria-disabled={isDisabled}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      className={cn(
        MENU_ITEM_BASE_CLASSES,
        "h-auto min-h-9 py-2",
        isActive && "bg-hover",
        isDisabled && "cursor-default opacity-50",
      )}
    >
      {option.icon}
      <OptionText option={option} />
    </div>
  );
}
