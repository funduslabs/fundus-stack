import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import type { IServerEvent } from "../interfaces/IServerEvent.ts";
import { brand } from "./brand.ts";
import { type } from "./type.ts";

/**
 * Refers to an event type of the realtime channel. It can be received with
 * `useEvent` and `on`, never published; handlers get its envelope.
 *
 * ```ts
 * const userDeleted = serverEvent<{ userId: string }>("platform.user.deleted");
 * ```
 * @param eventType `<slug>.<resource>.<event>` of the publishing service.
 * @returns The frozen server event.
 */
export function serverEvent<TData>(eventType: string): IServerEvent<TData> {
  return brand({ id: eventType, data: type<TData>() }, SDK_BRANDS.serverEvent);
}
