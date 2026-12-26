import type { IOperationObject } from "../interfaces/IOperationObject.ts";
import { isJsonObject } from "./isJsonObject.ts";

/**
 * The parts of an OpenAPI operation object the coverage gate reads, without
 * validating it: a member of another type than the specification gives it
 * counts as absent.
 *
 * @param value - The operation object of a path item.
 * @returns Its `operationId`, responses, security, servers and `x-fundus-events`.
 */
export function operationObjectOf(value: unknown): IOperationObject {
  if (!isJsonObject(value)) return {};
  const { operationId, responses, security, servers } = value;
  const events = value["x-fundus-events"];
  return {
    ...(typeof operationId === "string" ? { operationId } : {}),
    ...(isJsonObject(responses) ? { responses } : {}),
    ...(Array.isArray(security) ? { security: security.filter(isJsonObject) } : {}),
    ...(Array.isArray(servers)
      ? {
          servers: servers.filter(isJsonObject).map(({ url }) => (typeof url === "string" ? { url } : {})),
        }
      : {}),
    ...(Array.isArray(events)
      ? { "x-fundus-events": events.filter((event): event is string => typeof event === "string") }
      : {}),
  };
}
