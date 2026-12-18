import { Agent } from "node:https";
import type { ITlsIdentity } from "../interfaces/ITlsIdentity.ts";
import type { IMtlsAgent } from "../interfaces/IMtlsAgent.ts";
import type { ITlsMaterial } from "../interfaces/ITlsMaterial.ts";
import { useTlsMaterial } from "../clients/useTlsMaterial.ts";
import { IDLE_CONNECTION_TIMEOUT_MS } from "../constants/IDLE_CONNECTION_TIMEOUT_MS.ts";

/**
 * HTTPS agents for `node:https` requests over mutual TLS: each presents the
 * identity's certificate and accepts a server only with a certificate of
 * the identity's authority for the host name it is asked for. Connections
 * are kept alive and closed once unused for `IDLE_CONNECTION_TIMEOUT_MS`.
 * When the files change, the next request gets a new agent and new
 * connections, while requests already running finish on the old
 * agent, which is closed once it has none left. There is no fallback to
 * plain HTTP.
 *
 * @param identity - The TLS identity of the client.
 * @returns The agents, or `undefined` for an identity this package did not make.
 */
export function createMtlsAgent(identity: ITlsIdentity): IMtlsAgent | undefined {
  const material = useTlsMaterial().get(identity);
  if (material === undefined) return undefined;
  const state = { version: identity.version(), agent: agentOf(material()), retired: new Set<Agent>() };
  return {
    current: () => {
      const version = identity.version();
      if (version !== state.version) {
        state.retired.add(state.agent);
        state.agent = agentOf(material());
        state.version = version;
      }
      for (const agent of state.retired) {
        if (!hasActiveSockets(agent)) {
          agent.destroy();
          state.retired.delete(agent);
        }
      }
      return state.agent;
    },
    close: () => {
      for (const agent of [...state.retired, state.agent]) agent.destroy();
      state.retired.clear();
    },
  };
}

/** A keep-alive agent with the certificate, key and authority of the files. */
function agentOf(material: ITlsMaterial): Agent {
  return new Agent({
    keepAlive: true,
    timeout: IDLE_CONNECTION_TIMEOUT_MS,
    cert: material.certificate,
    key: material.privateKey,
    ca: [...material.authorities],
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  });
}

/** Whether a request still uses one of the agent's connections. */
function hasActiveSockets(agent: Agent): boolean {
  return Object.values(agent.sockets).some((sockets) => (sockets?.length ?? 0) > 0);
}
