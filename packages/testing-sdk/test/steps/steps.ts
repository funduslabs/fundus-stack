import { defineContractSteps, defineDatabaseContractSteps } from "@fundusstack/testing-sdk/contract";
import { defineFakePlatformSteps } from "@fundusstack/testing-sdk/fakes";
import { defineResponseSteps } from "@fundusstack/testing-sdk/steps";
import { recordApiCall } from "../support/recordApiCall.ts";
import { sampleContractOptions } from "../support/sampleContractOptions.ts";

defineResponseSteps();
defineFakePlatformSteps({ recordApiCall });
defineContractSteps(sampleContractOptions);
// The package test runs the database contract features with the others.
defineDatabaseContractSteps(sampleContractOptions);
