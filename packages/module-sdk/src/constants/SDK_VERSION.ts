import packageJson from "../../package.json" with { type: "json" };

/** The version of this module SDK, released in one version with the platform. */
export const SDK_VERSION: string = packageJson.version;
