import { err, ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "./interfaces/IInternalTransport.ts";

/** Where `service-platform` signs the certificate requests of the gateway. */
const CLIENT_CERTIFICATE_PATH = "/_internal/client-certificates";

/**
 * Sends a certificate request of the gateway for a tenant to
 * `service-platform`, over mutual TLS with the gateway's certificate of the
 * internal authority, which the platform requires, and resolves with the
 * certificate its authority signed.
 *
 * @param input - The configuration with the address of the platform, the transport, the tenant and the PEM certificate request.
 * @returns The signed PEM certificate, or `bad_gateway` when the platform cannot be reached or signs none.
 */
export async function requestTenantCertificate(input: {
  readonly config: IGatewayConfig;
  readonly transport: IInternalTransport;
  readonly tenantId: string;
  readonly request: string;
}): Promise<IResult<string, IError>> {
  try {
    const answer = await input.transport.fetch(new URL(CLIENT_CERTIFICATE_PATH, input.config.platformUrl), {
      method: "POST",
      // The header the gateway removes from every request of a client.
      headers: { "content-type": "application/json", accept: "application/json", "x-fundus-admission": "1" },
      body: JSON.stringify({ tenantId: input.tenantId, request: input.request }),
      signal: AbortSignal.timeout(input.config.durations.forwardTimeout),
    });
    const body: unknown = await answer.json().catch(() => undefined);
    const certificate =
      typeof body === "object" && body !== null && "certificate" in body ? body.certificate : undefined;
    if (answer.ok && typeof certificate === "string") return ok(certificate);
    return err({ code: "bad_gateway", detail: `service-platform signed no certificate (${answer.status}).` });
  } catch (cause) {
    return err({ code: "bad_gateway", detail: "service-platform cannot be reached.", cause });
  }
}
