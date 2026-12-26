import type { IUrlControlProblem } from "../../urlControls/interfaces/IUrlControlProblem.ts";
import type { IUrlMatch } from "./IUrlMatch.ts";
import type { IUrlSource } from "./IUrlSource.ts";

/** What a `UrlField` shows, and what the user does in it. */
export interface IUrlFieldState {
  /** The sources the user can switch to. */
  readonly sources: readonly IUrlSource[];
  /** The source the user is in; `undefined` for a custom URL. */
  readonly source: IUrlSource | undefined;
  /** The address of the source with the URL. */
  readonly address: IUrlMatch["address"];
  /** What is wrong with the address: it cannot be chosen any more, or the source no longer has it. */
  readonly problem: IUrlControlProblem | undefined;
  /** Takes what the user types as a custom URL. */
  readonly handleValueChange: (value: string) => void;
  /** Switches to a source, or to a custom URL with `null`. */
  readonly handleSourceChange: (id: string | null) => void;
}
