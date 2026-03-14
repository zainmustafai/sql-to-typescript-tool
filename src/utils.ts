/**
 * Capitalise the first character of a string.
 * Used to turn snake_case table names into PascalCase interface names.
 */
export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Convert a snake_case identifier to PascalCase.
 *   "user_accounts" → "UserAccounts"
 */
export function toPascalCase(s: string): string {
  return s
    .split(/[_\s-]+/)
    .map(capitalize)
    .join("");
}
