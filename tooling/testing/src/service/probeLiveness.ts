import type { LivenessProbeInput } from "../interfaces/LivenessProbeInput.ts";

/**
 * `true` when the service answers `/health/live` with `200`, `undefined`
 * while it is still starting; fails when the process has exited.
 */
export async function probeLiveness(input: LivenessProbeInput): Promise<true | undefined> {
  if (input.child.exitCode !== null)
    throw new Error(`The service exited with code ${input.child.exitCode} during start.`);
  try {
    const response = await fetch(`http://127.0.0.1:${input.port}/health/live`);
    return response.status === 200 ? true : undefined;
  } catch {
    return undefined;
  }
}
