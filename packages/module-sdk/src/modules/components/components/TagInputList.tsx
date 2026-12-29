import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ITagInputListProps } from "../interfaces/ITagInputListProps.ts";
import { TagInputOption } from "./TagInputOption.tsx";

/**
 * The suggestions of a `TagInput`, or that nothing matches.
 *
 * @param props See {@link ITagInputListProps}.
 * @returns The list.
 */
export function TagInputList(props: ITagInputListProps): JSX.Element {
  const { id, matches, activeIndex, setActiveIndex, choose, emptyText } = props;
  const t = useUiTranslation();
  if (matches.length === 0) {
    return (
      <output className="block px-2.5 py-2 text-fg-muted">{emptyText ?? t.fixed("combobox.empty")}</output>
    );
  }
  return (
    <div
      id={id}
      // The list of a combobox (ARIA APG); a `datalist` cannot show icons and descriptions.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="listbox"
      aria-label={props["aria-label"]}
      aria-labelledby={props["aria-labelledby"]}
      tabIndex={-1}
      className="max-h-64 overflow-y-auto overscroll-contain"
    >
      {matches.map((option, index) => (
        <TagInputOption
          key={option.value}
          id={`${id}-${index}`}
          option={option}
          index={index}
          isActive={index === activeIndex}
          onActivate={setActiveIndex}
          onChoose={choose}
        />
      ))}
    </div>
  );
}
