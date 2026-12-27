import { FundusError, type IErrorCode, isErrorCode } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "../interfaces/Platform.ts";
import type { Language } from "../languages.ts";
import { isOwnOriginPath } from "../isOwnOriginPath.ts";
import { createTraceparent } from "./createTraceparent.ts";

/** Headers a module never sets: the session is the browser's, credentials are the platform's. */
const FORBIDDEN_HEADERS = ["authorization", "cookie", "proxy-authorization"] as const;

/** Error codes for answers without an error document, by HTTP status. */
const CODE_BY_STATUS: Readonly<Record<number, IErrorCode>> = {
  400: "bad_request",
  401: "unauthenticated",
  403: "forbidden",
  404: "not_found",
  409: "conflict",
  429: "rate_limited",
} as const;

/** The SDK's own user-facing texts , by language. */
const MESSAGES: Readonly<Record<Language, { failed: (status: number) => string; unreachable: string }>> = {
  en: {
    failed: (status) => `The request failed (${status}).`,
    unreachable: "The platform could not be reached.",
  },
  de: {
    failed: (status) => `Die Anfrage ist fehlgeschlagen (${status}).`,
    unreachable: "Die Plattform ist nicht erreichbar.",
  },
} as const;

/** What `createPlatformFetch` sends with and which language it reports in. */
export interface CreatePlatformFetchOptions {
  /** Sends the request; the browser's `fetch` by default (tests pass their own). */
  readonly send?: (request: Request) => Promise<Response>;
  /** Language of the SDK's own error messages. */
  readonly language?: Language;
}

/**
 * The `fetch` of a platform object: only paths of the page's
 * own origin, with the session cookie (`credentials: "same-origin"`), never
 * a credential header of the module, with `traceparent`
 * added, without following redirects. A JSON:API (or problem) error answer
 * is thrown as `FundusError` with its `code`, `detail`, status, every
 * error object in `details.errors` and `Retry-After` in seconds in
 * `details.retryAfter`.
 *
 * @param options - The function that sends the request and the language of the SDK's own error messages.
 * @returns A `fetch` that refuses foreign origins and credential headers and throws `FundusError` for error answers.
 */
export function createPlatformFetch(options: CreatePlatformFetchOptions = {}): PlatformFetch {
  const send = options.send ?? ((request: Request) => globalThis.fetch(request));
  const messages = MESSAGES[options.language ?? "en"];
  return async (input, init) => {
    const url = toSameOriginUrl(input);
    // Checked before a Request exists: browsers drop Cookie and Proxy-Authorization silently.
    assertNoCredentialHeaders(new Headers(init?.headers));
    const request = input instanceof Request ? new Request(input, init) : new Request(url, init);
    assertNoCredentialHeaders(request.headers);
    const headers = new Headers(request.headers);
    if (!headers.has("traceparent")) headers.set("traceparent", createTraceparent());
    const sent = new Request(request, { headers, credentials: "same-origin", redirect: "error" });
    let response: Response;
    try {
      response = await send(sent);
    } catch (error) {
      if (sent.signal.aborted) throw error;
      throw new FundusError("unavailable", messages.unreachable, { status: 503, cause: error });
    }
    if (response.ok) return response;
    throw await toFundusError(response, messages.failed(response.status));
  };
}

function assertNoCredentialHeaders(headers: Headers): void {
  for (const header of FORBIDDEN_HEADERS) {
    if (headers.has(header)) {
      throw new FundusError("forbidden", `A module does not set the ${header} header; the platform does.`);
    }
  }
}

/** The URL of `input` on the page's origin; anything else is refused. */
function toSameOriginUrl(input: string | URL | Request): URL {
  const origin = globalThis.location?.origin;
  if (origin === undefined || origin === "null") {
    throw new FundusError("internal", "The platform's fetch runs only in a page of the tenant origin.");
  }
  if (typeof input === "string" && !isOwnOriginPath(input)) {
    throw new FundusError("forbidden", `A module fetches relative paths only, not ${JSON.stringify(input)}.`);
  }
  const url =
    typeof input === "string"
      ? new URL(input, origin)
      : new URL(input instanceof Request ? input.url : input.href);
  if (url.origin !== origin) {
    throw new FundusError("forbidden", `A module reaches only its own origin ${origin}, not ${url.origin}.`);
  }
  return url;
}

async function toFundusError(response: Response, fallback: string): Promise<FundusError> {
  const body = await readJson(response);
  const errors = readErrorObjects(body);
  const first = errors[0];
  const sent = first?.["code"] ?? bodyField(body, "code");
  const code = isErrorCode(sent) ? sent : (CODE_BY_STATUS[response.status] ?? "internal");
  return new FundusError(code, messageOf(first, body, fallback), {
    status: response.status,
    details: { errors: errors.map(errorDetailOf), ...readRetryAfter(response) },
  });
}

/** The message of an error answer: the detail or title of its first error or of the body. */
function messageOf(
  first: Readonly<Record<string, unknown>> | undefined,
  body: unknown,
  fallback: string,
): string {
  return (
    textOf(first?.["detail"]) ??
    textOf(first?.["title"]) ??
    textOf(bodyField(body, "detail")) ??
    textOf(bodyField(body, "title")) ??
    fallback
  );
}

/** The code, detail, source and meta of one error object, each only if it is set. */
function errorDetailOf(error: Readonly<Record<string, unknown>>): Record<string, unknown> {
  return {
    ...(textOf(error["code"]) === undefined ? {} : { code: error["code"] }),
    ...(textOf(error["detail"]) === undefined ? {} : { detail: error["detail"] }),
    ...(typeof error["source"] === "object" && error["source"] !== null ? { source: error["source"] } : {}),
    ...(typeof error["meta"] === "object" && error["meta"] !== null ? { meta: error["meta"] } : {}),
  };
}

/** `Retry-After` of an answer in seconds, as `{ retryAfter }`; empty without one. */
function readRetryAfter(response: Response): { retryAfter?: number } {
  const retryAfter = Number(response.headers.get("retry-after") ?? Number.NaN);
  return Number.isFinite(retryAfter) ? { retryAfter } : {};
}

/** The JSON body of an error answer; `undefined` for any other body. */
async function readJson(response: Response): Promise<unknown> {
  if (!/json/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    return undefined;
  }
  return response.json().catch(() => undefined);
}

function readErrorObjects(body: unknown): readonly Record<string, unknown>[] {
  const errors = bodyField(body, "errors");
  if (!Array.isArray(errors)) return [];
  return errors.filter(
    (error): error is Record<string, unknown> => typeof error === "object" && error !== null,
  );
}

function bodyField(body: unknown, name: string): unknown {
  const field: unknown = typeof body === "object" && body !== null ? Reflect.get(body, name) : undefined;
  return field;
}

function textOf(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}
