import { http, HttpResponse, type HttpHandler } from "msw";
import type { IPlatformCredential, IPlatformTransport, IServiceCredentials } from "@fundusstack/platform-sdk";

/** The address of the stub platform. */
export const PLATFORM_URL: string = "http://127.0.0.1:8420";
/** The base of its API. */
export const API: string = `${PLATFORM_URL}/api/platform/v1`;
/** The tenant most tests act in. */
export const TENANT: string = "01900000-0001-7413-8100-000000000000";
/** Another tenant. */
export const OTHER_TENANT: string = "01900000-0002-7413-8100-000000000000";

/** A transport that sends the name of its principal as the token. */
export function transportOf(principal: string, tenantId: string): IPlatformTransport {
  const credential: IPlatformCredential = { token: principal, issuer: `${PLATFORM_URL}/`, tenantId };
  return { credential: async () => ({ isOk: true, value: credential }) };
}

/** Service credentials of `notes` that ask no token endpoint. */
export const credentials: Pick<IServiceCredentials, "forTenant"> = {
  forTenant: (tenantId) => transportOf(`notes@${tenantId}`, tenantId),
};

/** A JSON:API error answer. */
export function refused(status: number, code: string, headers: Record<string, string> = {}): Response {
  return HttpResponse.json(
    { errors: [{ status: String(status), code, detail: `Refused: ${code}.` }] },
    { status, headers },
  );
}

/** The entries of a resolution request. */
export interface IEntry {
  readonly reference?: string;
  readonly declaredName?: string;
}

/** Answers `POST /secret-resolutions` with the entries and the principal that asks. */
export function onResolution(
  answer: (entries: readonly IEntry[], principal: string) => Response | Promise<Response>,
): HttpHandler {
  return http.post(`${API}/secret-resolutions`, async ({ request }) => {
    const document = (await request.json()) as {
      data: { attributes: { entries: readonly IEntry[] } };
    };
    const principal = request.headers.get("authorization")?.replace("Bearer ", "") ?? "";
    return answer(document.data.attributes.entries, principal);
  });
}
