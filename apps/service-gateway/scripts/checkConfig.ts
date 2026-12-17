/**
 * @file Checks a `fundus.config.yaml` against the gateway's schema without
 * its secrets: `node scripts/checkConfig.ts <file> [NAME,…]`.
 * The optional list names the environment variables the deployment
 * provides; a `${env:NAME}` reference outside it fails, so a misspelled
 * reference is found before a container starts. References not set in this
 * process get a placeholder. CI runs it on the file and the Deployment the
 * Helm chart renders.
 */
import { readFileSync } from "node:fs";
import { loadGatewayConfig } from "../src/config/loadGatewayConfig.ts";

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
for (const name of references) process.env[name] ??= "placeholder";
process.env.FUNDUS_CONFIG = file;
const config = loadGatewayConfig();
console.log(
  `${file}: valid, platform ${config.platformUrl}, way out ${config.wayOut === undefined ? "off" : "on"}.`,
);
