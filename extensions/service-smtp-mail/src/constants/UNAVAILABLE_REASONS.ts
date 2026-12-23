/**
 * Why the mail server took no mail, by the code nodemailer gives the failure,
 * for the `detail` of `503` `unavailable`. None repeats a reply of the mail
 * server, which can name the recipient.
 */
export const UNAVAILABLE_REASONS = {
  EAUTH: "The mail server refused the user or the password of the configuration.",
  ENOAUTH: "The mail server asks for a user and a password, and the configuration has none.",
  ETLS: "No TLS connection to the mail server could be made, and the configuration requires TLS.",
  ECONNECTION: "The mail server cannot be reached.",
  ESOCKET: "The mail server cannot be reached.",
  EDNS: "The host name of the mail server cannot be resolved.",
  ETIMEDOUT: "The mail server did not answer in time.",
} as const;
