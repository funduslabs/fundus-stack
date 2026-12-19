import type { H3Event } from "h3";

/**
 * The path template of the route a request matched, as the OpenAPI
 * document names it: Nitro's `/users/:id` is `/users/{id}`, its
 * `/**:path` is `/{path}`, as Nitro writes the document. Never the path of
 * the request, so it holds no id (policy § 10.6 (2), § 10.8 (1)).
 *
 * @param event - The event of the request.
 * @returns The template, or `undefined` when no route matched.
 */
export function routeTemplateOf(event: H3Event): string | undefined {
  const route = event.context.matchedRoute?.route;
  if (route === undefined) return undefined;
  let anonymous = 0;
  return route
    .replaceAll(/:(\w+)\(\.\*\)/gu, (_, name: string) => `{${name}}`)
    .replaceAll(/:(\w+)/gu, (_, name: string) => `{${name}}`)
    .replaceAll(/\/\*\//gu, () => `/{param${++anonymous}}/`)
    .replace(/\*\*\{/u, "{")
    .replace(/\/\*\*$/u, () => `/{*param${++anonymous}}`);
}
