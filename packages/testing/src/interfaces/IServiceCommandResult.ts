/**
 * How a command in a container of a service's image ended.
 */
export interface IServiceCommandResult {
  /** Exit code of the command. */
  readonly exitCode: number;
  /** What it wrote to stdout. */
  readonly stdout: string;
  /** What it wrote to stderr. */
  readonly stderr: string;
}
