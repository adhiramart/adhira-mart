/**
 * Only allow same-site relative paths as post-login destinations.
 * Blocks open redirects such as "https://evil.com", "//evil.com" or "/\\evil.com".
 */
export function getSafeReturnTo(value: string | null | undefined, fallback = "/account"): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
