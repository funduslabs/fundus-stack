import type { InferSelectModel } from "drizzle-orm";
import type { secretsSource } from "../tables/secretsSource.ts";

/** A secret source, as stored. */
export interface ISecretSource extends InferSelectModel<typeof secretsSource> {}
