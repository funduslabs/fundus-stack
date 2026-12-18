import { sendTlsRequest } from "../http/sendTlsRequest.ts";

/**
 * The readiness checks a service of the run answers: `service-platform`
 * its own, `service-gateway` its own at the root. Each answers the other
 * path with `404`.
 */
const READINESS_PATHS = ["/api/platform/v1/health/ready", "/health/ready"];

/**
 * `true` when the service on the port answers its readiness check with
 * `200`, `undefined` otherwise. With an authority, over HTTPS to
 * `localhost`, trusting only that authority.
 */
export async function probeReadiness(port: number, authorityFile?: string): Promise<true | undefined> {
  const statuses = await Promise.all(READINESS_PATHS.map((path) => statusOf(port, path, authorityFile)));
  return statuses.includes(200) ? true : undefined;
}

/** The status of a `GET` of the path, `undefined` when the service does not answer. */
async function statusOf(port: number, path: string, authorityFile?: string): Promise<number | undefined> {
  try {
    return authorityFile === undefined
      ? (await fetch(`http://127.0.0.1:${port}${path}`)).status
      : (await sendTlsRequest({ port, path, authorityFile })).response.status;
  } catch {
    return undefined;
  }
}
