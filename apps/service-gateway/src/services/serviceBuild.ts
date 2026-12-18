import type { BuildInfo } from "@fundusstack/server";
import packageJson from "../../package.json" with { type: "json" };

/**
 * The name and version of the gateway, for logs, telemetry and `/version`.
 *
 * @returns The build of the gateway.
 */
export function serviceBuild(): BuildInfo {
  return { name: "service-gateway", version: packageJson.version, apiVersions: [] };
}
