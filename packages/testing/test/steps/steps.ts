import { defineContractSteps, defineFakePlatformSteps, defineResponseSteps } from "@fundusstack/testing";
import { recordApiCall } from "../support/recordApiCall.ts";
import { sampleContractOptions } from "../support/sampleContractOptions.ts";

defineResponseSteps();
defineFakePlatformSteps({ recordApiCall });
defineContractSteps(sampleContractOptions);
