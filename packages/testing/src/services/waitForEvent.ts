import type { ReceivedPlatformEvent } from "../interfaces/ReceivedPlatformEvent.ts";
import type { EventWaitInput } from "../interfaces/EventWaitInput.ts";
import type { FakePlatformWorld } from "../interfaces/FakePlatformWorld.ts";
import { waitUntil } from "./waitUntil.ts";
import { containsShape } from "./containsShape.ts";

/** Waits for an event of a type, optionally containing a shape. */
export async function waitForEvent(
  world: FakePlatformWorld,
  input: EventWaitInput,
): Promise<ReceivedPlatformEvent> {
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
