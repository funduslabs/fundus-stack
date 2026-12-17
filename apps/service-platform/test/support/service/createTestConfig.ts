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
 * service, the public scheme `http`, the PostgreSQL roles, SpiceDB and Mailpit
 * of the run, the harness operator and a pool of operator addresses for
 * scenarios, `X-Forwarded-For` trusted from 127.0.0.1 (every test client
 * has its own address), small rate limits, a longest token lifetime, the
 * test products (`testProducts`) served by the stub product, short
 * durations so that expiry, key rotation
 * and retries can be tested by waiting, response validation on, and,
 * when given, the Prometheus endpoint and an OTLP export every 200 ms.
 */
export function createTestConfig(input: TestConfigInput): Record<string, unknown> {
  const { postgres } = input;
  const database = input.database ?? postgres.database;
  return {
    platform: {
      logLevel: "info",
      ...(input.operatorSetup === "no-address"
        ? {}
        : { operatorAddress: `${testBaseHost}:${input.servicePort}` }),
      baseDomain: `${testBaseHost}:${input.servicePort}`,
      // The tenants of the test run are served over plain HTTP.
      publicScheme: "http",
      database: {
        url: postgresUrl({ endpoint: postgres, role: postgres.application, database }),
        ownerUrl: postgresUrl({ endpoint: postgres, role: postgres.owner, database }),
      },
      spiceDb: { url: input.spiceDb.url, presharedKey: input.spiceDb.presharedKey },
      http: { validateResponses: true, trustedProxies: ["127.0.0.1", "::1"], behindGateway: true },
      ...(input.telemetry === undefined
        ? {}
        : {
            telemetry: {
              otlp: { endpoint: input.telemetry.otlpEndpoint, exportInterval: "200ms" },
              prometheus: { port: input.telemetry.prometheusPort, host: "127.0.0.1" },
            },
          }),
      operators:
        input.operatorSetup === "no-operators"
          ? []
          : [harnessOperatorEmail, ...operatorPoolAddresses].filter(
              (address) => !(input.removedOperators ?? []).includes(address),
            ),
      mail: {
        from: "Fundus Test <no-reply@platform.test>",
        // nodemailer resolves host names through DNS, which does not know `localhost` everywhere.
        smtp: {
          host: input.mailpit.smtpHost.replace(/^localhost$/u, "127.0.0.1"),
          port: input.mailpit.smtpPort,
        },
      },
      mfa: { issuer: "Fundus Test" },
      keyManagement: { type: "file", active: "test", keys: { test: testMasterKeyFile() } },
      valkey: { url: input.valkey.url },
      webhooks: {
        maxAttempts: 3,
        disableAfterFailures: 5,
        allowHttp: true,
        allowedPrivateAddresses: ["127.0.0.1"],
      },
      internalSubscribers: testInternalSubscribers(input.stubProduct.url),
      products: testProducts(input.stubProduct.url),
      rateLimits: { requestsPerClient: 20, signInsPerAddress: 3 },
      oauth: { jwksUri: { allowHttp: true, allowedPrivateAddresses: ["127.0.0.1"] } },
      durations: {
        dataKeyCache: "1s",
        signInCode: "5s",
        signInCodeResend: "1s",
        reauthentication: "5s",
        session: "1m",
        sessionPurge: "200ms",
        notificationPurge: "200ms",
        tenantDeletionPoll: "200ms",
        authorizationCode: "5s",
        authorizationRequest: "5s",
        accessToken: "1m",
        refreshToken: "2m",
        // An owner invitation's lifetime starts when POST /tenants begins, which takes seconds on a busy run.
        invitation: "15s",
        idempotencyKey: "1m",
        rateLimitWindow: "1m",
        signInAddressWindow: "1m",
        sessionActivity: "1m",
        readinessTimeout: "1s",
        startRetry: "200ms",
        outboxPoll: "100ms",
        outboxLease: "5s",
        outboxRetry: "200ms",
        webhookTimeout: "2s",
        webhookRetry: "200ms",
        webhookPoll: "100ms",
        webhookSecretOverlap: "3s",
        webhookRetention: "8s",
        eventStreamHeartbeat: "1s",
        signingKeyRotation: "6s",
        jwksMaxAge: "1s",
        manifestRefresh: "1s",
        manifestTimeout: "1s",
        proxyTimeout: "2s",
        proxyIdleTimeout: "1s",
      },
    },
  };
}
