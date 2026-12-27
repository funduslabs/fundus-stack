import type { IUrlControlSource } from "./IUrlControlSource.ts";

/** Props of `UrlSourceSwitch`. */
export interface IUrlSourceSwitchProps {
  /** The sources to choose from. */
  readonly sources: readonly IUrlControlSource[];
  /** The id of the chosen source; `null` for a custom URL. */
  readonly sourceId: string | null;
  /** Called with the id of the source the user switched to, `null` for a custom URL. */
  readonly onSourceChange: ((sourceId: string | null) => void) | undefined;
  /** The choice cannot be changed. */
  readonly disabled: boolean | undefined;
}
