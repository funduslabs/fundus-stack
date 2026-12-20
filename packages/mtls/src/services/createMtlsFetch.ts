import { Agent, fetch as undiciFetch } from "undici";
import type { IMtlsFetch } from "../interfaces/IMtlsFetch.ts";
import type { IMtlsRequestInit } from "../interfaces/IMtlsRequestInit.ts";
import type { ITlsIdentity } from "../interfaces/ITlsIdentity.ts";
import type { ITlsMaterial } from "../interfaces/ITlsMaterial.ts";
import { useTlsMaterial } from "../clients/useTlsMaterial.ts";
import { toResponseBody } from "./toResponseBody.ts";
import { IDLE_CONNECTION_TIMEOUT_MS } from "../constants/IDLE_CONNECTION_TIMEOUT_MS.ts";
import { isConnectionReset } from "./isConnectionReset.ts";
import { isReplayableRequest } from "./isReplayableRequest.ts";

/**
 * A `fetch` over mutual TLS, built on undici: it presents the identity's
 * certificate and accepts a server only with a certificate of the
 * identity's authority for the host name of the URL. A URL that is not
 * `https:` is refused; there is no fallback to plain HTTP. When the files
 * change, the next request uses new connections, and the old ones close
 * once their requests have finished. A kept-alive connection closes after
 * `IDLE_CONNECTION_TIMEOUT_MS` unused. A request whose connection breaks
 * before the answer, as when the server closes it just as the request is
 * sent, is sent once more on a new connection if it can be replayed: an
 * idempotent method or an `Idempotency-Key`, and no stream as its body.
 *
 * @param identity - The TLS identity of the client.
 * @returns The `fetch`, or `undefined` for an identity this package did not make.
 */
export function createMtlsFetch(identity: ITlsIdentity): IMtlsFetch | undefined {
  const material = useTlsMaterial().get(identity);
  if (material === undefined) return undefined;
  const state = { version: identity.version(), dispatcher: dispatcherOf(material()) };
  const currentDispatcher = (): Agent => {
    const version = identity.version();
    if (version === state.version) return state.dispatcher;
    const retired = state.dispatcher;
    state.dispatcher = dispatcherOf(material());
    state.version = version;
    void retired.close().catch(() => undefined);
    return state.dispatcher;
  };
  return {
    fetch: async (input, init) => {
      if (new URL(input).protocol !== "https:") {
        return Promise.reject(new TypeError("Only https: URLs are fetched over mutual TLS."));
      }
      const send = (): ReturnType<typeof undiciFetch> =>
        undiciFetch(input, { ...undiciInitOf(init), dispatcher: currentDispatcher() });
      const response = await send().catch((error: unknown) => {
        const isRetried =
          isConnectionReset(error) && isReplayableRequest(init) && init?.signal?.aborted !== true;
        return isRetried ? send() : Promise.reject(error);
      });
      return new Response(toResponseBody(response.body), {
        status: response.status,
        statusText: response.statusText,
        headers: new Headers([...response.headers]),
      });
    },
    close: () => state.dispatcher.close(),
  };
}

/** The request options for undici, without the options that are not set. */
function undiciInitOf(init: IMtlsRequestInit | undefined): Parameters<typeof undiciFetch>[1] {
  return {
    method: init?.method ?? "GET",
    headers: headersOf(init),
    ...optionalInitOf(init),
  };
}

/** The headers of the request as pairs of name and value. */
function headersOf(init: IMtlsRequestInit | undefined): [string, string][] {
  return init?.headers instanceof Headers ? [...init.headers] : Object.entries(init?.headers ?? {});
}

/** The options of the request that are set: body, duplex, signal and redirect. */
function optionalInitOf(init: IMtlsRequestInit | undefined): Parameters<typeof undiciFetch>[1] {
  return {
    ...(init?.body === undefined ? {} : { body: init.body }),
    ...(init?.duplex === undefined ? {} : { duplex: init.duplex }),
    ...(init?.signal === undefined ? {} : { signal: init.signal }),
    ...(init?.redirect === undefined ? {} : { redirect: init.redirect }),
  };
}

/** An undici agent with the certificate, key and authority of the files. */
function dispatcherOf(material: ITlsMaterial): Agent {
  return new Agent({
    // Also caps the `Keep-Alive: timeout` a server announces.
    keepAliveTimeout: IDLE_CONNECTION_TIMEOUT_MS,
    keepAliveMaxTimeout: IDLE_CONNECTION_TIMEOUT_MS,
    connect: {
      cert: material.certificate,
      key: material.privateKey,
      ca: [...material.authorities],
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },
  });
}
