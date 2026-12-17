import type { IRefusedModule } from "./IRefusedModule.ts";

/** What `mountModules` answers. */
export interface IMountedModules {
  /** The modules whose pages the router refused, known at once. */
  readonly refused: readonly IRefusedModule[];
  /** Puts the new route tree in place; await it before the next change of the router. */
  readonly mounted: () => Promise<void>;
}
