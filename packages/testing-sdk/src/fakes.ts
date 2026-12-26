/**
 * @file Public API of `@fundusstack/testing-sdk/fakes`: stand-ins for what a service talks to: the platform and a secret source.
 */
export { startFakeSecretSource } from "./services/startFakeSecretSource.ts";
export type { IRemoveSecretArgs } from "./interfaces/IRemoveSecretArgs.ts";
export type { ISetSecretArgs } from "./interfaces/ISetSecretArgs.ts";
export type { IFakeSecretSource } from "./interfaces/IFakeSecretSource.ts";
export type { IStartFakeSecretSourceArgs } from "./interfaces/IStartFakeSecretSourceArgs.ts";
export type { IFakeSecretResolution } from "./interfaces/IFakeSecretResolution.ts";
export { startFakePlatform } from "./services/startFakePlatform.ts";
export type { IIssueAccessTokenArgs } from "./interfaces/IIssueAccessTokenArgs.ts";
export type { IFakeDemoMode } from "./interfaces/IFakeDemoMode.ts";
export type { ISetDemoModeArgs } from "./interfaces/ISetDemoModeArgs.ts";
export type { IFakeDeletionEventType } from "./interfaces/IFakeDeletionEventType.ts";
export type { IDeletionEventOfArgs } from "./interfaces/IDeletionEventOfArgs.ts";
export type { IFakeOrganization } from "./interfaces/IFakeOrganization.ts";
export type { IFakePermissionGrant } from "./interfaces/IFakePermissionGrant.ts";
export type { IFakePlatform } from "./interfaces/IFakePlatform.ts";
export type { IStartFakePlatformArgs } from "./interfaces/IStartFakePlatformArgs.ts";
export type { IFakePrincipal } from "./interfaces/IFakePrincipal.ts";
export type { IFakeServiceAccount } from "./interfaces/IFakeServiceAccount.ts";
export type { IFakeCredential } from "./interfaces/IFakeCredential.ts";
export type { IAddPrincipalArgs } from "./interfaces/IAddPrincipalArgs.ts";
export type { IFakePrincipalType } from "./interfaces/IFakePrincipalType.ts";
export type { IMintProductJwtArgs } from "./interfaces/IMintProductJwtArgs.ts";
export type { IReceivedPlatformEvent } from "./interfaces/IReceivedPlatformEvent.ts";
export { defineFakePlatformSteps } from "./services/defineFakePlatformSteps.ts";
export type { IFakePlatformSteps } from "./interfaces/IFakePlatformSteps.ts";
export type { IFakePlatformWorld } from "./interfaces/IFakePlatformWorld.ts";
