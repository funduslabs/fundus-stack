import type { components } from "../../../generated/v1.ts";

/** An OAuth application (MCP client) registered in the organisation (`applications`): its id and attributes. */
export type IApplication = { readonly id: string } & Readonly<
  components["schemas"]["ApplicationsAttributes"]
>;
