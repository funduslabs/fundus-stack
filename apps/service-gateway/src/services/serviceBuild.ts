import type { IBuildInfo } from "@fundusstack/server-sdk/http";
import packageJson from "../../package.json" with { type: "json" };

/**
 * The name and version of the gateway, for logs, telemetry and `/version`.
 *
 * @returns The build of the gateway.
 */
export function serviceBuild(): IBuildInfo {
  return { name: "service-gateway", version: packageJson.version, apiVersions: [] };
}
