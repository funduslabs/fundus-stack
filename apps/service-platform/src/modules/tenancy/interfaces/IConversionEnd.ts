import type { ExecFileException } from "node:child_process";

/** How the child process that converts a logo ended. */
export interface IConversionEnd {
  /** Its error, `null` when it ended by itself without one. */
  readonly error: ExecFileException | null;
  /** What it wrote. */
  readonly output: string;
}
