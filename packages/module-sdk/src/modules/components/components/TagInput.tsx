import { Popover as PopoverPrimitive } from "radix-ui";
import { type JSX, useContext, useId, useRef } from "react";
import { useTagInput } from "../hooks/useTagInput.ts";
import type { ITagInputProps } from "../interfaces/ITagInputProps.ts";
import { FieldContext } from "../providers/FieldContext.ts";
import { cn } from "../services/cn.ts";
import { fieldBoxVariants } from "../services/fieldBoxVariants.ts";
import { TagInputPopup } from "./TagInputPopup.tsx";
import { TagInputTag } from "./TagInputTag.tsx";
import { TagInputText } from "./TagInputText.tsx";

/**
 * A text field to choose several options (people, roles, labels). Typing suggests the options that match;
 * the chosen ones are tags before the cursor, and the box grows with them. Backspace in the empty field
 * removes the last tag. With `canAddText` the user can also add a text that is
 * no option. To choose one option, use `Combobox`.
 *
 * @param props See {@link ITagInputProps}.
 * @returns The box with the tags and the text field, and the suggestions while open.
 */
export function TagInput(props: ITagInputProps): JSX.Element {
  const { options, values, canAddText, placeholder, disabled, className } = props;
  const state = useTagInput(props);
  const listId = useId();
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLInputElement>(null);
  const isDisabled = useContext(FieldContext)?.isDisabled || disabled === true;
  const chosen = values.flatMap(
    (value) =>
      options.find((option) => option.value === value) ?? (canAddText ? { value, label: value } : []),
  );
  function handleRemove(value: string): void {
    state.remove(value);
    // The button that had the focus is gone.
    text.current?.focus();
  }
  return (
    <PopoverPrimitive.Root open={state.isOpen && !isDisabled} onOpenChange={state.setIsOpen}>
      <PopoverPrimitive.Anchor asChild>
        <div
          ref={box}
          data-slot="tag-input"
          className={cn(fieldBoxVariants(), "h-auto min-h-9 flex-wrap gap-1.5 px-1.5 py-1.5", className)}
        >
          {chosen.map((option) => (
            <TagInputTag key={option.value} option={option} isDisabled={isDisabled} onRemove={handleRemove} />
          ))}
          <TagInputText
            {...props}
            ref={text}
            state={state}
            listId={listId}
            placeholder={values.length === 0 ? (placeholder ?? "") : ""}
          />
        </div>
      </PopoverPrimitive.Anchor>
      <TagInputPopup {...props} state={state} listId={listId} box={box} />
    </PopoverPrimitive.Root>
  );
}
