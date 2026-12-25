import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";

/**
 * Reads the sign-in methods and the privacy notice of the address for the screen.
 *
 * @param flow The sign-in flow.
 */
export async function loadSignInMethods(flow: ISignInFlowContext): Promise<void> {
  flow.setOffer(await flow.requests.methods());
}
