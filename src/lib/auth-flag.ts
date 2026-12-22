/**
 * A non-secret "is the customer signed in?" hint the browser can read.
 * The real access token stays in an httpOnly cookie; this flag only lets the UI
 * pick the right loading screen (sign-in vs. account dashboard) before the server answers.
 */
export const SIGNED_IN_FLAG_COOKIE = "adhira_signed_in";

export function hasSignedInFlag(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((part) => part.trim().startsWith(`${SIGNED_IN_FLAG_COOKIE}=1`));
}
