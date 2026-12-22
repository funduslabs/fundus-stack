import type { SECRET_SOURCE_PROBLEMS } from "../constants/SECRET_SOURCE_PROBLEMS.ts";

/** Why a secret source gives nothing: it does not answer, or it refuses the platform. */
export type ISecretSourceProblem = (typeof SECRET_SOURCE_PROBLEMS)[keyof typeof SECRET_SOURCE_PROBLEMS];
