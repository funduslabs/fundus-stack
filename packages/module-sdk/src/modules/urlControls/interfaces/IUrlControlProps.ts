import type { Ref } from "react";
import type { IUrlControlAddress } from "./IUrlControlAddress.ts";
import type { IUrlControlProblem } from "./IUrlControlProblem.ts";
import type { IUrlControlSource } from "./IUrlControlSource.ts";

/** Props of {@link UrlControl}. */
export interface IUrlControlProps {
  /** The URL; empty for none. */
  readonly value: string;
  /** Called with what the user typed as a custom URL. */
  readonly onValueChange: (value: string) => void;
  /** The sources to choose from; without one, the control is a plain URL input. */
  readonly sources?: readonly IUrlControlSource[];
  /** The id of the source the URL comes from; `null` for a custom URL. */
  readonly sourceId?: string | null;
  /** Called with the id of the source the user switched to, `null` for a custom URL. */
  readonly onSourceChange?: (sourceId: string | null) => void;
  /** The addresses of the source `sourceId`. */
  readonly addresses?: readonly IUrlControlAddress[];
  /** The `url` of the chosen one of `addresses`; `null` for none. */
  readonly addressUrl?: string | null;
  /** Called with the `url` of the address the user chose. */
  readonly onAddressSelect?: (url: string) => void;
  /** Where the chosen address is managed; opens in a new tab. */
  readonly manageHref?: string | undefined;
  /** What is wrong with the address, shown as a warning. */
  readonly problem?: IUrlControlProblem | undefined;
  /** Shown in the empty input of a custom URL. */
  readonly placeholder?: string | undefined;
  /** The URL cannot be changed; taken from a surrounding `Field` by default. */
  readonly disabled?: boolean | undefined;
  /** The URL must be filled in; taken from a surrounding `Field` by default. */
  readonly required?: boolean | undefined;
  /** What the user fills in, e.g. to move the focus to it: the input, or the list of addresses. */
  readonly ref?: Ref<HTMLElement | null> | undefined;
}
