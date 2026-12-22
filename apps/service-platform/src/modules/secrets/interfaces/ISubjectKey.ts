import type { ISecretFolderGrant } from "./ISecretFolderGrant.ts";

/** A principal that holds rights. */
export type ISubjectKey = Pick<ISecretFolderGrant, "subjectType" | "subjectId">;
