/**
 * The operator address of the test run (operator API, sign-in on the operator address).
 * Tenant hosts are `<slug>.<operator address>`. Requests reach the local service
 * through the `Host` header, so the name never needs to resolve.
 */
export const testBaseHost = "platform.test";
