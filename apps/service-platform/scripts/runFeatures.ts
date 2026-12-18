/**
 * @file Run by `pnpm test:features`: builds the images of `service-platform`
 * and `service-gateway` once from their Dockerfiles (policy 06 § 6.3 (1)),
 * runs Cucumber against them and removes them again, also when a scenario
 * or the build fails, so a run leaves no image behind. Images named in
 * `SERVICE_PLATFORM_IMAGE` and `SERVICE_GATEWAY_IMAGE` are used as they are
 * and kept, for repeated runs of a few features.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { buildServiceImage, removeServiceImage } from "@fundusstack/testing";

const repository = fileURLToPath(new URL("../../../", import.meta.url));
const run = randomBytes(4).toString("hex");

/** The services whose images the features run, by the environment variable that names each image. */
const services = [
  { variable: "SERVICE_PLATFORM_IMAGE", app: "service-platform" },
  { variable: "SERVICE_GATEWAY_IMAGE", app: "service-gateway" },
] as const;

const built: string[] = [];
let status = 1;
try {
  for (const service of services) {
    if (process.env[service.variable] !== undefined && process.env[service.variable] !== "") continue;
    const tag = `fundus-test/${service.app}:${run}`;
    console.log(`Building ${tag} from apps/${service.app}/Dockerfile …`);
    built.push(tag);
    process.env[service.variable] = await buildServiceImage({
      dockerfile: `${repository}apps/${service.app}/Dockerfile`,
      context: repository,
      tag,
    });
  }
  status = spawnSync("cucumber-js", { stdio: "inherit", env: process.env }).status ?? 1;
} finally {
  for (const tag of built) await removeServiceImage(tag);
}
process.exit(status);
