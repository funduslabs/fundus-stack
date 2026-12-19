/** `/api/<slug>` at the start of a path. */
const API_PATH = /^\/api\/([^/]+)/u;

/**
 * The path to log for a request whose path no OpenAPI document has a
 * template for: a template of its own in which every part the client chose
 * is a parameter. Only the slug of `platform` and of a product the platform
 * admitted (`product`) stay, as they name a service of the installation.
 *
 * - `/api/<product>/{path}`, `/api/platform/{path}`
 * - `/api/x-{name}/{path}` for a customer service, whose name a tenant chose
 * - `/api/{slug}/{path}` for any other slug
 * - `/_modules/{path}` for the files of modules
 * - `/{path}` for everything else: the host page and its routes
 *
 * @param path - The path of the request, without its query.
 * @param product - The slug of the product the platform admitted the request to, if any.
 * @returns The path template to log.
 */
export function fallbackPathOf(path: string, product?: string): string {
  if (product !== undefined) return `/api/${product}/{path}`;
  const slug = API_PATH.exec(path)?.[1];
  if (slug === "platform") return "/api/platform/{path}";
  if (slug?.startsWith("x-") === true) return "/api/x-{name}/{path}";
  if (slug !== undefined) return "/api/{slug}/{path}";
  if (path.startsWith("/_modules/")) return "/_modules/{path}";
  return "/{path}";
}
