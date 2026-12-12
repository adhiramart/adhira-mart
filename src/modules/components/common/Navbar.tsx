"use client";

import React, { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/modules/context/CartContext";
import type { ShopifyCollection } from "@/lib/products";

interface NavbarProps {
  initialCollections?: ShopifyCollection[];
}

export default function Navbar({ initialCollections = [] }: NavbarProps) {
  const router = useRouter();
  const { cart, openCart } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const currencyCode = useSyncExternalStore(
    subscribeToCurrency,
    getCurrencySnapshot,
    getServerCurrencySnapshot
  );
  const selectedCurrency =
    CURRENCY_OPTIONS.find((c) => c.code === currencyCode) || CURRENCY_OPTIONS[0];
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isAllMenuOpen, setIsAllMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [collections, setCollections] = useState<ShopifyCollection[]>(initialCollections);
  const [isLoadingCollections, setIsLoadingCollections] = useState(initialCollections.length === 0);
  const shopDropdownRef = useRef<HTMLDivElement>(null);

  // Fetch dynamic category collections from API if not pre-provided
  useEffect(() => {
    if (initialCollections.length > 0) {
      setCollections(initialCollections);
      setIsLoadingCollections(false);
      return;
    }

    let isMounted = true;
    fetch("/api/collections")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && Array.isArray(data.collections)) {
          setCollections(data.collections);
        }
      })
      .catch((err) => {
        console.error("Error fetching navbar collections:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingCollections(false);
      });

    return () => {
      isMounted = false;
    };
  }, [initialCollections]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (currencyRef.current && !currencyRef.current.contains(target)) {
        setIsCurrencyOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(target)) {
        setIsAccountOpen(false);
      }
      if (allMenuRef.current && !allMenuRef.current.contains(target)) {
        setIsAllMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsCurrencyOpen(false);
        setIsAccountOpen(false);
        setIsAllMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Lock body scroll when mobile navigation drawer is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const handleCurrencySelect = (option: (typeof CURRENCY_OPTIONS)[number]) => {
    setIsCurrencyOpen(false);
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, option.code);
      window.dispatchEvent(new Event(CURRENCY_CHANGE_EVENT));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
      setIsMobileMenuOpen(false);
    }
  };

  // Scroll to section on home page or navigate there if on another page
  const handleScrollToSection = (sectionId: string) => {
    setIsMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      if (window.location.pathname === "/") {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
      }
      router.push(`/#${sectionId}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#EDE6DC]/80">
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-3 sm:pt-3.5 sm:pb-3.5">
        {/* Top Floating Pill Navigation Bar */}
        <nav
          role="navigation"
          aria-label="Main Navigation"
          className="w-full max-w-[1160px] mx-auto bg-white rounded-full border border-[#ECE4DA] shadow-[0_6px_22px_-4px_rgba(44,32,20,0.08)] px-2.5 sm:px-5 lg:px-6 h-[54px] sm:h-[64px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-6"
        >
          {/* Left: Mobile Menu Button & AdhiraMart Logo */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="w-10 h-10 flex items-center justify-center rounded-full text-[#362B24] hover:bg-[#F3EDE5] focus:outline-none lg:hidden cursor-pointer transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                  />
                </svg>
              )}
            </button>

            <Link
              href="/"
              className="flex items-center gap-1.5 sm:gap-2 select-none group shrink-0"
              aria-label="AdhiraMart Home"
            >
              {/* Stylized Cart + 'A' Logo Mark */}
              <svg
                viewBox="0 0 36 28"
                className="w-7 h-5 sm:w-9 sm:h-7 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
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
                  stroke="#362B24"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Cart bottom support */}
                <path
                  d="M14.5 19.5h12.5"
                  stroke="#362B24"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                {/* Cart wheels */}
                <circle cx="16.5" cy="22.8" r="1.8" fill="#362B24" />
                <circle cx="25" cy="22.8" r="1.8" fill="#362B24" />
              </svg>

              {/* Wordmark */}
              <span
                className="text-[19px] sm:text-[24px] tracking-[-0.02em] leading-none"
                style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
              >
                <span className="text-[#2E251F] font-normal">Adhira</span>
                <span className="text-[#C85A32] italic font-normal">Mart</span>
              </span>
            </Link>
          </div>

          {/* Center: Pill Search Bar (Desktop & Tablet) */}
          <div className="hidden md:flex flex-1 max-w-[580px] items-center">
            <form
              onSubmit={handleSearchSubmit}
              className="w-full h-[42px] sm:h-[44px] bg-[#E7DFD5] rounded-full flex items-center pl-5 pr-1.5 gap-2 transition-all focus-within:ring-2 focus-within:ring-[#845731]/25 focus-within:bg-[#E4DBD0]"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ceramics, skincare, home decor..."
                aria-label="Search products"
                className="w-full bg-transparent text-[#2E251F] placeholder:text-[#8E8377] text-[13.5px] sm:text-sm outline-none border-none"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-[#8E8377] hover:text-[#2E251F] p-1 shrink-0 cursor-pointer"
                  aria-label="Clear search query"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="2.2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}

              <button
                type="submit"
                aria-label="Submit search"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2.2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            </form>
          </div>

          {/* Right: Currency, Sign In & Cart */}
          <div className="flex items-center gap-1.5 sm:gap-3.5 shrink-0">
            {/* Currency Selector Button */}
            <div className="relative" ref={currencyRef}>
              <button
                type="button"
                onClick={() => {
                  setIsCurrencyOpen((prev) => !prev);
                  setIsAccountOpen(false);
                  setIsAllMenuOpen(false);
                }}
                aria-label={`Select currency, current ${selectedCurrency.code}`}
                aria-haspopup="true"
                aria-expanded={isCurrencyOpen}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white font-bold text-sm sm:text-base flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                {selectedCurrency.symbol}
              </button>

              {isCurrencyOpen && (
                <div className="absolute right-0 mt-2.5 w-36 rounded-2xl bg-white border border-[#EAE2D7] shadow-xl p-1.5 z-50">
                  {CURRENCY_OPTIONS.map((option) => (
                    <button
                      key={option.code}
                      type="button"
                      onClick={() => handleCurrencySelect(option)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        selectedCurrency.code === option.code
                          ? "bg-[#F3EDE5] text-[#845731] font-semibold"
                          : "text-[#2E251F] hover:bg-[#FAF7F2]"
                      }`}
                    >
                      <span>{option.code}</span>
                      <span>{option.symbol}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sign In Dropdown / Link */}
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => {
                  setIsAccountOpen((prev) => !prev);
                  setIsCurrencyOpen(false);
                  setIsAllMenuOpen(false);
                }}
                aria-label="Account and Sign In"
                aria-haspopup="true"
                aria-expanded={isAccountOpen}
                className="flex items-center gap-1.5 py-1.5 px-1 text-[#2E251F] hover:text-[#845731] text-sm font-medium transition-colors cursor-pointer"
              >
                <svg
                  className="w-[18px] h-[18px] shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="8" r="3.5" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5.5 19.5a6.5 6.5 0 0113 0"
                  />
                </svg>
                <span className="hidden sm:inline whitespace-nowrap">Sign In</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isAccountOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isAccountOpen && (
                <div className="absolute right-0 mt-2.5 w-44 rounded-2xl bg-white border border-[#EAE2D7] shadow-xl p-1.5 z-50">
                  <Link
                    href="/account"
                    onClick={() => setIsAccountOpen(false)}
                    className="block px-3 py-2 rounded-xl text-sm font-medium text-[#2E251F] hover:bg-[#FAF7F2] hover:text-[#845731] transition-colors"
                  >
                    Sign In / Account
                  </Link>
                  <Link
                    href="/cart"
                    onClick={() => setIsAccountOpen(false)}
                    className="block px-3 py-2 rounded-xl text-sm font-medium text-[#2E251F] hover:bg-[#FAF7F2] hover:text-[#845731] transition-colors"
                  >
                    View Cart
                  </Link>
                </div>
              )}
            </div>

            {/* Cart Button */}
            <Link
              href="/cart"
              onClick={(e) => {
                e.preventDefault();
                openCart();
              }}
              aria-label={`Shopping cart${totalItems > 0 ? ` with ${totalItems} items` : ""}`}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white flex items-center justify-center relative transition-colors shadow-xs"
            >
              <svg
                className="w-[18px] h-[18px]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.9"
              >
                <circle cx="9.5" cy="19.5" r="1.3" fill="currentColor" />
                <circle cx="17.5" cy="19.5" r="1.3" fill="currentColor" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 4.5h2.5l2.3 10.2a1.4 1.4 0 001.36 1.1h8.14a1.4 1.4 0 001.36-1.08l1.6-6.92H6.3"
                />
              </svg>
            </button>

            {/* Shop Dropdown Popover */}
            {isShopDropdownOpen && (
              <div
                onMouseLeave={() => setIsShopDropdownOpen(false)}
                className="absolute top-full left-0 mt-2 w-72 rounded-2xl bg-white shadow-xl border border-border p-3 grid gap-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 max-h-96 overflow-y-auto"
              >
                {isLoadingCollections ? (
                  <div className="py-6 text-center text-xs text-muted">
                    Loading collections...
                  </div>
                ) : collections.length === 0 ? (
                  <div className="py-4 px-3 text-center text-xs text-muted">
                    No collections found.
                  </div>
                ) : (
                  collections.map((cat) => (
                    <Link
                      key={cat.id || cat.handle}
                      href={`/collections/${cat.handle}`}
                      onClick={() => setIsShopDropdownOpen(false)}
                      className="group/item flex flex-col p-2.5 rounded-xl hover:bg-secondary transition-colors"
                    >
                      <span className="text-sm font-semibold text-primary capitalize group-hover/item:text-black">
                        {cat.title}
                      </span>
                      <span className="text-xs text-muted line-clamp-1">
                        {cat.description || "Explore collection"}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        </nav>

          <button
            type="button"
            onClick={() => handleScrollToSection("recommended-products")}
            className="text-primary hover:text-muted font-normal transition-colors py-2 cursor-pointer"
          >
            Recommended Products
          </button>

          <button
            type="button"
            onClick={() => handleScrollToSection("new-arrivals")}
            className="text-primary hover:text-muted font-normal transition-colors py-2 cursor-pointer"
          >
            New Arrivals
          </button>
        </div>

        {/* Center: Search Bar (Pill Shape with Light Gray Background) */}
        <div className="hidden md:flex flex-1 items-center">
          <form
            onSubmit={handleSearchSubmit}
            className="w-full h-11 bg-[#E7DFD5] rounded-full flex items-center pl-4 pr-1.5 gap-2 focus-within:ring-2 focus-within:ring-[#845731]/25"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ceramics, skincare, home decor..."
              aria-label="Search products"
              className="w-full bg-transparent text-[#2E251F] placeholder:text-[#8E8377] text-base sm:text-sm outline-none border-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-[#8E8377] hover:text-[#2E251F] p-1 shrink-0"
                aria-label="Clear search query"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
            <button
              type="submit"
              aria-label="Submit search"
              className="w-8 h-8 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2.2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </form>
        </div>

        {/* Bottom Category Pills Row + "All" Dropdown */}
        <div className="mt-2.5 sm:mt-3 flex items-center justify-start lg:justify-center overflow-x-auto no-scrollbar lg:overflow-visible pb-0.5 lg:pb-0">
          <div className="flex items-center gap-2 w-max lg:w-auto lg:mx-0">
            {PRIMARY_CATEGORIES.map((category) => (
              <Link
                key={category.href}
                href={category.href}
                className="bg-white hover:bg-[#F5EFE8] active:scale-[0.98] text-[#2E251F] border border-[#E6DDD2] rounded-full px-3.5 sm:px-4 py-2 sm:py-1.5 text-[12px] sm:text-[12.5px] font-medium shadow-[0_1px_3px_rgba(44,32,20,0.04)] transition-all whitespace-nowrap"
              >
                {category.label}
              </Link>
            ))}

            {/* "All" button on mobile opens full drawer so it never clips inside horizontal scroll */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center gap-1 px-3 py-2 text-[12.5px] font-semibold text-[#845731] whitespace-nowrap cursor-pointer"
            >
              <span>All</span>
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* "All v" Desktop Dropdown */}
            <div className="relative hidden lg:block" ref={allMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setIsAllMenuOpen((prev) => !prev);
                  setIsCurrencyOpen(false);
                  setIsAccountOpen(false);
                }}
                aria-haspopup="true"
                aria-expanded={isAllMenuOpen}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12.5px] font-medium text-[#845731] hover:text-[#5E3C1E] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>All</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isAllMenuOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {isAllMenuOpen && (
                <div className="absolute right-0 lg:left-0 mt-2 w-56 rounded-2xl bg-white border border-[#EAE2D7] shadow-xl p-2 z-50 grid gap-0.5">
                  {ALL_CATEGORIES.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsAllMenuOpen(false)}
                      className="px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#2E251F] hover:bg-[#FAF7F2] hover:text-[#845731] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Full-Height Drawer Menu */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-[60] lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-[84%] max-w-sm bg-[#FAF7F2] h-full shadow-2xl p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] flex flex-col gap-5 overflow-y-auto border-r border-[#E6DDD2]">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE2D7]">
              <span
                className="text-xl tracking-[-0.02em]"
                style={{ fontFamily: 'Georgia, "Times New Roman", Times, serif' }}
              >
                <span className="text-[#2E251F]">Adhira</span>
                <span className="text-[#C85A32] italic">Mart</span>
              </span>

              {/* Mobile Shop Accordion */}
              <div className="py-2 border-b border-border">
                <button
                  type="button"
                  onClick={() => setIsShopDropdownOpen(!isShopDropdownOpen)}
                  className="w-full flex items-center justify-between text-lg font-medium text-primary py-2"
                >
                  <span>Shop</span>
                  <svg
                    className={`w-5 h-5 transition-transform duration-200 ${isShopDropdownOpen ? "rotate-180" : ""
                      }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {isShopDropdownOpen && (
                  <div className="pl-3 py-2 flex flex-col gap-2 border-l-2 border-secondary ml-1 max-h-60 overflow-y-auto">
                    {isLoadingCollections ? (
                      <span className="text-xs text-muted py-1">Loading...</span>
                    ) : collections.length === 0 ? (
                      <span className="text-xs text-muted py-1">No collections</span>
                    ) : (
                      collections.map((cat) => (
                        <Link
                          key={cat.id || cat.handle}
                          href={`/collections/${cat.handle}`}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="text-sm font-medium text-muted hover:text-primary py-1.5 capitalize transition-colors"
                        >
                          {cat.title}
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleScrollToSection("recommended-products")}
                className="text-left text-lg font-medium text-primary py-3 border-b border-border hover:text-muted transition-colors cursor-pointer"
              >
                Recommended Products
              </button>

              <button
                type="button"
                onClick={() => handleScrollToSection("new-arrivals")}
                className="text-left text-lg font-medium text-primary py-3 border-b border-border hover:text-muted transition-colors cursor-pointer"
              >
                New Arrivals
              </button>
            </div>

            <div className="mt-auto pt-4 border-t border-[#E6DDD2] flex flex-col gap-2.5">
              <Link
                href="/cart"
                onClick={(e) => {
                  e.preventDefault();
                  setIsMobileMenuOpen(false);
                  openCart();
                }}
                className="flex items-center justify-between py-3 px-4 rounded-full bg-white border border-[#E6DDD2] text-[#2E251F] font-medium text-sm"
              >
                <span>Shopping Cart</span>
                {totalItems > 0 && (
                  <span className="bg-[#845731] text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {totalItems}
                  </span>
                )}
              </Link>

              <Link
                href="/account"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center py-3 px-4 rounded-full bg-[#845731] text-white font-medium text-sm"
              >
                Sign In / My Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
