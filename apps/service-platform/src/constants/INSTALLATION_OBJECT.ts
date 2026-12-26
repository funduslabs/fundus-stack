import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * The one object of the SpiceDB definition `installation`: the permission
 * `operator` on it is what makes someone an operator (policy 09 § 9.8 (6)).
 */
export const INSTALLATION_OBJECT: IObjectReference = { type: "installation", id: "installation" } as const;
