import { sendTlsRequest } from "../http/sendTlsRequest.ts";

/**
 * `true` when the service on the port answers `/health/ready` with `200`,
 * `undefined` otherwise. With an authority, over HTTPS to `localhost`,
 * trusting only that authority.
 */
export async function probeReadiness(port: number, authorityFile?: string): Promise<true | undefined> {
  try {
    const status =
      authorityFile === undefined
        ? (await fetch(`http://127.0.0.1:${port}/health/ready`)).status
        : (await sendTlsRequest({ port, path: "/health/ready", authorityFile })).response.status;
    return status === 200 ? true : undefined;
  } catch {
    return undefined;
  }
}
