import type { MAIL_KINDS } from "../constants/MAIL_KINDS.ts";

/** A kind of mail that version 1.0 of the contract knows. */
export type IMailKind = (typeof MAIL_KINDS)[number];
