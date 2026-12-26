/**
 * @file Run by `pnpm test:features`: builds the images of `service-platform`,
 * `service-gateway` and `app-platform` once from their Dockerfiles (policy 06 § 6.3 (1)),
 * starts what the workers share (`startSharedInfrastructure`: PostgreSQL,
 * Valkey, the OpenTelemetry Collector and the webhook receiver, which is also
 * the stand-in mail service),
 * runs Cucumber against them and stops and removes it all again, also when
 * a scenario or the build fails, so a run leaves no container or image
 * behind. Images named in `SERVICE_PLATFORM_IMAGE`, `SERVICE_GATEWAY_IMAGE`
 * and `APP_PLATFORM_IMAGE` are used as they are and kept, for repeated runs
 * of a few features. `pnpm test:smoke` and `pnpm test:database` run it with
 * the configuration of the smoke tests (`cucumber.smoke.mjs`) and of the
 * database tests (`cucumber.database.mjs`) as its argument.
 */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { buildServiceImage, removeServiceImage } from "@fundusstack/testing-sdk/environment";
import { startSharedInfrastructure } from "../test/support/containers/startSharedInfrastructure.ts";
import { workerCount } from "../test/support/workerCount.ts";

const repository = fileURLToPath(new URL("../../../", import.meta.url));
const run = randomBytes(4).toString("hex");
/** The Cucumber configuration file the run uses; `cucumber.mjs` by default. */
const config = process.argv[2];

/** The services whose images the features run, by the environment variable that names each image. */
const services = [
  { variable: "SERVICE_PLATFORM_IMAGE", app: "service-platform" },
  { variable: "SERVICE_GATEWAY_IMAGE", app: "service-gateway" },
  { variable: "APP_PLATFORM_IMAGE", app: "app-platform" },
] as const;

const built: string[] = [];
let stopShared: (() => Promise<void>) | undefined;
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
  const shared = await startSharedInfrastructure(Math.max(workerCount(), 1));
  stopShared = shared.stop;
  const cucumber = spawn("cucumber-js", config === undefined ? [] : ["--config", config], {
    stdio: "inherit",
    env: { ...process.env, FUNDUS_TEST_SHARED: JSON.stringify(shared.shared) },
  });
  const [code] = (await once(cucumber, "exit")) as [number | null];
  status = code ?? 1;
} finally {
  await stopShared?.();
  for (const tag of built) await removeServiceImage(tag);
}
process.exit(status);
