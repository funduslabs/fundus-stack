import type { IBuildInfo } from "@fundusstack/server-sdk/http";
import packageJson from "../../package.json" with { type: "json" };

/**
 * The name and version of the proxy, for logs, telemetry and `/version`.
 *
 * @returns The build of the proxy.
 */
export function serviceBuild(): IBuildInfo {
  return { name: "service-proxy", version: packageJson.version, apiVersions: [] };
}
