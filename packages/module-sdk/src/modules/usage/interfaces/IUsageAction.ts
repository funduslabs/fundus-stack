import type { ILiteral } from "./ILiteral.ts";

/** An action in a flow. The names are snake_case and written in the code, never made from data. */
export type IUsageAction<TFlow extends string = string> =
  | { readonly name: "flow_started"; readonly flow: TFlow & ILiteral<TFlow> }
  | {
      readonly name: "flow_succeeded" | "flow_cancelled";
      readonly flow: TFlow & ILiteral<TFlow>;
      /** The time since the flow started, in milliseconds. */
      readonly durationMs: number;
    }
  | {
      readonly name: "flow_failed";
      readonly flow: TFlow & ILiteral<TFlow>;
      /** The error of the refusal, of which only the code is reported; without one, the check of the form refused. */
      readonly error?: unknown;
    };
