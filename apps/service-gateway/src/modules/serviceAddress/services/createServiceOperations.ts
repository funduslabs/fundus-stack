import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IGatewayConfig } from "../../../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../../../transport/interfaces/IInternalTransport.ts";
import type { IServiceDocument } from "../interfaces/IServiceDocument.ts";
import type { IServiceOperations } from "../interfaces/IServiceOperations.ts";
import type { IServiceOperationsContext } from "../interfaces/IServiceOperationsContext.ts";
import { isServedIn } from "./isServedIn.ts";
import { servicePathsOf } from "./servicePathsOf.ts";

/** How long nothing is served at most before a document without paths that count is tried again. */
const RETRY_MS = 5_000;

/**
 * Reads which operations of a service its public address serves from the
 * OpenAPI documents of the service, each at the first request that needs it
 * and again after `durations.serviceDocumentRefresh`, as a new version of the
 * service may run. While one cannot be read, the last one holds until it is
 * `durations.serviceDocumentMaxAge` old; after that, and while it was never
 * read, nothing of it is served, so an operation the service withdrew does not
 * stay public without end. A service that answers `404`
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

/** Reads the document; when it cannot be read, what still counts of the one read before. */
async function readDocument(
  context: IServiceOperationsContext,
  input: { readonly documentUrl: string; readonly slug: string },
): Promise<IServiceDocument> {
  const { durations } = context.config;
  try {
    const answer = await context.transport.fetch(new URL(input.documentUrl), {
      redirect: "manual",
      signal: AbortSignal.timeout(durations.forwardTimeout),
    });
    if (answer.status !== 200) await answer.body?.cancel();
    if (answer.status !== 200 && answer.status !== 404)
      throw new Error(`The service answered ${answer.status}.`);
    const paths = answer.status === 404 ? [] : servicePathsOf(await answer.json());
    return heldDocument(context, { paths, readAt: Date.now() });
  } catch (error) {
    context.logger.warn("the OpenAPI document of a service with an address of its own could not be read", {
      service: input.slug,
      error,
    });
    return heldDocument(context, context.documents.get(input.documentUrl));
  }
}

/** A read document until its next read, at the latest when it is too old to count; without one, none until the next try. */
function heldDocument(
  context: IServiceOperationsContext,
  document: Pick<IServiceDocument, "paths" | "readAt"> | undefined,
): IServiceDocument {
  const { serviceDocumentRefresh: refresh, serviceDocumentMaxAge: maxAge } = context.config.durations;
  const now = Date.now();
  const countsUntil = (document?.readAt ?? 0) + maxAge;
  if (document?.paths === undefined || countsUntil <= now) {
    return { readAt: 0, endsAt: now + Math.min(refresh, RETRY_MS) };
  }
  return { paths: document.paths, readAt: document.readAt, endsAt: Math.min(now + refresh, countsUntil) };
}
