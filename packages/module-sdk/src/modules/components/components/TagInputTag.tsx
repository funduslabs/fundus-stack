import { X } from "lucide-react";
import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ITagInputTagProps } from "../interfaces/ITagInputTagProps.ts";
import { Badge } from "./Badge.tsx";

/**
 * A chosen option of a `TagInput` as a tag, with the button that removes it.
 *
 * @param props See {@link ITagInputTagProps}.
 * @returns The tag.
 */
export function TagInputTag({ option, isDisabled, onRemove }: ITagInputTagProps): JSX.Element {
  const t = useUiTranslation();
  function handleClick(): void {
    onRemove(option.value);
  }
  return (
    <Badge tone="data" className="max-w-full min-w-0 shrink pr-1 text-fg">
      {option.icon}
      <span className="truncate">{option.label}</span>
      <button
        type="button"
        aria-label={t("tagInput.remove", { name: option.label })}
        disabled={isDisabled}
        onClick={handleClick}
        className="-ml-1 inline-flex size-5 shrink-0 items-center justify-center rounded-xs text-fg-muted hover:text-fg focus-ring"
      >
        <X aria-hidden="true" />
      </button>
    </Badge>
  );
}
