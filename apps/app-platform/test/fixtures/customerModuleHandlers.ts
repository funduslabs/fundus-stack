import { HttpResponse } from "msw";

const JSON_API = "application/vnd.api+json";

/** The hosts the platform refuses for a customer module: loopback, link-local and metadata addresses. */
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
 * What the platform refuses of a new customer module: a slug of the wrong
 * form (`400`) or one the organization has (`409`
 * `customer_module_slug_taken`), and a URL that is not `https` or names a
 * refused host (`422`); `undefined` when it is registered.
 */
export function moduleRefusalOf(
  attributes: Record<string, unknown>,
  taken: readonly string[],
): Response | undefined {
  const slug = textOf(attributes["slug"]);
  const url = URL.canParse(textOf(attributes["url"])) ? new URL(textOf(attributes["url"])) : undefined;
  if (!/^x-[a-z0-9][a-z0-9-]{0,60}$/u.test(slug))
    return refuse(400, "invalid_request", "/data/attributes/slug");
  if (taken.includes(slug)) return refuse(409, "customer_module_slug_taken", "/data/attributes/slug");
  if (url === undefined || url.protocol !== "https:" || REFUSED_HOSTS.test(url.hostname)) {
    return refuse(422, "validation_failed", "/data/attributes/url");
  }
  return undefined;
}

/**
 * What the platform refuses of a new local module: a slug the user has
 * (`409` `local_module_slug_taken`) and an address that is not `localhost`
 * or `127.0.0.1` with a port and nothing else (`422`); `undefined` when it
 * is entered.
 */
export function localModuleRefusalOf(
  attributes: Record<string, unknown>,
  taken: readonly string[],
): Response | undefined {
  const slug = textOf(attributes["slug"]);
  const url = URL.parse(textOf(attributes["url"]));
  if (taken.includes(slug)) return refuse(409, "local_module_slug_taken", "/data/attributes/slug");
  const isLocal =
    url !== null &&
    ["localhost", "127.0.0.1"].includes(url.hostname) &&
    url.port !== "" &&
    url.pathname === "/" &&
    [url.username, url.password, url.search, url.hash].every((part) => part === "");
  return isLocal ? undefined : refuse(422, "validation_failed", "/data/attributes/url");
}
