import React from "react";
import Link from "next/link";

const SHOP_LINKS = [
  { label: "Home Decor", href: "/collections/home-decor" },
  { label: "Personal Care", href: "/collections/personal-care" },
  { label: "Kitchen & Dining", href: "/collections/kitchen-dining" },
  { label: "Pets", href: "/collections/pets" },
  { label: "Kids", href: "/collections/kids" },
  { label: "New Arrivals", href: "/collections/new-arrivals" },
  { label: "Trending", href: "/collections/trending" },
];

const COMPANY_LINKS = [
  { label: "Our Story", href: "/our-story" },
  { label: "Contact", href: "/contact" },
  { label: "Sell on AdhiraMart", href: "/sell" },
  { label: "Sustainability", href: "/sustainability" },
];

const FINE_PRINT_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Returns & Refunds", href: "/returns" },
  { label: "Shipping Info", href: "/shipping" },
];

export default function Footer() {
  return (
    <footer className="w-full bg-[#7C5230] text-[#EADCD0]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-10 lg:px-12 pt-12 sm:pt-16 pb-9 sm:pb-12">
        <div className="grid grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1.15fr] gap-8 sm:gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-1 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 select-none group"
              aria-label="AdhiraMart Home"
            >
              {/* Stylized Cart + 'A' Logo Mark */}
              <svg
                viewBox="0 0 36 28"
                className="w-9 h-7 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
                fill="none"
                aria-hidden="true"
              >
                {/* Motion speed streaks */}
                <path
                  d="M2 9.5h6.5M3.5 13h5M5.5 16.5h4"
                  stroke="#D95B38"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                {/* Stylized 'A' inside basket */}
                <path
                  d="M17.2 15.2l3.1-7.4 2.8 7.4M18.2 13h3.9"
                  stroke="#D95B38"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Shopping cart frame */}
                <path
                  d="M9.5 5.5h3.2l2.6 11.4h11.3l2.4-8.2H14"
                  stroke="#2C221A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Cart bottom support */}
                <path
                  d="M14.5 19.5h12.5"
                  stroke="#2C221A"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                {/* Cart wheels */}
                <circle cx="16.5" cy="22.8" r="1.8" fill="#2C221A" />
                <circle cx="25" cy="22.8" r="1.8" fill="#2C221A" />
              </svg>

              {/* Wordmark */}
              <span
                className="text-[22px] sm:text-[24px] tracking-[-0.02em] leading-none"
                style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
              >
                <span className="text-[#2C221A] font-normal">Adhira</span>
                <span className="text-[#B84F2F] italic font-normal">Mart</span>
              </span>
            </Link>

            <p className="text-[13px] leading-relaxed text-[#E3D5C6] max-w-[235px]">
              Crafted objects for conscious living &mdash; curated slowly,
              shipped carefully.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="AdhiraMart on Instagram"
                className="w-8 h-8 rounded-full border border-[#9E7554] bg-[#865B37]/60 hover:bg-[#8E623D] text-[#EFE3D7] flex items-center justify-center transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.75"
                >
                  <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                  <circle cx="12" cy="12" r="3.8" />
                  <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
                </svg>
              </a>

              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="AdhiraMart on YouTube"
                className="w-8 h-8 rounded-full border border-[#9E7554] bg-[#865B37]/60 hover:bg-[#8E623D] text-[#EFE3D7] flex items-center justify-center transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.75"
                >
                  <rect x="3" y="5.5" width="18" height="13" rx="4" />
                  <path
                    d="M10.5 9.5l4.5 2.5-4.5 2.5V9.5z"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>
            </div>
          </div>

          {/* Shop Column */}
          <div>
            <h3
              className="text-[15px] font-semibold text-white mb-4"
              style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
            >
              Shop
            </h3>
            <ul className="space-y-2.5">
              {SHOP_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-[13px] text-[#E6D8C9] hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h3
              className="text-[15px] font-semibold text-white mb-4"
              style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
            >
              Company
            </h3>
            <ul className="space-y-2.5">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-[13px] text-[#E6D8C9] hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* The Fine Print Column */}
          <div className="col-span-2 sm:col-span-1">
            <h3
              className="text-[15px] font-semibold text-white mb-4"
              style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
            >
              The Fine Print
            </h3>
            <ul className="space-y-2.5">
              {FINE_PRINT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-[13px] text-[#E6D8C9] hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mt-5 flex items-center gap-1.5 text-xs text-[#DFCFC0]">
              <svg
                className="w-3.5 h-3.5 shrink-0 text-[#D8C4B0]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.5 6.5c-4.5 0-8.5 2.3-10.4 6.1-.8 1.6-1.1 3.4-.9 5.2 1.8.2 3.6-.1 5.2-.9 3.8-1.9 6.1-5.9 6.1-10.4z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.2 17.8L12.5 11.5"
                />
              </svg>
              <span>Free shipping over $100. 7-day easy returns.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-[#916746]/70">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#D8C6B4]">
          <p>&copy; 2026 AdhiraMart. All rights reserved.</p>
          <p className="italic">Breathe in, shop slow.</p>
        </div>
      </div>
    </footer>
  );
}
