// The one version of everything in this repository (01 Technology stack § 1.2 (6)).
import { readFileSync } from "node:fs";

/** The version of the platform, which every package, image and chart shares. */
export function readVersion(): string {
  const { version } = JSON.parse(readFileSync("apps/service-platform/package.json", "utf8")) as {
    readonly version: string;
  };
  return version;
}
