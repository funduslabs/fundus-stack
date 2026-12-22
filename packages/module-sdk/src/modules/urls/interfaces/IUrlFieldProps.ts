import type { Ref } from "react";

/** Props of {@link UrlField}. */
export interface IUrlFieldProps {
  /** The URL; empty for none. */
  readonly value: string;
  /** Called with the URL the user typed or chose, empty for none. */
  readonly onChange: (value: string) => void;
  /** Shown in the empty input of a custom URL. */
  readonly placeholder?: string;
  /** The URL cannot be changed; taken from a surrounding `Field` by default. */
  readonly disabled?: boolean;
  /** The URL must be filled in; taken from a surrounding `Field` by default. */
  readonly required?: boolean;
  /** What the user fills in, e.g. to move the focus to an invalid URL. */
  readonly ref?: Ref<HTMLElement | null>;
}
