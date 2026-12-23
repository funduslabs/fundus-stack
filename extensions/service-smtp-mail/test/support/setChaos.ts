import { mailServerOf } from "./environment.ts";

/** A trigger of Mailpit's chaos: the reply code and how often, in percent. */
interface IChaosTrigger {
  readonly ErrorCode: number;
  readonly Probability: number;
}

/** Off: no trigger fires. */
const OFF: IChaosTrigger = { ErrorCode: 451, Probability: 0 };

/**
 * Sets the chaos of Mailpit `chaos`: the triggers given answer every sender, recipient or sign-in with their
 * reply code, the others are switched off.
 *
 * @param triggers - The triggers to set.
 */
export async function setChaos(triggers: {
  readonly Sender?: IChaosTrigger;
  readonly Recipient?: IChaosTrigger;
  readonly Authentication?: IChaosTrigger;
}): Promise<void> {
  const { endpoint } = await mailServerOf("chaos");
  const answer = await fetch(`${endpoint.apiUrl}/api/v1/chaos`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ Sender: OFF, Recipient: OFF, Authentication: OFF, ...triggers }),
  });
  if (!answer.ok)
    throw new Error(`Mailpit refused its chaos triggers: ${answer.status} ${await answer.text()}`);
}
