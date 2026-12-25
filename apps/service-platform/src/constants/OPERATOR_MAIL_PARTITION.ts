import type { IMailPartition } from "../interfaces/IMailPartition.ts";
import { OPERATOR_PARTITION } from "./OPERATOR_PARTITION.ts";

/** Whom the mails to operators belong to. */
export const OPERATOR_MAIL_PARTITION: IMailPartition = { id: OPERATOR_PARTITION, isDemo: false } as const;
