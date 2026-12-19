import { FundusError } from "@fundusstack/core";
import { assertEventTypePattern, matchesEventType } from "../eventTypes.ts";
import type { IServerEventEnvelope } from "../interfaces/IServerEventEnvelope.ts";
import type { IServerEventSource } from "../interfaces/IServerEventSource.ts";
import { isOwnOriginPath } from "../isOwnOriginPath.ts";

/** The platform's realtime stream, `GET /events`. */
const DEFAULT_URL = "/api/platform/v1/events";

/** The constructor of `EventSource`; tests pass a fake. */
type EventSourceLike = Pick<EventSource, "close"> & {
  addEventListener(type: "message", listener: (message: MessageEvent) => void): void;
};
type EventSourceConstructor = new (url: string) => EventSourceLike;

/** What `createEventStream` connects to and filters by. */
export interface CreateEventStreamOptions {
  /** Events of any other tenant are dropped. */
  readonly tenantId: string;
  /** Path of the stream on the tenant origin; `/api/platform/v1/events` by default. */
  readonly url?: string;
  /** The `EventSource` constructor to connect with; the page's own by default. */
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

/** The `EventSource` of the stream, opened for one set of types at a time. */
interface IStreamConnection {
  /** Opens the connection for `types` unless it is open for them already; none for no types. */
  open(types: string): void;
  /** Closes the connection. */
  close(): void;
}

/** What `createConnection` connects to and where the messages of the tenant origin go. */
interface IStreamConnectionArgs {
  /** The URL of the stream on the tenant origin. */
  readonly url: URL;
  /** The `EventSource` constructor to connect with. */
  readonly Source: EventSourceConstructor;
  /** Receives an error of the connection, e.g. a message from a foreign origin. */
  readonly reportError: (error: unknown) => void;
  /** Receives every message that came from the tenant origin. */
  readonly onMessage: (message: MessageEvent) => void;
}

/** A message of the stream and where its event goes. */
interface IDispatchArgs {
  /** The message to parse and deliver. */
  readonly message: MessageEvent;
  /** The tenant whose events are delivered; others are dropped. */
  readonly tenantId: string;
  /** The subscribers, by event type or wildcard. */
  readonly handlers: ReadonlyMap<string, ReadonlySet<PlatformEventHandler>>;
  /** Receives a malformed message or the error a handler threw. */
  readonly reportError: (error: unknown) => void;
}

/**
 * The realtime channel of the host: one `EventSource` on
 * `GET /events?types=…` for the types every mounted component subscribed
 * to, opened again when that set changes. The channel may lose events;
 * modules refetch through the API.
 *
 * @param options - The tenant whose events are delivered, and optionally the stream path, `EventSource` and error handler.
 * @returns The stream to subscribe to by event type; throws `invalid_config` for a path outside the tenant origin.
 */
export function createEventStream(options: CreateEventStreamOptions): PlatformEventStream {
  const url = streamUrl(options.url ?? DEFAULT_URL);
  const reportError = options.onError ?? ((error: unknown) => globalThis.reportError(error));
  const handlers = new Map<string, Set<PlatformEventHandler>>();
  const connection = createConnection({
    url,
    Source: options.EventSource ?? globalThis.EventSource,
    reportError,
    onMessage: (message) => dispatch({ message, tenantId: options.tenantId, handlers, reportError }),
  });
  let reconnectQueued = false;
  let closed = false;
  /** Opens the connection for the current set of types, once per task. */
  const reconnect = () => {
    if (reconnectQueued) return;
    reconnectQueued = true;
    queueMicrotask(() => {
      reconnectQueued = false;
      if (!closed) connection.open([...handlers.keys()].toSorted().join(","));
    });
  };
  return {
    subscribe(type, handler) {
      assertEventTypePattern(type);
      if (closed) return () => {};
      const unsubscribe = addHandler(handlers, type, handler);
      reconnect();
      return () => {
        unsubscribe();
        reconnect();
      };
    },
    close() {
      closed = true;
      handlers.clear();
      connection.close();
    },
  };
}

/** The URL of the stream at `path`, which must be a path of the tenant origin of the page. */
function streamUrl(path: string): URL {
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
  return url;
}

/** The connection of a stream; a message of another origin closes it. */
function createConnection(args: IStreamConnectionArgs): IStreamConnection {
  let source: EventSourceLike | undefined;
  let connectedTypes = "";
  const drop = (types: string) => {
    source?.close();
    source = undefined;
    connectedTypes = types;
  };
  const onMessage = (message: MessageEvent) => {
    // Only the tenant origin speaks on this channel, also after a redirect.
    if (message.origin !== args.url.origin) {
      drop("");
      args.reportError(new FundusError("forbidden", `The event stream answered from ${message.origin}.`));
      return;
    }
    args.onMessage(message);
  };
  return {
    open(types) {
      if (types === connectedTypes) return;
      drop(types);
      if (types === "") return;
      const target = new URL(args.url);
      target.searchParams.set("types", types);
      source = new args.Source(target.href);
      source.addEventListener("message", onMessage);
    },
    close() {
      source?.close();
      source = undefined;
    },
  };
}

/** Delivers the event of a message to the subscribers of its type, if it is of the tenant. */
function dispatch({ message, tenantId, handlers, reportError }: IDispatchArgs): void {
  let event: IServerEventEnvelope;
  try {
    event = parseEvent(message.data);
  } catch (error) {
    reportError(error);
    return;
  }
  if (event.tenantId !== tenantId) return;
  for (const [pattern, subscribers] of handlers) {
    if (!matchesEventType(pattern, event.type)) continue;
    deliverEvent(subscribers, event, reportError);
  }
}

/** Adds a subscriber of `type`; returns the function that removes it. */
function addHandler(
  handlers: Map<string, Set<PlatformEventHandler>>,
  type: string,
  handler: PlatformEventHandler,
): () => void {
  const subscribers = handlers.get(type) ?? new Set();
  subscribers.add(handler);
  handlers.set(type, subscribers);
  return () => {
    subscribers.delete(handler);
    if (subscribers.size === 0 && handlers.get(type) === subscribers) handlers.delete(type);
  };
}

/** Calls every subscriber with `event`; the error of one goes to `reportError`. */
function deliverEvent(
  subscribers: ReadonlySet<PlatformEventHandler>,
  event: IServerEventEnvelope,
  reportError: (error: unknown) => void,
): void {
  // A copy: a handler may unsubscribe others while the event is delivered.
  for (const handler of Array.from(subscribers)) {
    try {
      handler(event);
    } catch (error) {
      reportError(error);
    }
  }
}

function parseEvent(data: unknown): IServerEventEnvelope {
  const parsed: unknown = typeof data === "string" ? JSON.parse(data) : undefined;
  const envelope = typeof parsed === "object" && parsed !== null ? envelopeOf(parsed) : undefined;
  if (envelope === undefined) {
    throw new FundusError("internal", "The realtime channel sent a message that is not an event envelope.");
  }
  return envelope;
}

/** The frozen envelope of a parsed message; `undefined` if it is none. */
function envelopeOf(event: object): IServerEventEnvelope | undefined {
  if (
    !("id" in event && typeof event.id === "string") ||
    !("type" in event && typeof event.type === "string") ||
    !("tenantId" in event && typeof event.tenantId === "string") ||
    !("occurredAt" in event && typeof event.occurredAt === "string") ||
    !("data" in event)
  ) {
    return undefined;
  }
  // Only the members of the small envelope reach the modules.
  const { id, type, tenantId, occurredAt, data: payload } = event;
  return Object.freeze({ id, type, tenantId, occurredAt, data: payload, ...audienceOf(event) });
}

/** The `audience` of an event as `{ audience }`; empty without a list. */
function audienceOf(event: object): Pick<IServerEventEnvelope, "audience"> {
  const audience: unknown = Reflect.get(event, "audience");
  return Array.isArray(audience) ? { audience } : {};
}
