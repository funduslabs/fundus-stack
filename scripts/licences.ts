// The licences of 05 Dependencies § 5.8, for the scans of the dependencies and of what is compiled into one.

/** § 5.8: the licences a shipped dependency may have. */
const allowedLicences = new Set([
  "MIT",
  "MIT-0",
  "ISC",
  "0BSD",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "Apache-2.0",
  "BlueOak-1.0.0",
  "CC0-1.0",
  "Unlicense",
  "MPL-2.0",
  "OFL-1.1",
]);

/** Whether an SPDX licence expression allows use under a listed licence. */
export function allowed(expression: string): boolean {
  const tokens = expression.match(/\(|\)|[^\s()]+/g) ?? [];
  let position = 0;
  // or := and ("OR" and)*; and := term ("AND" term)*; term := "(" or ")" | id ["WITH" id]
  const or = (): boolean => {
    let result = and();
    while (tokens[position] === "OR") {
      position++;
      result = and() || result;
    }
    return result;
  };
  const and = (): boolean => {
    let result = term();
    while (tokens[position] === "AND") {
      position++;
      result = term() && result;
    }
    return result;
  };
  const term = (): boolean => {
    const token = tokens[position++];
    if (token === "(") {
      const result = or();
      return tokens[position++] === ")" && result;
    }
    // An exception changes the licence, so it is no longer the listed one.
    if (tokens[position] === "WITH") {
      position += 2;
      return false;
    }
    return token !== undefined && allowedLicences.has(token);
  };
  return or() && position === tokens.length;
}
