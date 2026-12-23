import { postgresUrl } from "@fundusstack/testing";
import { testMasterKeyFile } from "./testMasterKeyFile.ts";
import type { TestConfigInput } from "../interfaces/TestConfigInput.ts";
import { harnessOperatorEmail } from "../identity/harnessOperatorEmail.ts";
import { operatorPoolAddresses } from "../identity/operatorPoolAddresses.ts";
import { testBaseHost } from "../testBaseHost.ts";
import { testInternalSubscribers } from "./testInternalSubscribers.ts";
import { testProducts } from "./testProducts.ts";

/**
 * The test `fundus.config.yaml` of the service, as an object: the operator
 * address and the base domain on the test operator address and the port of the
 * service, reserved hosts of both kinds (labels and a full host name), the public scheme `http`, the PostgreSQL roles, SpiceDB and Mailpit
 * of the run, the harness operator and a pool of operator addresses for
 * scenarios, `X-Forwarded-For` trusted from the run's network (every test
 * client has its own address), the data stores by their names on that network, small rate limits, a longest token lifetime, the
 * test products (`testProducts`) and the service of the operators
 * `operator` (`/api/operator/…` on the operator address) served by the stub product, short
 * durations so that expiry, key rotation
 * and retries can be tested by waiting (but the lifetimes of a sign-in, of a
 * recent sign-in, of an authorization code and of a pending authorization,
 * which every scenario's flows must finish within on a loaded run; the expiry
 * scenarios shorten them on a service of their own), response validation on, and,
 * when given, the Prometheus endpoint and an OTLP export every 200 ms.
 */
export function createTestConfig(input: TestConfigInput): Record<string, unknown> {
  // The service runs in a container on the run's network, where the data stores have names of their own.
  const postgres = { ...input.postgres, ...input.postgres.network };
  const database = input.database ?? postgres.database;
  const smtp = input.mailpit.network ?? {
    smtpHost: input.mailpit.smtpHost,
    smtpPort: input.mailpit.smtpPort,
  };
  return {
    platform: {
      logLevel: "info",
      ...(input.operatorSetup === "no-address"
        ? {}
        : { operatorAddress: `${testBaseHost}:${input.servicePort}` }),
      baseDomain: `${testBaseHost}:${input.servicePort}`,
      // Labels under the base domain and a full host name that no tenant may have.
      reservedHosts: ["www", "mailpit", "smoke", "status.reserved.test"],
      // The tenants of the test run are served over plain HTTP.
      publicScheme: "http",
      database: {
        url: postgresUrl({ endpoint: postgres, role: postgres.application, database }),
        ownerUrl: postgresUrl({ endpoint: postgres, role: postgres.owner, database }),
      },
      spiceDb: {
        url: input.spiceDb.networkUrl ?? input.spiceDb.url,
        presharedKey: input.spiceDb.presharedKey,
      },
      http: { shouldValidateResponses: true, trustedProxies: [...input.trustedNetworks, "127.0.0.1", "::1"] },
      ...(input.telemetry === undefined
        ? {}
        : {
            telemetry: {
              otlp: { endpoint: input.telemetry.otlpEndpoint, exportInterval: "200ms" },
              prometheus: { port: input.telemetry.prometheusPort, host: "0.0.0.0" },
            },
          }),
      operators:
        input.operatorSetup === "no-operators" ? [] : [harnessOperatorEmail, ...operatorPoolAddresses],
      mail: {
        from: "Fundus Test <no-reply@platform.test>",
        // nodemailer resolves host names through DNS, which does not know `localhost` everywhere.
        smtp: { host: smtp.smtpHost.replace(/^localhost$/u, "127.0.0.1"), port: smtp.smtpPort },
      },
      mfa: { issuer: "Fundus Test" },
      keyManagement: { type: "file", active: "test", keys: { test: testMasterKeyFile() } },
      valkey: { url: input.valkey.networkUrl ?? input.valkey.url },
      wayOut: { url: input.wayOutUrl },
      webhooks: { maxAttempts: 3, disableAfterFailures: 5, isHttpAllowed: true },
      internalSubscribers: testInternalSubscribers(input.stubProduct.url),
      products: testProducts(input.stubProduct.url),
      operatorServices: [{ slug: "operator", url: `${input.stubProduct.url}/operator` }],
      rateLimits: { signInsPerAddress: 3 },
      // Few enough that a scenario can fill a secret store, enough for a path of the 20 folders allowed.
      secrets: { maxEntriesPerTenant: 25 },
      secretSources: { isHttpAllowed: true },
      // The key servers of the scenarios run on a private address of this machine.
      // The key servers and identity providers of the scenarios run on a private address of this machine.
      oauth: {
        jwksUri: { isHttpAllowed: true, canReachPrivateNetworks: true },
        identityProviders: { isHttpAllowed: true },
      },
      durations: {
        dataKeyCache: "1s",
        signInCode: "10m",
        signInCodeResend: "1s",
        reauthentication: "10m",
        session: "1m",
        sessionPurge: "200ms",
        notificationPurge: "200ms",
        tenantDeletionPoll: "200ms",
        authorizationCode: "60s",
        authorizationRequest: "10m",
        accessToken: "1m",
        refreshToken: "2m",
        // An owner invitation's lifetime starts when POST /tenants begins, which takes seconds on a busy run.
        invitation: "15s",
        idempotencyKey: "1m",
        signInAddressWindow: "1m",
        sessionActivity: "1m",
        readinessTimeout: "1s",
        startRetry: "200ms",
        outboxPoll: "100ms",
        outboxLease: "5s",
        outboxRetry: "200ms",
        mailTimeout: "2s",
        mailRetry: "200ms",
        mailPoll: "100ms",
        webhookTimeout: "2s",
        webhookRetry: "200ms",
        webhookPoll: "100ms",
        webhookSecretOverlap: "3s",
        webhookRetention: "8s",
        eventStreamHeartbeat: "1s",
        signingKeyRotation: "6s",
        jwksMaxAge: "1s",
        manifestRefresh: "1s",
        // The default: on a loaded machine a read through the gateway's way out can take longer than 1 s.
        manifestTimeout: "5s",
        secretSourceTimeout: "5s",
        secretSourceCache: "1s",
        secretSourceStale: "6s",
      },
    },
  };
}
