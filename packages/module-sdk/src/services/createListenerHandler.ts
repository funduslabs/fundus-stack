import { err, type IError, ok, type IResult } from "@fundusstack/platform-sdk/core";
import type { IEventHandler } from "../interfaces/IEventHandler.ts";
import type { IListenArgs } from "../interfaces/IListenArgs.ts";
import type { IListenerHandler } from "../interfaces/IListenerHandler.ts";
import type { IModuleListener } from "../interfaces/IModuleListener.ts";
import { isListenerHandler } from "./isListenerHandler.ts";

/**
 * The receiver of a listener of `on`: it loads the handler once, on the
 * first event while the module is active, and calls it with every payload
 * and the module's platform object, in the order the events arrived.
 * @param args The listener, the module's platform object and whether the module is active.
 * @param onError Gets a failed `load` once and every error of the handler.
 * @returns The receiver to subscribe.
 */
export function createListenerHandler(
  { listener, platform, isActive = () => true }: IListenArgs,
  onError: (error: unknown) => void,
): IEventHandler<unknown> {
  let loaded: Promise<IResult<IListenerHandler<unknown>, IError>> | undefined;
  return (payload) => {
    if (!isActive()) return;
    if (loaded === undefined) {
      loaded = loadHandler(listener);
      void loaded.then((result) => (result.isOk ? undefined : onError(result.error)));
    }
    void loaded
      .then(async (result) => {
        if (result.isOk) await result.value(payload, platform);
      })
      .catch(onError);
  };
}

/** Loads the handler of a listener. */
async function loadHandler(listener: IModuleListener): Promise<IResult<IListenerHandler<unknown>, IError>> {
  const detail = `The listener of ${listener.event.id} did not load a function.`;
  try {
    const handler = await listener.load();
    return isListenerHandler(handler) ? ok(handler) : err({ code: "invalid_config", detail });
  } catch (cause) {
    return err({ code: "invalid_config", detail, cause });
  }
}
