import type { JSX } from "react";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import type { ITagInputTextProps } from "../interfaces/ITagInputTextProps.ts";

/**
 * The text field of a `TagInput`, after its tags: as wide as its text, at least the rest of the line.
 *
 * @param props See {@link ITagInputTextProps}.
 * @returns The text field.
 */
export function TagInputText({
  state,
  listId,
  ref,
  placeholder = "",
  ...props
}: ITagInputTextProps): JSX.Element {
  const {
    labelId: _labelId,
    required,
    ...control
  } = useFieldControl({ id: props.id, disabled: props.disabled });
  const { search, isOpen, activeIndex } = state;
  return (
    <input
      ref={ref}
      type="text"
      role="combobox"
      autoComplete="off"
      aria-label={props["aria-label"]}
      aria-required={required}
      aria-autocomplete="list"
      aria-expanded={isOpen}
      aria-controls={listId}
      aria-activedescendant={isOpen && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
      placeholder={placeholder}
      value={search}
      // For browsers without `field-sizing`.
      size={Math.max(search.length, placeholder.length, 1)}
      onChange={state.handleChange}
      onKeyDown={state.handleKeyDown}
      onBlur={state.handleBlur}
      onClick={state.handleClick}
      className="field-sizing-content h-[1.375rem] max-w-full min-w-12 grow bg-transparent px-1.5 outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed"
      {...control}
    />
  );
}
