import { execFile } from "node:child_process";
import { join } from "node:path";
import { appDirectory } from "../appDirectory.ts";
import type { CommandResult } from "../interfaces/CommandResult.ts";

/** The server commands' build output (`pnpm build` writes it beside the service's). */
const commandsEntry = join(appDirectory, ".output", "commands", "index.mjs");

/**
 * Runs a server command of the platform as in its container: `node` on the
 * build output, with its arguments and the configuration of the installation.
 */
export function runServerCommand(input: {
  readonly command: string;
  readonly args: readonly string[];
  readonly configFile: string;
  readonly v8CoverageDirectory: string;
}): Promise<CommandResult> {
  return new Promise((resolve) => {
    execFile(
      process.execPath,
      ["--enable-source-maps", commandsEntry, input.command, ...input.args],
      {
        cwd: appDirectory,
        env: {
          ...process.env,
          FUNDUS_CONFIG: input.configFile,
          NODE_V8_COVERAGE: input.v8CoverageDirectory,
        },
        timeout: 15_000,
      },
      (error, stdout, stderr) => {
        const code = typeof error?.code === "number" ? error.code : error === null ? 0 : -1;
        resolve({ exitCode: code, stdout, stderr });
      },
    );
  });
}
