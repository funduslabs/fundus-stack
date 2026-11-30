import type { OperationDefinition } from "@fundusstack/server";

/**
 * Whether the operation is served on the given server variable of the API
 * document, `tenantHost` or `baseHost`.
 */
export function servesServer(operation: OperationDefinition, variable: "tenantHost" | "baseHost"): boolean {
  return operation.servers.some((server) => server.includes(`{${variable}}`));
}
