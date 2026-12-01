/**
 * `true` when the service on the port answers `/health/ready` with `200`,
 * `undefined` otherwise.
 */
export async function probeReadiness(port: number): Promise<true | undefined> {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/health/ready`);
    return response.status === 200 ? true : undefined;
  } catch {
    return undefined;
  }
}
