import { FundusError } from "@funduslabs/core";
import type { FakeCaller } from "../interfaces/FakeCaller.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";

/** Matches `Authorization: Bearer <token>`. */
const BEARER_PATTERN = /^Bearer\s+(\S+)$/iu;

/**
 * Authenticates a call of the platform API (ADR G-0012 §5): a product
 * credential of the product (`aud: platform`, `sub: product:<slug>`) or a
 * product JWT it forwards (`aud: <slug>`, a user or service account the
 * fake platform knows in that tenant). Anything else is `401`.
 */
export async function authenticateCaller(input: FakeRequest): Promise<FakeCaller> {
  const { state } = input;
  const token = BEARER_PATTERN.exec(input.request.headers.authorization ?? "")?.[1];
  const slug = state.manifest.id;
  const credential = token === undefined ? undefined : await state.signer.verify(token, "platform");
  if (
    credential !== undefined &&
    credential.sub === `product:${slug}` &&
    credential["principalType"] === "product" &&
    typeof credential["tenantId"] === "string"
  ) {
    return { kind: "product", tenantId: credential["tenantId"] };
  }
  const forwarded = token === undefined ? undefined : await state.signer.verify(token, slug);
  const principal = forwarded?.sub === undefined ? undefined : state.principals.get(forwarded.sub);
  if (
    principal !== undefined &&
    forwarded?.["tenantId"] === principal.tenantId &&
    forwarded["principalType"] === principal.type
  ) {
    return {
      kind: "principal",
      tenantId: principal.tenantId,
      subject: { type: principal.type, id: principal.id },
    };
  }
  throw new FundusError("unauthenticated", "A valid product credential or product JWT is required.", {
    status: 401,
  });
}
