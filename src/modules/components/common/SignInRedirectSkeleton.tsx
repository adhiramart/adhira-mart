/**
 * Full-screen placeholder shown while the browser is being sent to Shopify's sign-in page.
 * Its layout mirrors Shopify's sign-in screen (store name, "Sign in" heading, Shop button,
 * "or" divider, email field, privacy link) so the hand-off looks seamless instead of
 * flashing an unrelated layout.
 */
export default function SignInRedirectSkeleton() {
  return (
    <div
      className="fixed inset-0 z-[70] bg-white flex flex-col items-center px-6 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] animate-fade-in"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Taking you to secure sign-in…</span>

      {/* Store name */}
      <div className="h-5 w-28 rounded-md bg-neutral-200 animate-pulse" />

      {/* Sign-in form block, vertically centred like Shopify's page */}
      <div className="w-full max-w-[400px] flex-1 flex flex-col justify-center gap-3">
        <div className="h-6 w-24 rounded-md bg-neutral-200 animate-pulse" />
        <div className="h-3.5 w-44 rounded bg-neutral-100 animate-pulse" />

        {/* "Continue with Shop" button */}
        <div className="mt-2 h-12 w-full rounded-lg bg-[#5A31F4]/25 animate-pulse" />

        {/* "or" divider */}
        <div className="flex items-center gap-3 py-1">
          <div className="h-px flex-1 bg-neutral-200" />
          <div className="h-3 w-4 rounded bg-neutral-100" />
          <div className="h-px flex-1 bg-neutral-200" />
        </div>

        {/* Email field */}
        <div className="h-12 w-full rounded-lg border border-neutral-200 bg-white px-3 flex items-center justify-between">
          <div className="h-3.5 w-14 rounded bg-neutral-100 animate-pulse" />
          <div className="h-3.5 w-3.5 rounded bg-neutral-200" />
        </div>

        {/* Newsletter checkbox */}
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded bg-neutral-200 animate-pulse" />
          <div className="h-3.5 w-48 rounded bg-neutral-100 animate-pulse" />
        </div>
      </div>

      {/* Privacy policy link */}
      <div className="h-3.5 w-24 rounded bg-neutral-100 animate-pulse" />
    </div>
  );
}
