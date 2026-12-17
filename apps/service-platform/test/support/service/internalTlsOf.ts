import { join } from "node:path";
import { internalDirectoryOf } from "./internalDirectoryOf.ts";

/** The certificate, key and authority of a service of the run, as `tls` sections name them. */
interface TlsFiles {
  readonly certificateFile: string;
  readonly privateKeyFile: string;
  readonly authorityFile: string;
}

/**
 * The `tls` sections of the platform (`platform.http.tls`) and the gateway
 * (`gateway.tls`) with the run's internal authority: they connect over
 * mutual TLS, so that the platform knows the gateway by its certificate.
 */
export function internalTlsOf(runDirectory: string): {
  readonly platform: TlsFiles;
  readonly gateway: TlsFiles;
} {
  const directory = internalDirectoryOf(runDirectory);
  const filesOf = (name: string): TlsFiles => ({
    certificateFile: join(directory, `${name}.crt`),
    privateKeyFile: join(directory, `${name}.key`),
    authorityFile: join(directory, "ca.crt"),
  });
  return { platform: filesOf("service-platform"), gateway: filesOf("service-gateway") };
}
