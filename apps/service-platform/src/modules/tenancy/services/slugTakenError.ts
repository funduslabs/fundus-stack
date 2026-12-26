import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` for a slug another tenant has.
 *
 * @param slug - The slug.
 * @returns The error.
 */
export function slugTakenError(slug: string): IRequestError {
  return {
    code: "slug_taken",
    detail: `The slug ${slug} is taken.`,
    source: { pointer: "/data/attributes/slug" },
  };
}
