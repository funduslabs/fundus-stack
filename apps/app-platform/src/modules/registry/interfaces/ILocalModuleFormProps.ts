import type { ILocalModule } from "@fundusstack/platform-sdk";

/** Props of `LocalModuleForm`. */
export interface ILocalModuleFormProps {
  /** The user's local modules: a slug they have gets the new address. */
  readonly modules: readonly ILocalModule[];
}
