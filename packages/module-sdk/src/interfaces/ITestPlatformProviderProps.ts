import type { ReactNode } from "react";
import type { ICreateTestPlatformArgs } from "./ICreateTestPlatformArgs.ts";
import type { ITestPlatform } from "./ITestPlatform.ts";

/** The props of `TestPlatformProvider`: a test platform, or the arguments to create one. */
export interface ITestPlatformProviderProps extends ICreateTestPlatformArgs {
  /** A test platform of `createTestPlatform`; otherwise one is created from the arguments. */
  readonly platform?: ITestPlatform;
  /** The module's components. */
  readonly children?: ReactNode;
}
