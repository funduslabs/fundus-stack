/**
 * @file Checks a `fundus.config.yaml` against the platform's schema without
 * its secrets: `node scripts/checkConfig.ts <file> [NAME,…]`.
 * The optional list names the environment variables the deployment
 * provides; a `${env:NAME}` reference outside it fails, so a misspelled
 * reference is found before a container starts. References not set in this
 * process get a placeholder of the right shape (a `whsec_` secret for
 * webhook secrets and the mail service, a word otherwise). CI runs it on the file and the Deployment the Helm chart
 * renders.
 */
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { loadPlatformConfig } from "../src/config/loadPlatformConfig.ts";

const [file, provided] = process.argv.slice(2);
if (file === undefined) throw new Error("Usage: node scripts/checkConfig.ts <fundus.config.yaml> [NAME,…]");
const providedNames = provided === undefined ? undefined : new Set(provided.split(",").filter(Boolean));

const references = new Set(
  [...readFileSync(file, "utf8").matchAll(/\$\{env:([^}]+)\}/gu)].map(([, name = ""]) => name),
);
const unprovided = [...references].filter((name) => providedNames !== undefined && !providedNames.has(name));
if (unprovided.length > 0) {
  throw new Error(`${file} references variables the deployment does not set: ${unprovided.join(", ")}.`);
}
for (const name of references) {
  if (process.env[name] !== undefined) continue;
  if (/(?:SUBSCRIBER_.+|WEBHOOK_\d+|MAIL_SIGNING)_SECRET$/u.test(name))
    process.env[name] = `whsec_${randomBytes(32).toString("base64")}`;
  else process.env[name] = "placeholder";
}
process.env.FUNDUS_CONFIG = file;
const loaded = loadPlatformConfig();
if (!loaded.isOk) throw new Error(loaded.error.detail, { cause: loaded.error.cause });
const config = loaded.value;
console.log(
  `${file}: valid, operator address ${config.operatorAddress ?? "none"}, products ${JSON.stringify(config.products.map((product) => product.slug))}.`,
);
