import type { IMailOutcome } from "../interfaces/IMailOutcome.ts";
import { useMailOutcomes } from "../clients/useMailOutcomes.ts";
import { kindOf } from "./kindOf.ts";

/**
 * Counts a mail of the platform in `fundus.smtp-mail.mails`.
 *
 * @param outcome - What became of it.
 * @param kind - Its kind.
 */
export function countMail(outcome: IMailOutcome, kind: string): void {
  useMailOutcomes().add(1, { outcome, kind: kindOf(kind) });
}
