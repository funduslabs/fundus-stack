/**
 * Whether module tests may run against a server that already listens on
 * their port: `FUNDUS_REUSE_TEST_SERVER` is `1`. Otherwise they fail, as it may
 * serve the Storybook of another checkout.
 *
 * @returns Whether the developer opted in.
 */
export function canReuseTestServer(): boolean {
  return process.env["FUNDUS_REUSE_TEST_SERVER"] === "1";
}
