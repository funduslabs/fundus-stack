/**
 * @file Run by `pnpm test:features` and `pnpm test:smoke` with the Cucumber configuration to use: builds the
 * image of the service once from its Dockerfile (policy 06 § 6.3 (1)), runs Cucumber against it and removes
 * the image again, also when a scenario or the build fails. An image named in `SERVICE_SMTP_MAIL_IMAGE` is used
 * as it is and kept, for repeated runs of a few features.
 */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { buildServiceImage, removeServiceImage } from "@fundusstack/testing-sdk/environment";

const repository = fileURLToPath(new URL("../../../", import.meta.url));
const config = process.argv[2] ?? "cucumber.mjs";
const given = process.env["SERVICE_SMTP_MAIL_IMAGE"] ?? "";

let built: string | undefined;
let status = 1;
try {
  if (given === "") {
    built = `fundus-test/service-smtp-mail:${randomBytes(4).toString("hex")}`;
    console.log(`Building ${built} from extensions/service-smtp-mail/Dockerfile …`);
    process.env["SERVICE_SMTP_MAIL_IMAGE"] = await buildServiceImage({
      dockerfile: `${repository}extensions/service-smtp-mail/Dockerfile`,
      context: repository,
      tag: built,
    });
  }
  const cucumber = spawn("cucumber-js", ["--config", config], { stdio: "inherit", env: process.env });
  const [code] = (await once(cucumber, "exit")) as [number | null];
  status = code ?? 1;
} finally {
  if (built !== undefined) await removeServiceImage(built);
}
process.exit(status);
