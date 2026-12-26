import { z } from "zod";
import { SECRET_NAME_MAX_LENGTH } from "../../secrets/constants/SECRET_NAME_MAX_LENGTH.ts";
import type { ISecretEntryPage } from "../interfaces/ISecretEntryPage.ts";

const answerSchema = z.object({
  data: z.array(
    z.object({
      type: z.literal("secret-entries"),
      attributes: z.object({
        kind: z.enum(["secret", "folder"]),
        name: z.string().min(1).max(SECRET_NAME_MAX_LENGTH),
        version: z.string().min(1).max(128).optional(),
        updatedAt: z.iso.datetime({ offset: true }).optional(),
      }),
      meta: z.object({ page: z.object({ cursor: z.string().min(1).max(1024) }) }),
    }),
  ),
  links: z.object({ next: z.string().nullable() }),
});

/**
 * The page of entries in an answer of `GET /secret-entries`. A next page is
 * read from the cursor of the last entry; `links.next` without an entry is
 * outside the contract.
 *
 * @param body - The parsed body of the answer.
 * @returns The page, or `undefined` for a body outside the contract.
 */
export function secretEntryPageOf(body: unknown): ISecretEntryPage | undefined {
  const answer = answerSchema.safeParse(body);
  if (!answer.success) return undefined;
  const { data, links } = answer.data;
  const entries = data.map(({ attributes: { kind, name, version, updatedAt } }) => ({
    kind,
    name,
    ...(version === undefined ? {} : { version }),
    ...(updatedAt === undefined ? {} : { updatedAt: new Date(updatedAt) }),
  }));
  if (links.next === null) return { entries };
  const next = data.at(-1)?.meta.page.cursor;
  return next === undefined ? undefined : { entries, next };
}
