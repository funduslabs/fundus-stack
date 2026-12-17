/** The answer of `service-platform` to the question whether a call to a product may go on. */
export type Admission =
  | {
      /** The call may go on. */
      readonly granted: true;
      /** The product's address. */
      readonly base: string;
      /** The path below the product and the query. */
      readonly path: string;
      /** The receiver's JWT the gateway got by token exchange, to send as bearer token. */
      readonly token: string;
      /** For a customer service: its tenant and the authority of its server certificate. */
      readonly tenant?: { readonly id: string; readonly authority: string };
    }
  | {
      /** The call may not go on. */
      readonly granted: false;
      /** The answer of `service-platform`, which is the answer to the client. */
      readonly answer: Response;
    };
