import { attempt, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IRequestError, splitList } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRealtimeListener } from "../../../interfaces/IRealtimeListener.ts";
import { matchesEventType } from "../../../services/matchesEventType.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IOpenEventStreamArgs } from "../interfaces/IOpenEventStreamArgs.ts";
import { toServerSentEvent } from "./toServerSentEvent.ts";
import { reachesStream } from "./reachesStream.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useRealtimeHub } from "../../../clients/useRealtimeHub.ts";

/** Encodes the text of the stream. */

/**
 * Opens the realtime event stream of the request's principal: listens to
 * the tenant's events on this replica's realtime hub and writes those of
 * the asked types whose audience matches (`reachesStream`), in order, as
 * server-sent events. Starts with a `: connected` comment once listening.
 * Every `durations.eventStreamHeartbeat` it checks the stream's credential
 * again (`input.isCredentialOpen`) and sends a `: ping` comment, or ends the
 * stream once the session or token was signed out, revoked or expired (or
 * the check fails; the client reconnects and authenticates again).
 * Closing the connection stops listening.
 *
 * @param context - The request context.
 * @param input - The asked event types and the check of the stream's credential.
 * @returns The stream, or why it cannot be opened.
 */
export async function openEventStream(
  context: IRequestContext,
  input: IOpenEventStreamArgs,
): Promise<IResult<ReadableStream<Uint8Array>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  let isClosed = false;
  let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
  const write = writerOf(() => (isClosed ? undefined : controller));
  const stopListening = await useRealtimeHub().listen({
    tenantId: tenant.value.id,
    listener: streamListenerOf(context, { ...input, write }),
  });
  let heartbeat: NodeJS.Timeout | undefined;
  const stop = (): void => {
    isClosed = true;
    clearInterval(heartbeat);
    stopListening();
  };
  const beat = async (): Promise<void> => {
    const isOpen = await isStreamOpen(context, input);
    if (isClosed) return;
    if (isOpen) write(": ping\n\n");
    else {
      stop();
      controller?.close();
    }
  };
  return ok(
    new ReadableStream<Uint8Array>({
      start: (streamController) => {
        controller = streamController;
        write(": connected\n\n");
        heartbeat = setInterval(() => void beat(), usePlatformConfig().durations.eventStreamHeartbeat);
      },
      cancel: stop,
    }),
  );
}

/**
 * The listener of one stream: writes the events of the asked types that
 * reach the stream (`reachesStream`), one after the other in the order they
 * came; an event that cannot be checked is left out (logged).
 *
 * @param context - The request context.
 * @param input - The asked event types (`types`, all when absent), the check of the credential and the writer of the stream.
 * @returns The listener.
 */
function streamListenerOf(
  context: IRequestContext,
  input: IOpenEventStreamArgs & { readonly write: (text: string) => void },
): IRealtimeListener {
  const patterns = input.types === undefined ? ["*"] : splitList(input.types);
  let queue: Promise<void> = Promise.resolve();
  return (event) => {
    if (!matchesEventType(patterns, event.type)) return;
    queue = queue.then(async () => {
      const reaches = await attempt(() => reachesStream(context, event));
      if (!reaches.isOk) {
        context.logger.warn("event not checked for a stream", { error: reaches.error });
        return;
      }
      if (!reaches.value) return;
      // A demo may be handed over between two heartbeats; whoever filled it must not hear of it.
      if (context.tenant?.phase !== "handed_over" && !(await isStreamOpen(context, input))) return;
      input.write(toServerSentEvent(event));
    });
  };
}

/**
 * Whether the stream's credential is still open; a failed check (logged)
 * counts as closed.
 *
 * @param context - The request context.
 * @param input - The check of the stream's credential.
 * @returns Whether the stream may go on.
 */
async function isStreamOpen(context: IRequestContext, input: IOpenEventStreamArgs): Promise<boolean> {
  const open = await attempt(() => input.isCredentialOpen(context));
  if (!open.isOk) context.logger.warn("credential of a stream not checked", { error: open.error });
  return open.isOk && open.value;
}

/**
 * The writer of a stream: encodes text and puts it into the stream.
 *
 * @param controllerOf - The controller of the stream; none before it starts and once it is closed.
 * @returns The writer, which writes nothing without a controller.
 */
function writerOf(
  controllerOf: () => ReadableStreamDefaultController<Uint8Array> | undefined,
): (text: string) => void {
  const encoder = new TextEncoder();
  return (text) => controllerOf()?.enqueue(encoder.encode(text));
}
