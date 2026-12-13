import { postgresUrl } from "@funduslabs/testing";
import type { TestConfigInput } from "../interfaces/TestConfigInput.ts";
import { harnessOperatorEmail } from "../identity/harnessOperatorEmail.ts";
import { operatorPoolAddresses } from "../identity/operatorPoolAddresses.ts";
import { testBaseHost } from "../testBaseHost.ts";
import { testProducts } from "./testProducts.ts";

/** Key of the authenticator secrets in tests (base64 of 32 bytes); test data only. */
const TEST_MFA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");

/** Key of the webhook signing secrets in tests (base64 of 32 bytes); test data only. */
const TEST_WEBHOOK_ENCRYPTION_KEY = Buffer.alloc(32, 9).toString("base64");

/** Key of the private signing keys in tests (base64 of 32 bytes); test data only. */
const TEST_SIGNING_KEY_ENCRYPTION_KEY = Buffer.alloc(32, 11).toString("base64");

/** A key ring with one key, as configured in `fundus.config.yaml`. */
function testKeyRingOf(key: string): Record<string, unknown> {
  return { active: "test", keys: { test: key } };
}

/**
 * The test `fundus.config.yaml` of the service, as an object: the operator
 * address and the base domain on the test operator address and the port of the
 * service, the PostgreSQL roles, SpiceDB and Mailpit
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
      database: {
        url: postgresUrl({ endpoint: postgres, role: postgres.application, database }),
        ownerUrl: postgresUrl({ endpoint: postgres, role: postgres.owner, database }),
      },
      spiceDb: { url: input.spiceDb.url, presharedKey: input.spiceDb.presharedKey },
      http: { validateResponses: true, trustedProxies: ["127.0.0.1", "::1"] },
      ...(input.telemetry === undefined
        ? {}
        : {
            telemetry: {
              otlp: { endpoint: input.telemetry.otlpEndpoint, exportInterval: "200ms" },
              prometheus: { port: input.telemetry.prometheusPort, host: "127.0.0.1" },
            },
          }),
      operators:
        input.operatorSetup === "no-operators" ? [] : [harnessOperatorEmail, ...operatorPoolAddresses],
      mail: {
        from: "Fundus Test <no-reply@platform.test>",
        // nodemailer resolves host names through DNS, which does not know `localhost` everywhere.
        smtp: {
          host: input.mailpit.smtpHost.replace(/^localhost$/u, "127.0.0.1"),
          port: input.mailpit.smtpPort,
        },
      },
      mfa: { issuer: "Fundus Test", encryptionKeys: testKeyRingOf(TEST_MFA_ENCRYPTION_KEY) },
      valkey: { url: input.valkey.url },
      webhooks: {
        encryptionKeys: testKeyRingOf(TEST_WEBHOOK_ENCRYPTION_KEY),
        maxAttempts: 3,
        disableAfterFailures: 5,
        allowHttp: true,
        allowedPrivateAddresses: ["127.0.0.1"],
      },
      signingKeys: { encryptionKeys: testKeyRingOf(TEST_SIGNING_KEY_ENCRYPTION_KEY) },
      products: testProducts(input.stubProduct.url),
      rateLimits: { requestsPerClient: 20, signInsPerAddress: 3 },
      tokens: { maxLifetime: "400d" },
      licensing: { dataRetentionDays: 0, salesEmail: "sales@example.com" },
      durations: {
        signInCode: "5s",
        signInCodeResend: "1s",
        reauthentication: "5s",
        session: "1m",
        authorizationCode: "5s",
        authorizationRequest: "5s",
        accessToken: "1m",
        refreshToken: "2m",
        invitation: "5s",
        idempotencyKey: "1m",
        rateLimitWindow: "1m",
        signInAddressWindow: "1m",
        sessionActivity: "1m",
        tokenActivity: "1m",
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
        licenseSweep: "200ms",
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
