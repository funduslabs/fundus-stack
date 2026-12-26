/**
 * @file Run by `pnpm test:features` and `pnpm test:smoke` with the Cucumber
 * configuration to use: builds the images of `service-gateway` and
 * `app-platform` once from their Dockerfiles (policy 06 § 6.3 (1)), runs
 * Cucumber against them and removes the images again, also when a scenario or
 * the build fails. Images named in `SERVICE_GATEWAY_IMAGE` and
 * `APP_PLATFORM_IMAGE` are used as they are and kept, for repeated runs of
 * a few features.
 */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { buildServiceImage, removeServiceImage } from "@fundusstack/testing-sdk/environment";

const repository = fileURLToPath(new URL("../../../", import.meta.url));
const config = process.argv[2] ?? "cucumber.mjs";
const run = randomBytes(4).toString("hex");

/** The services whose images the features run, by the environment variable that names each image. */
const services = [
  { variable: "SERVICE_GATEWAY_IMAGE", app: "service-gateway" },
  { variable: "APP_PLATFORM_IMAGE", app: "app-platform" },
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
  const cucumber = spawn("cucumber-js", ["--config", config], { stdio: "inherit", env: process.env });
  const [code] = (await once(cucumber, "exit")) as [number | null];
  status = code ?? 1;
} finally {
  for (const tag of built) await removeServiceImage(tag);
}
process.exit(status);
