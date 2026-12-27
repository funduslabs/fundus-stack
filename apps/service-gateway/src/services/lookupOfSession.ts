import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { z } from "zod";
import { exchangeCredential } from "../exchange/exchangeCredential.ts";
import { presentedCredentialsOf } from "../exchange/presentedCredentialsOf.ts";
import { callerOfToken } from "../forwarding/callerOfToken.ts";
import { forwardRequest } from "../forwarding/forwardRequest.ts";
import type { ILookupModulesArgs } from "../interfaces/ILookupModulesArgs.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../clients/useInternalTransport.ts";

/** The path the lookup is sent to; the platform answers the lookup header on every path. */
const LOOKUP_PATH = "/api/platform/v1/organization/modules";

/** Headers of the client that do not go with the lookup: its credentials and what only the gateway sends. */
const WITHHELD: readonly string[] = [
  "cookie",
  "authorization",
  "x-fundus-admission",
  "x-fundus-lookup",
  "if-none-match",
  "if-modified-since",
] as const;

/** The answer to a request without a session that authenticates somebody. */
const UNAUTHENTICATED: IRequestError = {
  code: "unauthenticated",
  detail: "A valid session is required.",
} as const;

/** The answer when the platform refuses the lookup to the caller. */
const FORBIDDEN: IRequestError = {
  code: "forbidden",
  detail: "The session may not load this module.",
} as const;

/** The answer when the platform answers the lookup with anything but the modules. */
const NO_MODULES: IRequestError = {
  code: "bad_gateway",
  detail: "service-platform sent no modules.",
} as const;

/**
 * A lookup of modules for the user session of the request, from
 * `service-platform` (`X-Fundus-Lookup: <kind>`): the gateway exchanges the
 * user session cookie for a platform JWT and sends the lookup with it, so the
 * platform takes the tenant and the user from the JWT. Only a user session
 * counts: an access token of a service account or the operator session loads
 * no module.
 *
 * @param args - The application, the request and its raw path.
 * @param input - The kind of the lookup and the schema of its answer.
 * @returns The lookup with the caller's tenant, `unauthenticated` without a
 *   valid session, `forbidden` when the platform refuses it to the caller, or
 *   `bad_gateway` when the platform fails.
 */
export async function lookupOfSession<TAnswer extends object>(
  args: ILookupModulesArgs,
  input: { readonly kind: string; readonly schema: z.ZodType<TAnswer> },
): Promise<IResult<TAnswer & { readonly tenantId: string }, IRequestError>> {
  const session = presentedCredentialsOf(args.fields.request, "platform").find(
    (credential) => credential.kind === "session",
  );
  if (session === undefined) return err(UNAUTHENTICATED);
  const exchange = await exchangeCredential({ ...args, credential: session, receiver: "platform" });
  if (exchange.kind === "failed") {
    await exchange.answer.body?.cancel();
    return err({ code: "bad_gateway", detail: "service-platform cannot be reached." });
  }
  if (exchange.kind !== "token") return err(UNAUTHENTICATED);
  const caller = callerOfToken(exchange.token);
  args.fields.identifyCaller(caller);
  const answer = await askPlatform(args, { token: exchange.token, kind: input.kind });
  return lookupOf(answer, { tenantId: caller.tenantId, schema: input.schema });
}

/** The lookup of the platform's answer for the tenant of the caller. */
async function lookupOf<TAnswer extends object>(
  answer: Response,
  input: { readonly tenantId: string | undefined; readonly schema: z.ZodType<TAnswer> },
): Promise<IResult<TAnswer & { readonly tenantId: string }, IRequestError>> {
  if (answer.status !== 200) {
    await answer.body?.cancel();
    if (answer.status === 401) return err(UNAUTHENTICATED);
    return err(answer.status === 403 ? FORBIDDEN : NO_MODULES);
  }
  const body = await attempt(() => answer.json());
  const parsed = input.schema.safeParse(body.isOk ? body.value : undefined);
  const { tenantId } = input;
  if (!parsed.success || tenantId === undefined) return err(NO_MODULES);
  return ok({ ...parsed.data, tenantId });
}

/** Sends the lookup to the platform with the platform JWT of the caller. */
function askPlatform(
  args: ILookupModulesArgs,
  input: { readonly token: string; readonly kind: string },
): Promise<Response> {
  return forwardRequest({
    fields: args.fields,
    durations: useGatewayConfig().durations,
    transport: useInternalTransport(),
    base: useGatewayConfig().platformUrl,
    path: LOOKUP_PATH,
    service: "service-platform",
    method: "GET",
    isBodyless: true,
    headers: { "x-fundus-lookup": input.kind, authorization: `Bearer ${input.token}` },
    withhold: new Set(WITHHELD),
  });
}
