import {
  defineContractSteps,
  defineDatabaseContractSteps,
  defineFakePlatformSteps,
  defineResponseSteps,
} from "@fundusstack/testing";
import { recordApiCall } from "../support/recordApiCall.ts";
import { sampleContractOptions } from "../support/sampleContractOptions.ts";

defineResponseSteps();
defineFakePlatformSteps({ recordApiCall });
defineContractSteps(sampleContractOptions);
// The package test runs the database contract features with the others.
defineDatabaseContractSteps(sampleContractOptions);
