import type { LogEntry } from "../interfaces/LogEntry.ts";
import type { LogFields } from "../interfaces/LogFields.ts";
import type { Logger } from "../interfaces/Logger.ts";
import type { LoggerOptions } from "../interfaces/LoggerOptions.ts";
import type { LogLevel } from "../interfaces/LogLevel.ts";

const RANK: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

const defaultSink = (entry: LogEntry): void => {
  const line = JSON.stringify(entry);
  if (entry.level === "error" || entry.level === "warn") console.error(line);
  else console.log(line);
};

/**
 * Structured JSON logger. Every product logs the same shape.
 *
 * @param options - The minimum level, bound fields and the sink.
 * @returns The logger.
 */
export function createLogger(options: LoggerOptions = {}): Logger {
  const minimum = RANK[options.level ?? "info"];
  const bound = options.fields ?? {};
  const sink = options.sink ?? defaultSink;

  const write = (level: LogLevel, msg: string, fields?: LogFields): void => {
    if (RANK[level] < minimum) return;
    sink({ ...bound, ...fields, level, time: new Date().toISOString(), msg });
  };

  return {
    debug: (msg, fields) => write("debug", msg, fields),
    info: (msg, fields) => write("info", msg, fields),
    warn: (msg, fields) => write("warn", msg, fields),
    error: (msg, fields) => write("error", msg, fields),
    child: (fields) => createLogger({ ...options, fields: { ...bound, ...fields } }),
  };
}
