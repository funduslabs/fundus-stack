import { FundusError } from "@fundusstack/core";
import { assertEventTypePattern, matchesEventType } from "../eventTypes.ts";
import type { IServerEventEnvelope } from "../interfaces/IServerEventEnvelope.ts";
import type { IServerEventSource } from "../interfaces/IServerEventSource.ts";
import { isOwnOriginPath } from "../isOwnOriginPath.ts";

/** The platform's realtime stream (ADR 0010, `GET /events`). */
const DEFAULT_URL = "/api/platform/v1/events";

/** The constructor of `EventSource`; tests pass a fake. */
type EventSourceLike = Pick<EventSource, "close"> & {
  addEventListener(type: "message", listener: (message: MessageEvent) => void): void;
};
type EventSourceConstructor = new (url: string) => EventSourceLike;

export interface CreateEventStreamOptions {
  /** Events of any other tenant are dropped. */
  readonly tenantId: string;
  /** Path of the stream on the tenant origin; `/api/platform/v1/events` by default. */
  readonly url?: string;
  readonly EventSource?: EventSourceConstructor;
  /** Called when a message is not an event envelope or a handler throws; `reportError` of the page by default. */
  readonly onError?: (error: unknown) => void;
}

/** Receives one event of the realtime channel. */
export type PlatformEventHandler = (event: IServerEventEnvelope) => void;

/**
 * One connection to the realtime channel, shared by every module of the page
 * through the event bus of `createPlatformRuntime`.
 */
export interface PlatformEventStream extends IServerEventSource {
  /** Subscribes to one event type or a `<slug>.*` wildcard; returns the unsubscribe. */
  subscribe(type: string, handler: PlatformEventHandler): () => void;
  /** Closes the connection and drops every subscription (sign-out, tenant change). */
  close(): void;
}

/**
 * The realtime channel of the host (ADR G-0011 §8.7): one `EventSource` on
 * `GET /events?types=…` for the types every mounted component subscribed
 * to, opened again when that set changes. The channel may lose events;
 * modules refetch through the API.
 */
export function createEventStream(options: CreateEventStreamOptions): PlatformEventStream {
  const path = options.url ?? DEFAULT_URL;
  const origin = globalThis.location?.origin;
  if (origin === undefined || origin === "null") {
    throw new FundusError("internal", "The event stream runs only in a page of the tenant origin.");
  }
  if (!isOwnOriginPath(path)) {
    throw new FundusError("invalid_config", `The event stream is a path of the tenant origin, not ${path}.`);
  }
  const url = new URL(path, origin);
  if (url.origin !== origin) {
    throw new FundusError("invalid_config", `The event stream is a path of the tenant origin, not ${path}.`);
  }
  const Source = options.EventSource ?? globalThis.EventSource;
  const reportError = options.onError ?? ((error: unknown) => globalThis.reportError(error));
  const handlers = new Map<string, Set<PlatformEventHandler>>();
  let source: EventSourceLike | undefined;
  let connectedTypes = "";
  let reconnectQueued = false;
  let closed = false;

  const dispatch = (message: MessageEvent) => {
    // Only the tenant origin speaks on this channel, also after a redirect.
    if (message.origin !== origin) {
      source?.close();
      source = undefined;
      connectedTypes = "";
      reportError(new FundusError("forbidden", `The event stream answered from ${message.origin}.`));
      return;
    }
    let event: IServerEventEnvelope;
    try {
      event = parseEvent(message.data);
    } catch (error) {
      reportError(error);
      return;
    }
    if (event.tenantId !== options.tenantId) return;
    for (const [pattern, subscribers] of handlers) {
      if (!matchesEventType(pattern, event.type)) continue;
      // A copy: a handler may unsubscribe others while the event is delivered.
      for (const handler of Array.from(subscribers)) {
        try {
          handler(event);
        } catch (error) {
          reportError(error);
        }
      }
    }
  };

  /** Opens the connection for the current set of types, once per task. */
  const reconnect = () => {
    if (reconnectQueued) return;
    reconnectQueued = true;
    queueMicrotask(() => {
      reconnectQueued = false;
      if (closed) return;
      const types = [...handlers.keys()].toSorted().join(",");
      if (types === connectedTypes) return;
      source?.close();
      source = undefined;
      connectedTypes = types;
      if (types === "") return;
      const target = new URL(url);
      target.searchParams.set("types", types);
      source = new Source(target.href);
      source.addEventListener("message", dispatch);
    });
  };

  return {
    subscribe(type, handler) {
      assertEventTypePattern(type);
      if (closed) return () => {};
      const subscribers = handlers.get(type) ?? new Set();
      subscribers.add(handler);
      handlers.set(type, subscribers);
      reconnect();
      return () => {
        subscribers.delete(handler);
        if (subscribers.size === 0 && handlers.get(type) === subscribers) handlers.delete(type);
        reconnect();
      };
    },
    close() {
      closed = true;
      handlers.clear();
      source?.close();
      source = undefined;
    },
  };
}

function parseEvent(data: unknown): IServerEventEnvelope {
  const event: unknown = typeof data === "string" ? JSON.parse(data) : undefined;
  if (
    typeof event !== "object" ||
    event === null ||
    !("id" in event && typeof event.id === "string") ||
    !("type" in event && typeof event.type === "string") ||
    !("tenantId" in event && typeof event.tenantId === "string") ||
    !("occurredAt" in event && typeof event.occurredAt === "string") ||
    !("data" in event)
  ) {
    throw new FundusError("internal", "The realtime channel sent a message that is not an event envelope.");
  }
  // Only the members of the small envelope reach the modules.
  const { id, type, tenantId, occurredAt, data: payload } = event;
  const audience = "audience" in event && Array.isArray(event.audience) ? { audience: event.audience } : {};
  return Object.freeze({ id, type, tenantId, occurredAt, data: payload, ...audience });
}
