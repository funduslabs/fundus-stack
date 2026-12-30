import type { IComboboxOption } from "./IComboboxOption.ts";

/** Props of {@link TagInput}. */
export interface ITagInputProps {
  /** The options to choose from, in this order. */
  readonly options: readonly IComboboxOption[];
  /** The values of the chosen options, in the order they were chosen. */
  readonly values: readonly string[];
  /** Called with the values after the user chose or removed one. */
  readonly onValuesChange: (values: readonly string[]) => void;
  /**
   * Lets the user also add what they type when it is none of the options, e.g. a name the list does not know.
   * A comma, Enter and leaving the field add it; check the values yourself.
   */
  readonly canAddText?: boolean;
  /** Shown in the field while nothing is chosen. */
  readonly placeholder?: string;
  /** Shown when nothing matches the text; "No results" in the page's language by default. */
  readonly emptyText?: string;
  /** Where the suggestions open if there is room; `top` keeps the buttons below the field in reach. */
  readonly popupSide?: "top" | "bottom";
  /** Disables the field and the buttons of the tags. */
  readonly disabled?: boolean;
  /** Id of the text field, e.g. for a `<label>`; a `Field` sets it. */
  readonly id?: string;
  /** Accessible name of the text field when no label points to it. */
  readonly "aria-label"?: string;
  /** Classes of the box. */
  readonly className?: string;
}
