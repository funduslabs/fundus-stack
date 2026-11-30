import { splitList } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { matchesEventType } from "../../../shared/matchesEventType.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { OpenEventStreamInput } from "../interfaces/OpenEventStreamInput.ts";
import { toServerSentEvent } from "../mappers/toServerSentEvent.ts";
import { isStreamCredentialOpen } from "./isStreamCredentialOpen.ts";
import { reachesStream } from "./reachesStream.ts";

/** Encodes the text of the stream. */
const encoder = new TextEncoder();

/**
 * Opens the realtime event stream of the request's principal: listens to
 * the tenant's events on this replica's realtime hub and writes those of
 * the asked types whose audience matches (`reachesStream`), in order, as
 * server-sent events. Starts with a `: connected` comment once listening.
 * Every `durations.eventStreamHeartbeat` it checks the stream's credential
 * again (`isStreamCredentialOpen`) and sends a `: ping` comment, or ends the
 * stream once the session or token was signed out, revoked or expired (or
 * the check fails; the client reconnects and authenticates again).
 * Closing the connection stops listening.
 */
export async function openEventStream(
  context: RequestContext,
  input: OpenEventStreamInput,
): Promise<ReadableStream<Uint8Array>> {
  const tenantId = requestTenantOf(context).id;
  const patterns = input.types === undefined ? ["*"] : splitList(input.types);
  let closed = false;
  let queue: Promise<void> = Promise.resolve();
  let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
  const write = (text: string): void => {
    if (!closed) controller?.enqueue(encoder.encode(text));
  };
  const stopListening = await context.realtime.listen({
    tenantId,
    listener: (event) => {
      if (!matchesEventType(patterns, event.type)) return;
      queue = queue
        .then(async () => {
          if (await reachesStream(context, event)) write(toServerSentEvent(event));
        })
        .catch(() => {});
    },
  });
  let heartbeat: NodeJS.Timeout | undefined;
  const stop = (): void => {
    closed = true;
    clearInterval(heartbeat);
    stopListening();
  };
  const beat = async (): Promise<void> => {
    const open = await isStreamCredentialOpen(context).catch(() => false);
    if (closed) return;
    if (open) {
      write(": ping\n\n");
      return;
    }
    stop();
    controller?.close();
  };
  return new ReadableStream<Uint8Array>({
    start: (streamController) => {
      controller = streamController;
      write(": connected\n\n");
      heartbeat = setInterval(() => void beat(), context.config.durations.eventStreamHeartbeat);
    },
    cancel: stop,
  });
}
