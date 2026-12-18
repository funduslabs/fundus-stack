/** Who acted for the actor, like `act` in the JWT (RFC 8693). */
export interface IActorDelegate {
  readonly sub: string;
}
