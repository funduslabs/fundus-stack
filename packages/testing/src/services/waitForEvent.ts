import type { IReceivedPlatformEvent } from "../interfaces/IReceivedPlatformEvent.ts";
import type { IWaitForEventArgs } from "../interfaces/IWaitForEventArgs.ts";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";
import { waitUntil } from "./waitUntil.ts";
import { containsShape } from "./containsShape.ts";

/**
 * Waits for an event of a type, optionally containing a shape.
 *
 * @param world - The scenario's world, whose fake platform records the events it receives.
 * @param input - The event type, the shape it must contain, and how long to wait in milliseconds.
 * @returns The first matching event the fake platform received.
 */
export async function waitForEvent(
  world: IFakePlatformWorld,
  input: IWaitForEventArgs,
): Promise<IReceivedPlatformEvent> {
  return waitUntil(
    () =>
      world.fakePlatform
        .receivedEvents()
        .find(
          (event) =>
            event.type === input.type && (input.shape === undefined || containsShape(event, input.shape)),
        ),
    {
      timeoutMs: input.timeoutMs,
      description: `the event ${input.type}${input.shape === undefined ? "" : ` with ${JSON.stringify(input.shape)}`}; received ${JSON.stringify(world.fakePlatform.receivedEvents())}`,
    },
  );
}
