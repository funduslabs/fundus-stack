import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { createWayOutFetch, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IFetchThroughWayOutArgs } from "../interfaces/IFetchThroughWayOutArgs.ts";
import type { IWayOutAnswer } from "../interfaces/IWayOutAnswer.ts";
import { signWayOutJwt } from "./signWayOutJwt.ts";
import { useInternalFetch } from "../clients/useInternalFetch.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Calls a URL through the way out of the gateway (policy § 9.5 (6)) and
 * reads its whole answer: the gateway checks the address it connects to,
 * a redirect is not followed but answered as it is, and time and size are
 * limited. Fails with `internal` when the way out gives no answer, the
 * answer takes too long or is larger than `maxBytes`.
 *
 * @param input - The URL, the tenant, the request and the limits.
 * @returns The status, content type and body, or why there is none.
 */
export async function fetchThroughWayOut(
  input: IFetchThroughWayOutArgs,
): Promise<IResult<IWayOutAnswer, IRequestError>> {
  const jwt = await signWayOutJwt(input.tenant);
  if (!jwt.isOk) return failure("No JWT for the way out.", jwt.error);
  const send = createWayOutFetch({
    wayOutUrl: usePlatformConfig().wayOut.url,
    token: async () => jwt.value.token,
    fetch: useInternalFetch().fetch,
  });
  const answer = await send(input.url, {
    method: input.method ?? "GET",
    ...(input.headers === undefined ? {} : { headers: input.headers }),
    ...(input.body === undefined ? {} : { body: input.body }),
    signal: AbortSignal.timeout(input.timeoutMs),
    shouldRefusePrivateNetworks: input.shouldRefusePrivateNetworks === true,
  });
  if (!answer.isOk) return failure(`${input.url} cannot be reached.`, answer.error);
  const body = await readLimited(answer.value, input.maxBytes);
  if (!body.isOk) return body;
  const contentType = answer.value.headers.get("content-type") ?? "";
  const retryAfter = answer.value.headers.get("retry-after");
  return ok({ status: answer.value.status, contentType, retryAfter, body: body.value });
}

/** The body of an answer of at most `maxBytes`. */
async function readLimited(response: Response, maxBytes: number): Promise<IResult<string, IRequestError>> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const read = await attempt(async () => {
    const reader = response.body?.getReader();
    for (;;) {
      const chunk = await reader?.read();
      if (chunk === undefined || chunk.done) return undefined;
      size += chunk.value.byteLength;
      if (size > maxBytes) return reader?.cancel();
      chunks.push(chunk.value);
    }
  });
  if (!read.isOk) return failure("The answer cannot be read.", read.error);
  if (size > maxBytes) return failure("The answer is too large.");
  return ok(Buffer.concat(chunks).toString("utf8"));
}

/** Why there is no answer: `500` `internal`, which the caller turns into its own refusal. */
function failure(detail: string, cause?: unknown): IResult<never, IRequestError> {
  return err({ code: "internal", detail, cause });
}
