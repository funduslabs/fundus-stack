import type { IBuildInfo } from "@fundusstack/server-sdk/http";
import packageJson from "../../package.json" with { type: "json" };

/**
 * The name and version of the service and the API versions it serves, for
 * logs, telemetry, `/version` and the manifests' platform range.
 *
 * @returns The build of the service.
 */
export function serviceBuild(): IBuildInfo {
  return { name: "service-platform", version: packageJson.version, apiVersions: ["v1"] };
}
