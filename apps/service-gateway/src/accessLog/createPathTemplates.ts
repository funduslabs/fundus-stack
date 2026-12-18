import type { ILogger } from "@fundusstack/core";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";
import { findPathTemplate } from "./findPathTemplate.ts";
import type { IPathTemplate } from "./interfaces/IPathTemplate.ts";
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
 */
export function createPathTemplates(input: {
  readonly config: IGatewayConfig;
  readonly logger: ILogger;
  readonly transport: IInternalTransport;
}): IPathTemplates {
  const documents = new Map<
    string,
    { readonly templates: readonly IPathTemplate[]; readonly readAt: number }
  >();
  const readings = new Map<string, Promise<readonly IPathTemplate[]>>();

  const read = async (documentUrl: string): Promise<readonly IPathTemplate[]> => {
    try {
      const answer = await input.transport.fetch(new URL(documentUrl), {
        signal: AbortSignal.timeout(input.config.durations.forwardTimeout),
      });
      if (!answer.ok) throw new Error(`The service answered ${answer.status}.`);
      return pathTemplatesOf(await answer.json());
    } catch (error) {
      input.logger.warn("an OpenAPI document could not be read", { error });
      return documents.get(documentUrl)?.templates ?? [];
    }
  };

  const templatesOf = (documentUrl: string): Promise<readonly IPathTemplate[]> => {
    const document = documents.get(documentUrl);
    if (document !== undefined && Date.now() - document.readAt < FRESH_MS) {
      return Promise.resolve(document.templates);
    }
    let reading = readings.get(documentUrl);
    if (reading === undefined) {
      reading = read(documentUrl).then((templates) => {
        documents.set(documentUrl, { templates, readAt: Date.now() });
        readings.delete(documentUrl);
        return templates;
      });
      readings.set(documentUrl, reading);
    }
    return reading;
  };

  return {
    templateOf: async ({ documentUrl, path }) => findPathTemplate(await templatesOf(documentUrl), path),
  };
}
