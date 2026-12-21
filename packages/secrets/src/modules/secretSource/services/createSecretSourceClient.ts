import { attempt, err, type IError, type IResult, ok } from "@fundusstack/core";
import { z } from "zod";
import type { ISecretResolveContext } from "../../../interfaces/ISecretResolveContext.ts";
import { isSecretName } from "../../../services/isSecretName.ts";
import { isSecretPath } from "../../../services/isSecretPath.ts";
import { SECRET_RESOLUTION_BATCH_SIZE } from "../constants/SECRET_RESOLUTION_BATCH_SIZE.ts";
import { secretSourceErrorOf } from "../errors/secretSourceErrorOf.ts";
import type { IListSecretEntriesArgs } from "../interfaces/IListSecretEntriesArgs.ts";
import type { ISecretLocation } from "../interfaces/ISecretLocation.ts";
import type { ISecretSourceClient } from "../interfaces/ISecretSourceClient.ts";
import type { ISecretSourceClientConfig } from "../interfaces/ISecretSourceClientConfig.ts";
import type { ISecretSourceResult } from "../interfaces/ISecretSourceResult.ts";
import type { ISecretSourceStatus } from "../interfaces/ISecretSourceStatus.ts";
import { secretEntryPageOf } from "./secretEntryPageOf.ts";
import { secretResultsOf } from "./secretResultsOf.ts";
import { secretSourceUrlOf } from "./secretSourceUrlOf.ts";
import { sendSecretSourceRequest } from "./sendSecretSourceRequest.ts";

const statusSchema = z.object({
  meta: z.object({ status: z.literal("ok"), contractVersion: z.string().regex(/^1\.\d+\.\d+$/u) }),
});

/**
 * The client of one secret source (`openapi/secretSource.v1.json`), for
 * `service-platform`: the status of the source, the entries below a path,
 * and the values of secrets. Every request carries a fresh JWT from
 * `config.token` with the URL of the source as `aud`. It never logs, caches
 * or stores a value, and an error never repeats what the source answered.
 *
 * ```ts
 * const source = createSecretSourceClient({
 *   url: "https://secrets.example.com/fundus",
 *   token: ({ tenantId, audience }) => signSourceJwt({ tenantId, audience }),
 * });
 * const results = await source.value.resolve([{ path: "/payments/db", name: "DB_PASSWORD" }], { tenantId });
 * ```
 *
 * Errors: `invalid_secret_path`, `invalid_params`, `secret_not_found`,
 * `secret_source_auth_failed`, `secret_source_rejected` and
 * `secret_source_unavailable`; one result of `resolve` also
 * `secret_forbidden`.
 *
 * @param config - The URL of the source, the token for each call, and the `fetch` to send with.
 * @returns The client, or `invalid_config` for an unusable URL.
 */
export function createSecretSourceClient(
  config: ISecretSourceClientConfig,
): IResult<ISecretSourceClient, IError<"invalid_config">> {
  const url = secretSourceUrlOf(config.url, config.isInternalAddress);
  if (!url.isOk) return url;
  const audience = url.value;
  const send = (path: string, context: ISecretResolveContext, body?: unknown) =>
    sendSecretSourceRequest({ url: `${audience}${path}`, audience, config, context, body });

  return ok({
    audience,
    status: async (context) => {
      const response = await send("/status", context);
      if (!response.isOk) return response;
      return answerOf(response.value, (body) => {
        const answer = statusSchema.safeParse(body);
        return answer.success ? (answer.data.meta satisfies ISecretSourceStatus) : undefined;
      });
    },
    listSecretEntries: async (input, context) => {
      const query = queryOf(input);
      if (!query.isOk) return query;
      const response = await send(`/secret-entries?${query.value}`, context);
      if (!response.isOk) return response;
      return answerOf(response.value, secretEntryPageOf);
    },
    resolve: async (locations, context) => {
      const results: ISecretSourceResult[] = [];
      for (let start = 0; start < locations.length; start += SECRET_RESOLUTION_BATCH_SIZE) {
        const batch = await resolveBatch(
          locations.slice(start, start + SECRET_RESOLUTION_BATCH_SIZE),
          (body) => send("/secret-resolutions", context, body),
        );
        if (!batch.isOk) return batch;
        results.push(...batch.value);
      }
      return ok(results);
    },
  });
}

/** The query of `GET /secret-entries`; a malformed path or page is refused before anything is sent. */
function queryOf(input: IListSecretEntriesArgs): IResult<string, IError> {
  if (!isSecretPath(input.path)) {
    return err({ code: "invalid_secret_path", detail: "The path of the secret entries is malformed." });
  }
  const { size, after } = input;
  if ((size !== undefined && !(Number.isInteger(size) && size >= 1 && size <= 200)) || after === "") {
    return err({
      code: "invalid_params",
      detail: "The page size must be 1 to 200 and the cursor not empty.",
    });
  }
  const query = new URLSearchParams({ "filter[path]": input.path });
  if (size !== undefined) query.set("page[size]", String(size));
  if (after !== undefined) query.set("page[after]", after);
  return ok(query.toString());
}

/** Resolves up to one batch: malformed locations are answered without asking the source. */
async function resolveBatch(
  locations: readonly ISecretLocation[],
  post: (body: unknown) => Promise<IResult<Response, IError>>,
): Promise<IResult<readonly ISecretSourceResult[], IError>> {
  const valid = locations.filter(isLocation);
  let answered: readonly ISecretSourceResult[] = [];
  if (valid.length > 0) {
    const response = await post({
      data: {
        type: "secret-resolutions",
        attributes: { entries: valid.map(({ path, name }) => ({ path, name })) },
      },
    });
    if (!response.isOk) return response;
    const results = await answerOf(response.value, (body) => secretResultsOf(valid, body));
    if (!results.isOk) return results;
    answered = results.value;
  }
  const queue = [...answered];
  return ok(
    locations.map((location) => (isLocation(location) ? queue.shift() : undefined) ?? malformedOf(location)),
  );
}

/** The result of a location that is never sent. */
function malformedOf(location: ISecretLocation): ISecretSourceResult {
  const { path, name } = location;
  return {
    path,
    name,
    error: { code: "invalid_secret_path", detail: "The path or name of the secret is malformed." },
  };
}

/** Whether a location may be sent: a path of `isSecretPath` and a name of `isSecretName`. */
function isLocation(location: ISecretLocation): boolean {
  return isSecretPath(location.path) && isSecretName(location.name);
}

/** The body of a `200` read by `read`; another status is its error, and a parse error is dropped, as it quotes the body. */
async function answerOf<TValue>(
  response: Response,
  read: (body: unknown) => TValue | undefined,
): Promise<IResult<TValue, IError>> {
  if (response.status !== 200) return err(await secretSourceErrorOf(response));
  const body = await attempt((): Promise<unknown> => response.json());
  const value = body.isOk ? read(body.value) : undefined;
  if (value === undefined) {
    return err({
      code: "secret_source_rejected",
      detail: "The secret source answered outside its contract.",
    });
  }
  return ok(value);
}
