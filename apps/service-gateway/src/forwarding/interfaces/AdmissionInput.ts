import type { RequestFields } from "@fundusstack/server";
import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";

/** What `admitProductCall` needs. */
export interface AdmissionInput {
  readonly application: ApplicationContext;
  /** The request to a product. */
  readonly fields: RequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
}
