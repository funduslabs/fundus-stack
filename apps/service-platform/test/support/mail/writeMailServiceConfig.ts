import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse, stringify } from "yaml";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { setConfigSetting } from "../service/setConfigSetting.ts";
import { STAND_IN_MAIL_SERVICE_SECRET } from "./STAND_IN_MAIL_SERVICE_SECRET.ts";

/**
 * Writes the configuration of the shared service with another mail service,
 * for a server command of the scenario, and returns its path.
 *
 * @param world - The scenario.
 * @param url - The URL of the mail service.
 * @returns The path of the configuration file.
 */
export function writeMailServiceConfig(world: PlatformWorld, url: string): string {
  const { environment } = world;
  const config: Record<string, unknown> = parse(readFileSync(environment.configFile, "utf8"));
  setConfigSetting(config, {
    path: ["platform", "mail", "service"],
    value: { url, secret: STAND_IN_MAIL_SERVICE_SECRET },
  });
  const configFile = join(environment.runDirectory, `mail-service-${world.scenarioId}.yaml`);
  writeFileSync(
    configFile,
    `# Written by test/support/mail/writeMailServiceConfig.ts.\n${stringify(config)}`,
  );
  return configFile;
}
