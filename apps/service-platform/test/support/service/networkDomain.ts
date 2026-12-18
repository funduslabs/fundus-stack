/**
 * The domain of the services' containers on the run's network: the
 * platform, the gateway and their replicas are `<name>.test.internal`, so
 * that the certificates of the run's internal authority, made out to
 * `*.test.internal`, serve all of them.
 */
export const networkDomain = "test.internal";
