import type { LogEntry } from "../interfaces/LogEntry.ts";
import type { LogFields } from "../interfaces/LogFields.ts";
import type { Logger } from "../interfaces/Logger.ts";
import type { LoggerOptions } from "../interfaces/LoggerOptions.ts";
import type { LogLevel } from "../interfaces/LogLevel.ts";
import { describeError } from "./describeError.ts";

const RANK: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 } as const;

/** One JSON line on stdout, for every level (policy § 10.2 (2)). */
const defaultSink = (entry: LogEntry): void => {
  process.stdout.write(`${JSON.stringify(entry)}\n`);
};

/**
 * Structured JSON logger. Every service logs the same shape: `time`,
 * `level`, `msg`, `service.name`, `service.version` and further fields.
 * A caught error goes into the field `error`; of it, and of every other
 * field that holds an `Error`, only `name`, `code` and the stack trace are
 * written.
 *
 * @param options - The service, the minimum level, bound fields and the sink.
 * @returns The logger.
 */
export function createLogger(options: LoggerOptions): Logger {
  const minimum = RANK[options.level ?? "info"];
  const bound = options.fields ?? {};
  const sink = options.sink ?? defaultSink;

  const write = (level: LogLevel, msg: string, fields?: LogFields): void => {
    if (RANK[level] < minimum) return;
    const described = Object.entries({ ...bound, ...fields }).map(([name, value]) => [
      name,
      value !== undefined && (name === "error" || value instanceof Error) ? describeError(value) : value,
    ]);
    sink({
      ...(Object.fromEntries(described) as LogFields),
      "service.name": options.service.name,
      "service.version": options.service.version,
      level,
      time: new Date().toISOString(),
      msg,
    });
  };

  return {
    debug: (msg, fields) => write("debug", msg, fields),
    info: (msg, fields) => write("info", msg, fields),
    warn: (msg, fields) => write("warn", msg, fields),
    error: (msg, fields) => write("error", msg, fields),
    child: (fields) => createLogger({ ...options, fields: { ...bound, ...fields } }),
  };
}
