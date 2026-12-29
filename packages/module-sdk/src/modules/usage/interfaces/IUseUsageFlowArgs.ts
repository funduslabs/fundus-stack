import type { ILiteral } from "./ILiteral.ts";

/** The arguments of `useUsageFlow`. */
export interface IUseUsageFlowArgs<TFlow extends string> {
  /** The name of the flow in snake_case, written in the code. */
  readonly flow: TFlow & ILiteral<TFlow>;
  /** Whether the form or dialog is open; `true` by default, for a component that is mounted only while it is. */
  readonly isOpen?: boolean;
}
