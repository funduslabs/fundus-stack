import packageJson from "../../package.json" with { type: "json" };

/** The name and version of the service and the API versions it serves, for logs, telemetry and `/version`. */
export const SERVICE_BUILD = {
  name: "service-platform",
  version: packageJson.version,
  apiVersions: ["v1"],
} as const;
