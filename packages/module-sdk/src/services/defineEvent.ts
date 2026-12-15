import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import type { IEvent } from "../interfaces/IEvent.ts";
import { brand } from "./brand.ts";

/**
 * Defines a browser event of the host or a module. Its owner publishes it in
 * its contracts package; its `id` starts with the owner's slug. Browser
 * events never leave the tab.
 *
 * ```ts
 * export const handoffOpened = defineEvent({
 *   id: "handoff.opened",
 *   direction: "emitted",
 *   description: "The user opened a handoff.",
 *   payload: type<{ handoffId: string }>(),
 * });
 * ```
 * @param definition The id, the direction, the description and the type of the payload.
 * @returns The frozen event, which types `usePublish`, `useEvent` and `on`.
 */
export function defineEvent<TPayload>(definition: IEvent<TPayload>): IEvent<TPayload> {
  return brand(definition, SDK_BRANDS.event);
}
