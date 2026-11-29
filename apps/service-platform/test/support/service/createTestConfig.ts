/**
 * The test `fundus.config.yaml` of the service, as an object. Durations are
 * short so that expiry can be tested by waiting; response validation is on.
 * When the service gets a config key for an outside system, pass the started
 * containers in and set it from them (e.g. `database.url` from `postgres.url`).
 */
export function createTestConfig(): Record<string, unknown> {
  return {
    platform: {
      logLevel: "info",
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
      },
    },
  };
}
