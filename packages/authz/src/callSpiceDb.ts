import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import type { SpiceDbRequestInput } from "./interfaces/SpiceDbRequestInput.ts";

/**
 * Calls one endpoint of SpiceDB's HTTP API with the preshared key and
 * returns the raw response text. Fails with SpiceDB's message and status
 * (`SpiceDbError`) when the answer is not `200`.
 */
export async function callSpiceDb(context: SpiceDbContext, input: SpiceDbRequestInput): Promise<string> {
  const response = await fetch(new URL(input.path, context.spiceDb.url), {
    method: "POST",
    headers: {
      authorization: `Bearer ${context.spiceDb.presharedKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(input.body),
    ...(input.signal === undefined ? {} : { signal: input.signal }),
  });
  const text = await response.text();
  if (response.status !== 200) {
    throw Object.assign(new Error(`SpiceDB ${input.path} answered ${response.status}: ${text}`), {
      spiceDbStatus: response.status,
    });
  }
  return text;
}
