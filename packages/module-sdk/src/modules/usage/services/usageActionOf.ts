import { CUSTOMER_MODULE } from "../constants/CUSTOMER_MODULE.ts";
import type { IUncheckedUsageAction } from "../interfaces/IUncheckedUsageAction.ts";
import type { IUsageEventContent } from "../interfaces/IUsageEventContent.ts";
import { isUsageName } from "./isUsageName.ts";
import { usageErrorCodeOf } from "./usageErrorCodeOf.ts";

/**
 * The event of an action, with only the properties the event has.
 *
 * @param product The product of the module that reports it.
 * @param action The action, which may come from code without types.
 * @returns The event, or `undefined` for an unknown action, a flow whose name is not one and any flow of the
 *   module of a customer, whose name could name the customer.
 */
export function usageActionOf(
  product: string,
  { name, flow, durationMs = 0, error }: IUncheckedUsageAction,
): IUsageEventContent | undefined {
  if (product === CUSTOMER_MODULE || !isUsageName(flow)) return undefined;
  switch (name) {
    case "flow_started":
      return { name, properties: { product, flow } };
    case "flow_succeeded":
    case "flow_cancelled":
      return { name, properties: { product, flow, duration_ms: millisecondsOf(durationMs) } };
    case "flow_failed": {
      const code = error === undefined ? "validation_failed" : (usageErrorCodeOf(error) ?? "unknown");
      return { name, properties: { product, flow, error_code: code } };
    }
    default:
      return undefined;
  }
}

/** Whole milliseconds, never negative or endless. */
function millisecondsOf(duration: number): number {
  return Number.isFinite(duration) ? Math.max(0, Math.round(duration)) : 0;
}
