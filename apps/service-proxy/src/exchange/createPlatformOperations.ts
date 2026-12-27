import { FundusError } from "@fundusstack/platform-sdk/core";
import type { ICreatePlatformOperationsArgs } from "./interfaces/ICreatePlatformOperationsArgs.ts";
import type { IOperationTemplate } from "./interfaces/IOperationTemplate.ts";
import type { IPlatformOperation } from "./interfaces/IPlatformOperation.ts";
import type { IPlatformOperations } from "./interfaces/IPlatformOperations.ts";
import type { IPlatformOperationsState } from "./interfaces/IPlatformOperationsState.ts";
import { operationTemplatesOf } from "./operationTemplatesOf.ts";

/** Where the platform publishes its OpenAPI document (policy § 9.5 (7)). */
const DOCUMENT_PATH = "/.well-known/fundus-openapi/v1";

/** How long a read document is used before it is read again, as a new platform may run. */
const FRESH_MS = 60_000;

/**
 * Reads the operations of `service-platform` from its OpenAPI document, at
 * the first request that needs them and again every minute. While it cannot
 * be read, the last one holds; before the first read such a request is `502`.
 *
 * @param input - The configuration with the address of the platform, the logger and the transport to it.
 * @returns The lookup of an operation and of what happens with its credential.
 */
export function createPlatformOperations(input: ICreatePlatformOperationsArgs): IPlatformOperations {
  let state: IPlatformOperationsState = { readAt: 0 };
  let reading: Promise<void> | undefined;

  /** Reads the document once; requests arriving meanwhile wait for the same read. */
  const read = (): Promise<void> => {
    reading ??= readDocument(input, state.templates)
      .then((next) => {
        state = next;
      })
      .finally(() => {
        reading = undefined;
      });
    return reading;
  };

  const operationOf: IPlatformOperations["operationOf"] = async (request) => {
    if (Date.now() - state.readAt >= FRESH_MS || state.templates === undefined) await read();
    return operationIn(state.templates, request);
  };

  return {
    operationOf,
    credentialOf: async (request) => (await operationOf(request))?.credential ?? "unchanged",
  };
}

/**
 * Reads the document: its paths, or, when it cannot be read, the paths read
 * before; without any, `502`.
 */
async function readDocument(
  input: ICreatePlatformOperationsArgs,
  known: readonly IOperationTemplate[] | undefined,
): Promise<IPlatformOperationsState> {
  try {
    const answer = await input.transport.fetch(new URL(DOCUMENT_PATH, input.config.platformUrl), {
      signal: AbortSignal.timeout(input.config.durations.forwardTimeout),
    });
    if (!answer.ok) throw new Error(`service-platform answered ${answer.status}.`);
    const templates = operationTemplatesOf(await answer.json());
    return { templates, readAt: Date.now() };
  } catch (error) {
    input.logger.warn("the OpenAPI document of service-platform could not be read", { error });
    if (known === undefined) {
      throw new FundusError("bad_gateway", "service-platform cannot be reached.", {
        status: 502,
        cause: error,
      });
    }
    return { templates: known, readAt: Date.now() };
  }
}

/** The operation of a method and path among the paths of the document. */
function operationIn(
  templates: readonly IOperationTemplate[] | undefined,
  request: { readonly method: string; readonly path: string },
): IPlatformOperation | undefined {
  const segments = request.path.replace(/(?<=.)\/$/u, "").split("/");
  const name = request.method === "HEAD" ? "get" : request.method.toLowerCase();
  const template = templates?.find(
    (candidate) =>
      candidate.segments.length === segments.length &&
      candidate.segments.every((segment, index) =>
        segment === undefined ? segments[index] !== "" : segment === segments[index],
      ),
  );
  return template?.methods.get(name);
}
