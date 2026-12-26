import type { components } from "../../../generated/v1.ts";

/** The attributes of an `evaluations` resource. */
export type IEvaluation = components extends {
  schemas: { EvaluationsDocument: { data: { attributes: infer TAttributes } } };
}
  ? TAttributes
  : never;
