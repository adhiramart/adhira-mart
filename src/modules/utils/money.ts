// Fixed locale so server-rendered and client-rendered prices always match (no hydration mismatch).
const formatters = new Map<string, Intl.NumberFormat>();

function getFormatter(currencyCode: string, fractionDigits: number) {
  const key = `${currencyCode}-${fractionDigits}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    try {
      formatter = new Intl.NumberFormat(currencyCode === "INR" ? "en-IN" : "en-US", {
        style: "currency",
        currency: currencyCode,
        currencyDisplay: "narrowSymbol",
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      });
    } catch {
      // Unknown currency code: fall back to a plain number with the code in front.
      formatter = new Intl.NumberFormat("en-US", {
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      });
    }
    formatters.set(key, formatter);
  }
  return formatter;
}

/** Formats a Shopify money amount, e.g. ("1299", "INR") → "₹1,299", ("12.5", "USD") → "$12.50". */
export function formatMoney(amount: string | number, currencyCode = "USD"): string {
  const value = typeof amount === "number" ? amount : parseFloat(amount);
  if (!Number.isFinite(value)) return "";
  const fractionDigits = Number.isInteger(value) ? 0 : 2;
  const formatter = getFormatter(currencyCode, fractionDigits);
  const formatted = formatter.format(value);
  return formatter.resolvedOptions().style === "currency"
    ? formatted
    : `${currencyCode} ${formatted}`;
}

/** Order value at which shipping becomes free, per store currency. */
export function getFreeShippingThreshold(currencyCode = "USD"): number {
  return currencyCode === "INR" ? 999 : 100;
}
