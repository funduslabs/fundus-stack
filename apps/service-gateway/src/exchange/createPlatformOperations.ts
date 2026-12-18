import { FundusError, type ILogger } from "@fundusstack/core";
import type { GatewayConfig } from "../config/interfaces/GatewayConfig.ts";
import type { InternalTransport } from "../transport/interfaces/InternalTransport.ts";
import type { OperationTemplate } from "./interfaces/OperationTemplate.ts";
import type { PlatformOperations } from "./interfaces/PlatformOperations.ts";
import { operationTemplatesOf } from "./operationTemplatesOf.ts";

/** Where the platform publishes its OpenAPI document (policy § 9.5 (7)). */
const DOCUMENT_PATH = "/.well-known/fundus-openapi/v1";

/** How long a read document is used before it is read again, as a new platform may run. */
const FRESH_MS = 60_000;

/**
 * Reads the operations of `service-platform` from its OpenAPI document, at
 * the first request that needs them and again every minute. While it cannot
 * be read, the last one holds; before the first read such a request is `502`.
 */
export function createPlatformOperations(input: {
  readonly config: GatewayConfig;
  readonly logger: ILogger;
  readonly transport: InternalTransport;
}): PlatformOperations {
  let templates: readonly OperationTemplate[] | undefined;
  let readAt = 0;
  let reading: Promise<void> | undefined;

  const read = async (): Promise<void> => {
    try {
      const answer = await input.transport.fetch(new URL(DOCUMENT_PATH, input.config.platformUrl), {
        signal: AbortSignal.timeout(input.config.durations.forwardTimeout),
      });
      if (!answer.ok) throw new Error(`service-platform answered ${answer.status}.`);
      templates = operationTemplatesOf(await answer.json());
      readAt = Date.now();
    } catch (error) {
      input.logger.warn("the OpenAPI document of service-platform could not be read", { error });
      if (templates === undefined) {
        throw new FundusError("bad_gateway", "service-platform cannot be reached.", {
          status: 502,
          cause: error,
        });
      }
      readAt = Date.now();
    }
  };

  const operationOf: PlatformOperations["operationOf"] = async ({ method, path }) => {
    if (Date.now() - readAt >= FRESH_MS || templates === undefined) {
      reading ??= read().finally(() => {
        reading = undefined;
      });
      await reading;
    }
    const segments = path.replace(/(?<=.)\/$/u, "").split("/");
    const name = method === "HEAD" ? "get" : method.toLowerCase();
    const template = templates?.find(
      (candidate) =>
        candidate.segments.length === segments.length &&
        candidate.segments.every((segment, index) =>
          segment === undefined ? segments[index] !== "" : segment === segments[index],
        ),
    );
    return template?.methods.get(name);
  };

  return {
    operationOf,
    credentialOf: async (request) => (await operationOf(request))?.credential ?? "unchanged",
  };
}
