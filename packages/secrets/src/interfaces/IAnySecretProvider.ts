import type { ISecretProvider } from "./ISecretProvider.ts";
import type { ISecretScheme } from "./ISecretScheme.ts";

/** An `ISecretProvider` of any one scheme: the union of the providers of every scheme. */
export type IAnySecretProvider<TScheme extends ISecretScheme = ISecretScheme> = TScheme extends ISecretScheme
  ? ISecretProvider<TScheme>
  : never;
