import type { ChangeEvent } from "react";

/** Props of {@link ServersToolbar}. */
export interface IServersToolbarProps {
  /** Text that the names of the listed servers contain. */
  readonly query: string;
  /** `all` or `attention`. */
  readonly view: string;
  /** Called when the user changes the text. */
  readonly onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Called when the user changes the view. */
  readonly onViewChange: (view: string) => void;
}
