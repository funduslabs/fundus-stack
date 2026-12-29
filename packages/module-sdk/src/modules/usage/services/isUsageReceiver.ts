import { fieldOf } from "../../../services/fieldOf.ts";
import type { IUsageReceiver } from "../interfaces/IUsageReceiver.ts";

/**
 * Whether the value a plugin loaded is a receiver of usage events.
 *
 * @param value The loaded value.
 * @returns Whether it can be added.
 */
export function isUsageReceiver(value: unknown): value is IUsageReceiver {
  if (typeof value !== "object" || value === null) return false;
  const onPageAnnounced = fieldOf(value, "onPageAnnounced");
  return (
    typeof fieldOf(value, "onEvent") === "function" &&
    (onPageAnnounced === undefined || typeof onPageAnnounced === "function")
  );
}
