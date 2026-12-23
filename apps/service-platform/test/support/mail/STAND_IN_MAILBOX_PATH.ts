/**
 * The path of the stand-in mail service every platform of the tests hands
 * its mails to at the webhook receiver, unless a scenario gives a replica a
 * stand-in of its own (`standInMailServicePathOf`). It answers `204`, so
 * every mail is handed over at the first attempt.
 */
export const STAND_IN_MAILBOX_PATH = "/mail-service";
