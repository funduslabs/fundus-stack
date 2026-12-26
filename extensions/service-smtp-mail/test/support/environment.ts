import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CONTAINER_IMAGES, findFreePort, startServiceContainer } from "@fundusstack/testing-sdk/environment";
import { GenericContainer, Network, type StartedNetwork, Wait } from "testcontainers";
import { API_PATH, SIGNING_SECRET } from "./constants.ts";
import type { IMailServer } from "./interfaces/IMailServer.ts";
import type { IRunningService } from "./interfaces/IRunningService.ts";
import { serviceSetups } from "./serviceSetups.ts";

/** The environment of the Mailpit containers by their name. */
const MAIL_SERVERS: Readonly<Record<IMailServerName, Readonly<Record<string, string>>>> = {
  plain: {},
  // Requires a sign-in, also without TLS, which Mailpit offers only with a certificate.
  auth: { MP_SMTP_AUTH: "mailer:right-password-4711", MP_SMTP_AUTH_ALLOW_INSECURE: "true" },
  // Answers as the scenario sets it (`PUT /api/v1/chaos`).
  chaos: { MP_ENABLE_CHAOS: "true" },
};

type IMailServerName = "plain" | "auth" | "chaos";

/** The containers of the run, started when a scenario first needs them. */
interface IState {
  network?: StartedNetwork;
  runDirectory?: string;
  readonly mailServers: Map<string, Promise<IMailServer>>;
  readonly services: Map<string, Promise<IRunningService>>;
}

const state: IState = { mailServers: new Map(), services: new Map() };

/** The network and the folder of the run. */
async function runOf(): Promise<{ readonly network: StartedNetwork; readonly runDirectory: string }> {
  state.network ??= await new Network().start();
  state.runDirectory ??= mkdtempSync(join(tmpdir(), "fundus-service-smtp-mail-test-"));
  return { network: state.network, runDirectory: state.runDirectory };
}

/** Starts a Mailpit on the run's network. */
async function startMailServer(name: IMailServerName): Promise<IMailServer> {
  const { network } = await runOf();
  const host = name === "plain" ? "mailpit" : `mailpit-${name}`;
  const container = await new GenericContainer(CONTAINER_IMAGES.mailpit)
    .withNetwork(network)
    .withNetworkAliases(host)
    .withEnvironment(MAIL_SERVERS[name])
    .withExposedPorts(1025, 8025)
    .withWaitStrategy(Wait.forHttp("/readyz", 8025))
    .start();
  const apiUrl = `http://${container.getHost()}:${container.getMappedPort(8025)}`;
  return {
    host,
    container,
    endpoint: { smtpHost: container.getHost(), smtpPort: container.getMappedPort(1025), apiUrl },
  };
}

/**
 * The Mailpit of the given name, started on first use.
 *
 * @param name - `plain`, `auth` or `chaos`.
 * @returns The running Mailpit.
 */
export function mailServerOf(name: IMailServerName): Promise<IMailServer> {
  const known = state.mailServers.get(name);
  if (known !== undefined) return known;
  const started = startMailServer(name);
  state.mailServers.set(name, started);
  return started;
}

/** Starts one configuration of the service from the image of the run. */
async function startService(name: string): Promise<IRunningService> {
  const setup = serviceSetups[name];
  if (setup === undefined) throw new Error(`No configuration of the service is named "${name}".`);
  const { network, runDirectory } = await runOf();
  const mailServer = await mailServerOf(setup.mailServer);
  const configFile = join(runDirectory, `${name}.config.json`);
  // JSON is YAML.
  const config = {
    extensions: {
      "smtp-mail": {
        logLevel: "debug",
        signingSecret: "${env:MAIL_SIGNING_SECRET}",
        smtp: { host: mailServer.host, port: 1025, ...setup.smtp },
      },
    },
  };
  writeFileSync(configFile, JSON.stringify(config));
  const port = await findFreePort();
  const service = await startServiceContainer({
    image: process.env["SERVICE_SMTP_MAIL_IMAGE"] ?? "",
    network,
    port,
    name: `service-${name}`,
    environment: { FUNDUS_CONFIG: configFile, MAIL_SIGNING_SECRET: SIGNING_SECRET, ...setup.environment },
    files: [configFile],
    runDirectory,
    livenessPath: `${API_PATH}/health/live`,
  });
  return { name, url: `http://127.0.0.1:${port}${API_PATH}`, service };
}

/**
 * The configuration of the service of the given name (`serviceSetups`), started on first use.
 *
 * @param name - The name of the configuration.
 * @returns The running service.
 */
export function serviceOf(name: string): Promise<IRunningService> {
  const known = state.services.get(name);
  if (known !== undefined) return known;
  const started = startService(name);
  state.services.set(name, started);
  return started;
}

/**
 * Every configuration of the service started so far.
 *
 * @returns The running services.
 */
export async function startedServices(): Promise<readonly IRunningService[]> {
  return Promise.all(state.services.values());
}

/** Stops every container of the run and its network. */
export async function stopEnvironment(): Promise<void> {
  const services = await Promise.allSettled(state.services.values());
  const mailServers = await Promise.allSettled(state.mailServers.values());
  for (const started of services) if (started.status === "fulfilled") await started.value.service.stop();
  for (const started of mailServers) if (started.status === "fulfilled") await started.value.container.stop();
  await state.network?.stop();
}
