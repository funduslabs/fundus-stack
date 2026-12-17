import { join } from "node:path";

/**
 * The folder of the run's internal authority (`writeInternalCertificates`):
 * the certificates of the platform, the gateway and the stub product. Every
 * service process of the run trusts the authority (`NODE_EXTRA_CA_CERTS`),
 * so that it reaches the stub product over HTTPS also without mutual TLS.
 */
export function internalDirectoryOf(runDirectory: string): string {
  return join(runDirectory, "internal");
}
