import { attempt, ERROR_CODES, err, type IResult } from "@fundusstack/core";
import {
  createErrorHandler,
  createErrorMiddleware,
  createRequestFieldsMiddleware,
  type ProtectedAddressGuard,
  type RequestError,
  readRequestFields,
  toHttpError,
  WAY_OUT_HEADERS,
} from "@fundusstack/server";
import { H3, type H3Event } from "nitro/h3";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { wayOutError } from "../errors/wayOutError.ts";
import { authenticateWayOutCall } from "./authenticateWayOutCall.ts";
import { callTarget } from "./callTarget.ts";

/**
 * The HTTP application of the way out, apart from the public one: every
 * request is a call to the URL its `x-fundus-url` header names, with its
 * method, headers and body. It writes the one access log entry of each call,
 * with the host instead of the path (policy § 10.4 (1)).
 *
 * @param input - The application and the address guard.
 * @returns The application.
 */
export function createWayOutApp(input: {
  readonly application: ApplicationContext;
  readonly guard: ProtectedAddressGuard;
}): H3 {
  const applicationOf = (): ApplicationContext => input.application;
  const handleError = createErrorHandler({ applicationOf });
  const app = new H3();
  app.use(createRequestFieldsMiddleware({ applicationOf }));
  app.use(createErrorMiddleware({ applicationOf }));
  app.all("/**", async (event: H3Event) => {
    const fields = readRequestFields(event);
    if (!fields.isOk) return handleError(toHttpError(wayOutError(fields.error)), event);
    const url = targetOf(event.req.headers);
    // Whatever fails is the gateway's answer and marked as such, never taken for the target's.
    const handled = await attempt(() => handleCall({ ...input, request: event.req, url }));
    const { answer, tenantId } = handled.isOk ? handled.value : { answer: err(failed(handled.error)) };
    fields.value.accessLogger.info("request", {
      method: event.req.method,
      host: url?.host,
      status: answer.isOk ? answer.value.status : ERROR_CODES[answer.error.code].status,
      durationMs: Date.now() - fields.value.receivedAt,
      ...(tenantId === undefined ? {} : { tenantId }),
    });
    return answer.isOk ? answer.value : handleError(toHttpError(answer.error), event);
  });
  return app;
}

/** Authenticates the service and makes its call: the answer, and the tenant once it is known. */
async function handleCall(input: {
  readonly application: ApplicationContext;
  readonly guard: ProtectedAddressGuard;
  readonly request: Request;
  readonly url: URL | undefined;
}): Promise<{ readonly answer: IResult<Response, RequestError>; readonly tenantId?: string }> {
  const caller = await authenticateWayOutCall(input);
  if (!caller.isOk) return { answer: caller };
  const { tenantId } = caller.value;
  const { url } = input;
  if (url === undefined) return { answer: err(invalidTarget()), tenantId };
  return { answer: await callTarget({ ...input, tenantId, url }), tenantId };
}

/** The `500` of a call the gateway failed at. */
function failed(cause: unknown): RequestError {
  return wayOutError({ code: "internal", detail: "The call failed.", cause });
}

/** The URL the request asks for, only `http:` and `https:`. */
function targetOf(headers: Headers): URL | undefined {
  const url = URL.parse(headers.get(WAY_OUT_HEADERS.url) ?? "");
  return url?.protocol === "https:" || url?.protocol === "http:" ? url : undefined;
}

/** The error of a request without a URL to call. */
function invalidTarget(): RequestError {
  return wayOutError({
    code: "invalid_request",
    detail: `${WAY_OUT_HEADERS.url} must hold an http: or https: URL.`,
  });
}
