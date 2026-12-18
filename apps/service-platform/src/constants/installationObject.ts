import type { ObjectReference } from "@fundusstack/authz";

/**
 * The one object of the SpiceDB definition `installation`: the permission
 * `operator` on it is what makes someone an operator (policy 09 § 9.8 (6)).
 */
export const installationObject: ObjectReference = { type: "installation", id: "installation" } as const;
