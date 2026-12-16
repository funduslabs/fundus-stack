import { attempt, err, type IResult, ok } from "@fundusstack/core";
import { readBearerToken, type RequestError } from "@fundusstack/server";
import { z } from "zod";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { wayOutError } from "../errors/wayOutError.ts";

/** What `service-platform` says about the JWT of a call. */
const callerSchema = z.object({ tenantId: z.uuid() });

/**
 * Who calls the way out: only a service of the installation, with a JWT for
 * the gateway in `Proxy-Authorization`, because `Authorization` belongs to
 * the target. `service-platform`, which issued it, verifies it (signature,
 * issuer of its tenant, `aud` `gateway`, expiry and that a service holds it).
 *
 * @param input - The application and the request.
 * @returns The tenant of the call, `unauthenticated`, or `bad_gateway` when
 *   the platform does not answer.
 */
export async function authenticateWayOutCall(input: {
  readonly application: ApplicationContext;
  readonly request: Request;
}): Promise<IResult<{ readonly tenantId: string }, RequestError>> {
  const { application } = input;
  const refused = wayOutError({ code: "unauthenticated", detail: "A JWT of a service is required." });
  const token = readBearerToken(input.request, "proxy-authorization");
  if (token === undefined) return err(refused);
  const asked = await attempt(async () => {
    const answer = await application.transport.fetch(new URL("/", application.config.platformUrl), {
      // The headers the gateway removes from every request of a client.
      headers: {
        "x-fundus-lookup": "way-out",
        "x-fundus-admission": "1",
        authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(application.config.durations.forwardTimeout),
      redirect: "manual",
    });
    const body: unknown = answer.status === 200 ? await answer.json() : await answer.body?.cancel();
    return { status: answer.status, caller: callerSchema.safeParse(body) };
  });
  if (asked.isOk && asked.value.status === 401) return err(refused);
  if (asked.isOk && asked.value.caller.success) return ok(asked.value.caller.data);
  return err(
    wayOutError({
      code: "bad_gateway",
      detail: "service-platform cannot authenticate the call.",
      cause: asked.isOk ? asked.value.status : asked.error,
    }),
  );
}
