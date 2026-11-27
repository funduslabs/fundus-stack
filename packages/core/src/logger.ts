export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogFields = Record<string, unknown>;

export interface Logger {
  debug(message: string, fields?: LogFields): void;
  info(message: string, fields?: LogFields): void;
  warn(message: string, fields?: LogFields): void;
  error(message: string, fields?: LogFields): void;
  /** Returns a logger that adds `fields` to every entry. */
  child(fields: LogFields): Logger;
}

export interface LogEntry extends LogFields {
  level: LogLevel;
  time: string;
  msg: string;
}

export interface LoggerOptions {
  level?: LogLevel;
  fields?: LogFields;
  /** Where entries go. Defaults to one JSON line per entry on stdout/stderr. */
  sink?: (entry: LogEntry) => void;
}

const RANK: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

const defaultSink = (entry: LogEntry): void => {
  const line = JSON.stringify(entry);
  if (entry.level === "error" || entry.level === "warn") console.error(line);
  else console.log(line);
};

/** Structured JSON logger. Every product logs the same shape. */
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
