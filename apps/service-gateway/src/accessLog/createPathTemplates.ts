import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";
import { findPathTemplate } from "./findPathTemplate.ts";
import type { IPathTemplate } from "./interfaces/IPathTemplate.ts";
import type { IPathTemplatesContext } from "./interfaces/IPathTemplatesContext.ts";
import type { IPathTemplates } from "./interfaces/IPathTemplates.ts";
import { pathTemplatesOf } from "./pathTemplatesOf.ts";

/** How long a read document is used before it is read again, as a new version of the service may run. */
const FRESH_MS = 60_000;

/**
 * Reads the OpenAPI documents of the services of the installation
 * (`/.well-known/fundus-openapi/v<N>`, policy § 9.5 (7)) for the path
 * templates of the access log: each at the first request that needs it and
 * again every minute. While one cannot be read, the last one holds; before
 * the first read it has no templates, and the request is logged with its
 * fallback path.
 *
 * @param input - The configuration with the timeout of a read, the logger for failed reads and the transport to the services.
 * @returns The lookup of the path template of a request.
 */
export function createPathTemplates(input: {
  readonly config: IGatewayConfig;
  readonly logger: ILogger;
  readonly transport: IInternalTransport;
}): IPathTemplates {
  const context: IPathTemplatesContext = { ...input, documents: new Map(), readings: new Map() };
  return {
    templateOf: async ({ documentUrl, path }) =>
      findPathTemplate(await templatesOf(context, documentUrl), path),
  };
}

/** The templates of a document: the ones read within a minute, else those of a read that one request starts. */
function templatesOf(context: IPathTemplatesContext, documentUrl: string): Promise<readonly IPathTemplate[]> {
  const document = context.documents.get(documentUrl);
  if (document !== undefined && Date.now() - document.readAt < FRESH_MS) {
    return Promise.resolve(document.templates);
  }
  let reading = context.readings.get(documentUrl);
  if (reading === undefined) {
    reading = readTemplates(context, documentUrl).then((templates) => {
      context.documents.set(documentUrl, { templates, readAt: Date.now() });
      context.readings.delete(documentUrl);
      return templates;
    });
    context.readings.set(documentUrl, reading);
  }
  return reading;
}

/** Reads the templates of a document; when it cannot be read, the ones read before, or none. */
async function readTemplates(
  context: IPathTemplatesContext,
  documentUrl: string,
): Promise<readonly IPathTemplate[]> {
  try {
    const answer = await context.transport.fetch(new URL(documentUrl), {
      signal: AbortSignal.timeout(context.config.durations.forwardTimeout),
    });
    if (!answer.ok) throw new Error(`The service answered ${answer.status}.`);
    return pathTemplatesOf(await answer.json());
  } catch (error) {
    context.logger.warn("an OpenAPI document could not be read", { error });
    return context.documents.get(documentUrl)?.templates ?? [];
  }
}
