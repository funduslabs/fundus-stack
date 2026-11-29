import type { TestConfigInput } from "../interfaces/TestConfigInput.ts";
import { postgresUrl } from "../postgresUrl.ts";
import { testBaseHost } from "../testBaseHost.ts";

/**
 * The test `fundus.config.yaml` of the service, as an object: `multi`
 * tenancy on the test base host, the PostgreSQL roles and SpiceDB of the
 * run, short durations so that expiry and retries can be tested by
 * waiting, and response validation on.
 */
export function createTestConfig(input: TestConfigInput): Record<string, unknown> {
  const { postgres } = input;
  const database = input.database ?? postgres.database;
  return {
    platform: {
      logLevel: "info",
      tenancy: { mode: "multi" },
      baseDomain: testBaseHost,
      database: {
        url: postgresUrl({ endpoint: postgres, role: postgres.application, database }),
        ownerUrl: postgresUrl({ endpoint: postgres, role: postgres.owner, database }),
      },
      spiceDb: { url: input.spiceDb.url, presharedKey: input.spiceDb.presharedKey },
      http: { validateResponses: true },
      durations: {
        signInCode: "5s",
        signInCodeResend: "1s",
        reauthentication: "5s",
        session: "1m",
        authorizationCode: "5s",
        accessToken: "1m",
        refreshToken: "2m",
        invitation: "5s",
        idempotencyKey: "1m",
        readinessTimeout: "1s",
        startRetry: "200ms",
        outboxPoll: "100ms",
        outboxLease: "5s",
        outboxRetry: "200ms",
      },
    },
  };
}
