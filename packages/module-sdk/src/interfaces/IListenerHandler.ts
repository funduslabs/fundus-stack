import type { Platform } from "./Platform.ts";

/**
 * The handler of a listener of `on`: it gets the payload and the platform
 * object of its module. A rejected promise reaches only the host's log.
 */
export interface IListenerHandler<TPayload> {
  (payload: TPayload, platform: Platform): void | Promise<void>;
}
