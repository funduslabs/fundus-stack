import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import type { IBusEvent } from "../interfaces/IBusEvent.ts";
import type { IListenerHandler } from "../interfaces/IListenerHandler.ts";
import type { IModuleListener } from "../interfaces/IModuleListener.ts";
import type { IPayloadOf } from "../interfaces/IPayloadOf.ts";
import { brand } from "./brand.ts";

/**
 * A listener for the `listeners` of `defineModule`: it receives an event from
 * startup on, also while none of the module's pages is open. The handler is
 * loaded on the first event and gets the payload and the platform object.
 *
 * ```ts
 * listeners: [on(handoffOpened, () => import("./listeners/showHandoff.ts").then((file) => file.showHandoff))],
 * ```
 * @param event A browser event or a server event.
 * @param load Loads the handler.
 * @returns The frozen listener.
 */
export function on<TEvent extends IBusEvent>(
  event: TEvent,
  load: () => Promise<IListenerHandler<IPayloadOf<TEvent>>>,
): IModuleListener {
  return brand({ event, load }, SDK_BRANDS.listener);
}
