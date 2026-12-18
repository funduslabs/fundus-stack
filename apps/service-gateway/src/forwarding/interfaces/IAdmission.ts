/** The answer of `service-platform` to the question whether a call to a product may go on. */
export type IAdmission =
  | {
      /** The call may go on. */
      readonly isGranted: true;
      /** The product's address. */
      readonly base: string;
      /** The path below the product and the query. */
      readonly path: string;
      /** The receiver's JWT the gateway got by token exchange, to send as bearer token. */
      readonly token: string;
      /**
       * For a customer service or a gateway route: the tenant, and the
       * authority of the server certificate; a gateway route without one
       * trusts the public authorities.
       */
      readonly tenant?: { readonly id: string; readonly authority?: string };
      /** Whether the call goes through a gateway route to a target outside the installation. */
      readonly isRoute: boolean;
    }
  | {
      /** The call may not go on. */
      readonly isGranted: false;
      /** The answer of `service-platform`, which is the answer to the client. */
      readonly answer: Response;
    };
