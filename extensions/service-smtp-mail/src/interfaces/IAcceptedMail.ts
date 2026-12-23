/** A mail the service took: sent now, or known by its ID and not sent again. */
export interface IAcceptedMail {
  /** Whether it was sent now or is a known ID. */
  readonly outcome: "sent" | "duplicate";
  /** The kind of the mail. */
  readonly kind: string;
}
