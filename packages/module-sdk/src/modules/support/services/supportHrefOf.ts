import type { ISupportRequest } from "../../../interfaces/ISupportRequest.ts";
import { SUPPORT_PAGE_PATH } from "../constants/SUPPORT_PAGE_PATH.ts";
import type { ISupportHrefOfArgs } from "../interfaces/ISupportHrefOfArgs.ts";
import { limitedSupportRequest } from "./limitedSupportRequest.ts";

/**
 * The address of a link to the help. With a module it is the page of the
 * host with the request in its query. A `mailto:` address gets the subject
 * and the text unless the installation set its own; every other contact
 * link, such as a Teams chat or a ticket form, stays as it is.
 *
 * @param args See {@link ISupportHrefOfArgs}.
 * @returns The address for the `href` of a link.
 */
export function supportHrefOf({ target, request }: ISupportHrefOfArgs): string {
  const { subject, message } = limitedSupportRequest(request);
  if (target.kind === "module") return withQuery(SUPPORT_PAGE_PATH, { subject, message });
  if (!/^mailto:/iu.test(target.url)) return target.url;
  return withMailFields(target.url, { subject, message });
}

/** A `mailto:` address with the subject and the text it does not have yet. */
function withMailFields(url: string, { subject, message }: ISupportRequest): string {
  const fields = new URLSearchParams(url.split("?")[1] ?? "");
  const has = (name: string): boolean => [...fields.keys()].some((key) => key.toLowerCase() === name);
  return withQuery(url, {
    subject: has("subject") ? undefined : subject,
    body: has("body") ? undefined : message,
  });
}

/** The address with the parameters that have a value; spaces as `%20`, because mail programs show a `+` as it is. */
function withQuery(url: string, parameters: Readonly<Record<string, string | undefined>>): string {
  const query = Object.entries(parameters)
    .flatMap(([name, value]) => (value === undefined ? [] : [`${name}=${encodeURIComponent(value)}`]))
    .join("&");
  if (query === "") return url;
  return `${url}${url.includes("?") ? "&" : "?"}${query}`;
}
