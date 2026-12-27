import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { MAX_REMEMBERED_MAILS } from "../constants/MAX_REMEMBERED_MAILS.ts";
import type { ISentMails } from "../interfaces/ISentMails.ts";
import { createSentMails } from "../services/createSentMails.ts";

/** The IDs of the mails this replica sent, until they expire. */
export const useSentMails: IMemoized<ISentMails> = memoize(() => createSentMails(MAX_REMEMBERED_MAILS));
