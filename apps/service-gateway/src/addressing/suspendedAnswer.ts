import { FundusError } from "@fundusstack/platform-sdk/core";
import { endedDemoPolicy } from "./endedDemoPolicy.ts";
import { endedDemoPageOf } from "./endedDemoPageOf.ts";
import type { IEndedDemo } from "./interfaces/IEndedDemo.ts";
import { SHUT_PAGE_POLICY } from "./SHUT_PAGE_POLICY.ts";

/** `/api/` and what follows it: the paths that answer as an API. */
const API_PATH = /^\/api(?:\/|$)/u;

/** The page a browser gets at the address of a suspended tenant. */
const SUSPENDED_PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Organisation suspended</title>
</head>
<body>
<h1>This organisation is suspended</h1>
<p>Nobody can sign in here at the moment. Please contact us to have it reactivated.</p>
</body>
</html>
`;

/**
 * The answer at the address of a suspended tenant (note "Tenancy", States of
 * a tenant): `403`, below
 * `/api/` the error `tenant_suspended`, everywhere else a page that asks
 * people to contact us, or the page of an ended demo (`endedDemoPageOf`).
 *
 * @param input - The method of the request, as a `HEAD` gets no page, its path, and what is known of an ended demo.
 * @returns The `403` page; below `/api/` it throws `tenant_suspended` instead.
 */
export function suspendedAnswer(input: {
  readonly method: string;
  readonly path: string;
  readonly endedDemo: IEndedDemo | undefined;
}): Response {
  if (API_PATH.test(input.path)) {
    throw new FundusError("tenant_suspended", "The organisation is suspended.", { status: 403 });
  }
  const page = input.endedDemo === undefined ? SUSPENDED_PAGE : endedDemoPageOf(input.endedDemo);
  return new Response(input.method === "HEAD" ? null : page, {
    status: 403,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": input.endedDemo === undefined ? SHUT_PAGE_POLICY : endedDemoPolicy(),
      "x-content-type-options": "nosniff",
    },
  });
}
