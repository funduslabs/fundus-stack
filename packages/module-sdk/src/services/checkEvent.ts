import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import { fieldOf } from "./fieldOf.ts";
import { hasBrand } from "./hasBrand.ts";

/** `<slug>.<name>`, more snake_case names allowed: `handoff.opened`, `handoff.open_requested`. */
const BROWSER_EVENT_ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\.[a-z][a-z0-9]*(?:_[a-z0-9]+)*)+$/u;

/** `<slug>.<resource>.<event>` of policy § 8.11: `platform.user.deleted`, `x-invoices.invoice.paid`. */
const SERVER_EVENT_TYPE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\.[a-z][a-z0-9]*(?:_[a-z0-9]+)*){2}$/u;

/**
 * Why `value` is not an event the bus delivers: a `defineEvent` or
 * `serverEvent` result of this instance of the SDK with a valid id.
 * @param value Anything.
 * @returns The reason, or `undefined` for a valid event.
 */
export function checkEvent(value: unknown): string | undefined {
  if (hasBrand(value, SDK_BRANDS.serverEvent)) {
    const type = fieldOf(value, "id");
    return typeof type === "string" && SERVER_EVENT_TYPE.test(type)
      ? undefined
      : `${JSON.stringify(type)} is not a server event type <slug>.<resource>.<event>`;
  }
  if (!hasBrand(value, SDK_BRANDS.event)) {
    return "the event is not a defineEvent or serverEvent result of the shared module SDK";
  }
  const id = fieldOf(value, "id");
  if (typeof id !== "string" || !BROWSER_EVENT_ID.test(id)) {
    return `${JSON.stringify(id)} is not an event id <slug>.<name>`;
  }
  const direction = fieldOf(value, "direction");
  return direction === "emitted" || direction === "accepted"
    ? undefined
    : `the event ${id} is neither emitted nor accepted`;
}
