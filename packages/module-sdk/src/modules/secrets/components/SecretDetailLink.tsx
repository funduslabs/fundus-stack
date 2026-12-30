import { Link } from "../../components/components/Link.tsx";
import { Link as RouterLink, useRouter } from "@tanstack/react-router";
import type { JSX } from "react";
import type { ISecretDetailLinkProps } from "../interfaces/ISecretDetailLinkProps.ts";

/**
 * A link to a secret in the host, `/organization/secrets?reference=<reference>`, through
 * the router of the page. The reference names it, not its id, because the id
 * of a secret of a source cannot be read. A component test or story without
 * a router gets a plain link.
 *
 * @param props See {@link ISecretDetailLinkProps}.
 * @returns The link.
 */
export function SecretDetailLink({ reference, children }: ISecretDetailLinkProps): JSX.Element {
  const hasRouter = Boolean(useRouter({ warn: false }));
  const page: string = "/organization/secrets";
  // Only classes that the UI kit uses itself: the host's stylesheet does not scan this package.
  return (
    <Link asChild variant="muted" className="inline-flex max-w-full min-w-0">
      {hasRouter ? (
        <RouterLink to={page} search={{ reference }}>
          {children}
        </RouterLink>
      ) : (
        <a href={`${page}?reference=${encodeURIComponent(reference)}`}>{children}</a>
      )}
    </Link>
  );
}
