import type { ILogger } from "@fundusstack/core";
import type { IGatewayConfig } from "../../../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../../../transport/interfaces/IInternalTransport.ts";
import type { IServiceDocument } from "../interfaces/IServiceDocument.ts";
import type { IServiceOperations } from "../interfaces/IServiceOperations.ts";
import type { IServiceOperationsContext } from "../interfaces/IServiceOperationsContext.ts";
import { isServedIn } from "./isServedIn.ts";
import { servicePathsOf } from "./servicePathsOf.ts";

/** How long a read document is used before it is read again, as a new version of the service may run. */
const FRESH_MS = 60_000;

/** How long nothing is served before a document that was never read is tried again. */
const RETRY_MS = 5_000;

/**
 * Reads which operations of a service its public address serves from the
 * OpenAPI documents of the service, each at the first request that needs it
 * and again every minute. While one cannot be read, the last one holds; while
 * it was never read, nothing of it is served. A service that answers `404`
 * has no such version, and nothing of it is served either.
 *
 * @param input - The configuration with the timeout of a read, the logger for failed reads and the transport to the services.
 * @returns The lookup of an operation.
 */
export function createServiceOperations(input: {
  readonly config: IGatewayConfig;
  readonly logger: ILogger;
  readonly transport: IInternalTransport;
}): IServiceOperations {
  const context: IServiceOperationsContext = { ...input, documents: new Map(), readings: new Map() };
  return {
    isServed: async ({ documentUrl, slug, method, path }) => {
      const { paths = [] } = await documentOf(context, { documentUrl, slug });
      return isServedIn(paths, { method, path });
    },
  };
}

/** The document: the one that still counts, else that of a read that one request starts. */
function documentOf(
  context: IServiceOperationsContext,
  input: { readonly documentUrl: string; readonly slug: string },
): Promise<IServiceDocument> {
  const { documentUrl } = input;
  const known = context.documents.get(documentUrl);
  if (known !== undefined && known.endsAt > Date.now()) return Promise.resolve(known);
  let reading = context.readings.get(documentUrl);
  if (reading === undefined) {
    reading = readDocument(context, input).then((document) => {
      context.documents.set(documentUrl, document);
      context.readings.delete(documentUrl);
      return document;
    });
    context.readings.set(documentUrl, reading);
  }
  return reading;
}

/** Reads the document; when it cannot be read, the paths read before, or none at all. */
async function readDocument(
  context: IServiceOperationsContext,
  input: { readonly documentUrl: string; readonly slug: string },
): Promise<IServiceDocument> {
  try {
    const answer = await context.transport.fetch(new URL(input.documentUrl), {
      redirect: "manual",
      signal: AbortSignal.timeout(context.config.durations.forwardTimeout),
    });
    if (answer.status !== 200) await answer.body?.cancel();
    if (answer.status === 404) return { paths: [], endsAt: Date.now() + FRESH_MS };
    if (answer.status !== 200) throw new Error(`The service answered ${answer.status}.`);
    return { paths: servicePathsOf(await answer.json()), endsAt: Date.now() + FRESH_MS };
  } catch (error) {
    context.logger.warn("the OpenAPI document of a service with an address of its own could not be read", {
      service: input.slug,
      error,
    });
    const paths = context.documents.get(input.documentUrl)?.paths;
    return paths === undefined ? { endsAt: Date.now() + RETRY_MS } : { paths, endsAt: Date.now() + FRESH_MS };
  }
}
