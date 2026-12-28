import type { IAppShellContextValue } from "./IAppShellContextValue.ts";

/** The state of an `AppShell`. */
export interface IAppShellState {
  /** What the parts of the shell read from it. */
  readonly shell: IAppShellContextValue;
  /** Whether the navigation drawer is open. */
  readonly isOpen: boolean;
  /** Receives the place below the scrolling area. */
  readonly setFooter: (footer: HTMLDivElement | null) => void;
  /** Receives the area below the top bar. */
  readonly setArea: (area: HTMLDivElement | null) => void;
}
