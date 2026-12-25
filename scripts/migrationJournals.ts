import { fileAt, gitList } from "./git.ts";

/** The journal of a service's Drizzle migrations. */
const journalPath = /(?:^|\/)migrations\/meta\/_journal\.json$/u;

/** What the checks read of an entry of the journal. */
export interface JournalEntry {
  /** The file name of the migration without `.sql`. */
  readonly tag: string;
  /** When it was generated, in milliseconds since 1970. */
  readonly when: number;
}

/**
 * The migrations of a journal that Drizzle would skip without a word: it
 * applies one only if its `when` is later than that of the newest applied
 * one, whatever its number and place. So `when` rises along the journal, and
 * every entry the target branch does not have is later than all it has.
 */
export function skippedMigrations(
  entries: readonly JournalEntry[],
  onTarget: readonly JournalEntry[],
): string[] {
  const failures: string[] = [];
  let latest: JournalEntry | undefined;
  for (const entry of entries) {
    if (latest !== undefined && entry.when <= latest.when) {
      failures.push(`migration ${entry.tag} is not later than ${latest.tag}, which stands before it.`);
    } else {
      latest = entry;
    }
  }
  const newest = onTarget.toSorted((a, b) => b.when - a.when)[0];
  if (newest === undefined) return failures;
  const isOnTarget = ({ tag, when }: JournalEntry) =>
    onTarget.some((entry) => entry.tag === tag && entry.when === when);
  for (const entry of entries) {
    if (isOnTarget(entry) || entry.when > newest.when) continue;
    failures.push(`migration ${entry.tag} is not later than ${newest.tag}, the newest of the target branch.`);
  }
  return failures;
}

/** The entries of a journal in a commit; none where the commit has no such file. */
function entriesAt(commit: string, path: string): readonly JournalEntry[] {
  const text = fileAt(commit, path);
  if (text === undefined) return [];
  return (JSON.parse(text) as { readonly entries: readonly JournalEntry[] }).entries;
}

/**
 * Checks the journal of every service in `head` against the tip of the target
 * branch, which may have moved on since the branches parted.
 */
export function checkMigrations(target: string, head: string): string[] {
  const journals = gitList("ls-tree", "-r", "-z", "--name-only", head).filter((path) =>
    journalPath.test(path),
  );
  return journals.flatMap((path) =>
    skippedMigrations(entriesAt(head, path), entriesAt(target, path)).map(
      (failure) => `${path}: ${failure} Drizzle would skip it silently: generate it again.`,
    ),
  );
}
