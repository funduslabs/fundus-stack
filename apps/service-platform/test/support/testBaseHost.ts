/**
 * The base host of the test run (operator API, sign-in on the base host).
 * Tenant hosts are `<slug>.<base host>`. Requests reach the local service
 * through the `Host` header, so the name never needs to resolve.
 */
export const testBaseHost = "platform.test";
