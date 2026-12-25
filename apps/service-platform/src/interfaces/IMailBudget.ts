/** How many mails a day may go out together. */
export interface IMailBudget {
  /** The Valkey key they are counted under. */
  readonly key: string;
  /** The most in 24 hours. */
  readonly limit: number;
}
