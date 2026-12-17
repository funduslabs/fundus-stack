import type { IAuthorization } from "./IAuthorization.ts";

/** What the consent screen shows. */
export type IConsentView =
  | { readonly kind: "gone" }
  | { readonly kind: "decided" }
  | { readonly kind: "loading" }
  | { readonly kind: "loadFailed" }
  | {
      readonly kind: "ready";
      readonly authorization: IAuthorization;
      readonly isLeaving: boolean;
      readonly hasDecisionFailed: boolean;
    };
