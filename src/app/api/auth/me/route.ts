import { NextResponse } from "next/server";
import {
  CUSTOMER_PROFILE_QUERY,
  fetchCustomerAccountApi,
  getCustomerSession,
} from "@/lib/shopify-customer";
import { SIGNED_IN_FLAG_COOKIE } from "@/lib/auth-flag";

interface CustomerProfileData {
  customer: {
    firstName?: string | null;
    lastName?: string | null;
    displayName?: string | null;
    emailAddress?: { emailAddress?: string | null } | null;
  } | null;
}

// Personal data: never cache in the browser or any shared cache
const NO_STORE = { "Cache-Control": "private, no-store" };

function signedOutResponse() {
  const response = NextResponse.json({ signedIn: false }, { headers: NO_STORE });
  // The session is gone or no longer valid, so drop the browser-readable hint as well
  response.cookies.set(SIGNED_IN_FLAG_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}

/** The signed-in customer's name and email, for the header account menu. */
export async function GET() {
  const session = await getCustomerSession();
  if (!session?.accessToken) return signedOutResponse();

  try {
    const data = await fetchCustomerAccountApi<CustomerProfileData>({
      query: CUSTOMER_PROFILE_QUERY,
      accessToken: session.accessToken,
    });

    const customer = data?.customer;
    if (!customer) return signedOutResponse();

    return NextResponse.json(
      {
        signedIn: true,
        customer: {
          firstName: customer.firstName ?? null,
          lastName: customer.lastName ?? null,
          displayName: customer.displayName ?? null,
          email: customer.emailAddress?.emailAddress ?? null,
        },
      },
      { headers: NO_STORE }
    );
  } catch (error) {
    // An expired / revoked token means the customer is no longer signed in
    if (error instanceof Error && /\b401\b/.test(error.message)) return signedOutResponse();

    console.error("Customer profile fetch failed:", error);
    return NextResponse.json({ error: "Could not load your account" }, { status: 502, headers: NO_STORE });
  }
}
