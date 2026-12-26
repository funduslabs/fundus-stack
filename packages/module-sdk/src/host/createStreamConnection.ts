import { FundusError } from "@fundusstack/platform-sdk/core";

/** The part of an `EventSource` the stream uses; tests pass a fake. */
type EventSourceLike = Pick<EventSource, "close"> & {
  addEventListener(type: "message", listener: (message: MessageEvent) => void): void;
};

/** The constructor of `EventSource`; tests pass a fake. */
export type EventSourceConstructor = new (url: string) => EventSourceLike;

/** The `EventSource` of the stream, opened for one set of types at a time. */
export interface IStreamConnection {
  /** Opens the connection for `types` unless it is open for them already; none for no types. */
  open(types: string): void;
  /** Closes the connection. */
  close(): void;
}

/** What `createStreamConnection` connects to and where the messages of the tenant origin go. */
export interface IStreamConnectionArgs {
  /** The URL of the stream on the tenant origin. */
  readonly url: URL;
  /** The `EventSource` constructor to connect with. */
  readonly Source: EventSourceConstructor;
  /** Receives an error of the connection, e.g. a message from a foreign origin. */
  readonly reportError: (error: unknown) => void;
  /** Receives every message that came from the tenant origin. */
  readonly onMessage: (message: MessageEvent) => void;
}

/**
 * The connection of a stream; a message of another origin closes it.
 *
 * @param args - The URL, the `EventSource` constructor and where errors and messages go.
 * @returns The connection, closed until it is opened for a set of types.
 */
export function createStreamConnection(args: IStreamConnectionArgs): IStreamConnection {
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
