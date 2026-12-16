/**
 * How a server command of the platform ended.
 */
export interface CommandResult {
  /** Exit code of the process. */
  readonly exitCode: number;
  /** What it wrote to stdout. */
  readonly stdout: string;
  /** What it wrote to stderr. */
  readonly stderr: string;
}
