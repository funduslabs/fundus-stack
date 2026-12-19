import { attempt, type IResult, ok } from "@fundusstack/core";
import { type IRequestError, splitList } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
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
 */
export async function openEventStream(
  context: IRequestContext,
  input: IOpenEventStreamArgs,
): Promise<IResult<ReadableStream<Uint8Array>, IRequestError>> {
  const encoder = new TextEncoder();
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const patterns = input.types === undefined ? ["*"] : splitList(input.types);
  let isClosed = false;
  let queue: Promise<void> = Promise.resolve();
  let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
  const write = (text: string): void => {
    if (!isClosed) controller?.enqueue(encoder.encode(text));
  };
  const stopListening = await useRealtimeHub().listen({
    tenantId,
    listener: (event) => {
      if (!matchesEventType(patterns, event.type)) return;
      queue = queue.then(async () => {
        const reaches = await attempt(() => reachesStream(context, event));
        if (!reaches.isOk) {
          context.logger.warn("event not checked for a stream", { error: reaches.error });
          return;
        }
        if (reaches.value) write(toServerSentEvent(event));
      });
    },
  });
  let heartbeat: NodeJS.Timeout | undefined;
  const stop = (): void => {
    isClosed = true;
    clearInterval(heartbeat);
    stopListening();
  };
  const beat = async (): Promise<void> => {
    const open = await attempt(() => input.isCredentialOpen(context));
    if (!open.isOk) context.logger.warn("credential of a stream not checked", { error: open.error });
    if (isClosed) return;
    if (open.isOk && open.value) {
      write(": ping\n\n");
      return;
    }
    stop();
    controller?.close();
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
