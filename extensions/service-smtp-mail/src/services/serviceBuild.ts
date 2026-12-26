import type { IBuildInfo } from "@fundusstack/server-sdk/http";
import packageJson from "../../package.json" with { type: "json" };

/**
 * The name and version of the service, for logs, telemetry and `/version`.
 *
 * @returns The build of the service.
 */
export function serviceBuild(): IBuildInfo {
  return { name: "service-smtp-mail", version: packageJson.version, apiVersions: ["v1"] };
}
