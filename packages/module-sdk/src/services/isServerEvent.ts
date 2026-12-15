import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";

/**
 * Whether an event is a `serverEvent` result of this instance of the SDK.
 * @param event A browser event or a server event.
 * @returns `true` for a server event.
 */
export function isServerEvent(event: object): boolean {
  return Object.getPrototypeOf(event) === SDK_BRANDS.serverEvent;
}
