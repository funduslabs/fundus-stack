import type { IIfMatchCondition } from "../../../interfaces/IIfMatchCondition.ts";
import type { IGrantId } from "./IGrantId.ts";

/** Input of `deleteSecretFolderGrant`. */
export interface IDeleteSecretFolderGrantArgs extends IGrantId, IIfMatchCondition {}
