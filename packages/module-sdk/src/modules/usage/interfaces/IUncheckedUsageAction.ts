/** An action as it arrives at runtime, from a module that may not be type-checked. */
export interface IUncheckedUsageAction {
  /** The name of the action. */
  readonly name: string;
  /** The name of the flow. */
  readonly flow: string;
  /** The time since the flow started, in milliseconds. */
  readonly durationMs?: number;
  /** The error of a refusal. */
  readonly error?: unknown;
}
