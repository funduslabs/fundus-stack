import { http, HttpResponse, type RequestHandler } from "msw";
import * as fixtures from "./platformFixtures.ts";

/** Any origin: Storybook's, jsdom's, or a static Storybook of an end-to-end run. */
const ORGANIZATION = "*/api/platform/v1/organization";
const JSON_API = "application/vnd.api+json";

/** The hosts the platform refuses for a customer service: loopback, link-local and metadata addresses. */
const REFUSED_HOSTS = /^(127\.|169\.254\.|0\.0\.0\.0$|\[::1\]$|localhost$)/u;

/** An attribute as text; anything but a string is empty. */
function textOf(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** A refusal at one member, as the platform answers it. */
function refuse(status: number, code: string, pointer: string) {
  return HttpResponse.json(
    { errors: [{ status: String(status), code, detail: "Refused.", source: { pointer } }] },
    { status, headers: { "content-type": JSON_API } },
  );
}

/**
 * What the platform refuses of a new customer service: a slug of the wrong
 * form (`400`) or one the organization has (`409`), a URL that is not
 * `https` or names a refused host, and a value that holds no PEM
 * certificate (`422`); `undefined` when it is registered.
 */
export function refusalOf(
  attributes: Record<string, unknown>,
  taken: readonly string[],
): Response | undefined {
  const slug = textOf(attributes["slug"]);
  const url = URL.canParse(textOf(attributes["url"])) ? new URL(textOf(attributes["url"])) : undefined;
  if (!/^x-[a-z0-9][a-z0-9-]{0,60}$/u.test(slug))
    return refuse(400, "invalid_request", "/data/attributes/slug");
  if (taken.includes(slug)) return refuse(409, "customer_service_slug_taken", "/data/attributes/slug");
  if (url === undefined || url.protocol !== "https:" || REFUSED_HOSTS.test(url.hostname)) {
    return refuse(422, "validation_failed", "/data/attributes/url");
  }
  if (!textOf(attributes["certificateAuthority"]).includes("-----BEGIN CERTIFICATE-----")) {
    return refuse(422, "validation_failed", "/data/attributes/certificateAuthority");
  }
  return undefined;
}

/**
 * The certificate of the organization's authority, `GET /organization/certificate-authority`.
 *
 * @returns The handler.
 */
export function certificateAuthorityHandler(): RequestHandler {
  return http.get(`${ORGANIZATION}/certificate-authority`, () =>
    HttpResponse.json({ data: fixtures.certificateAuthority }, { headers: { "content-type": JSON_API } }),
  );
}
