"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/modules/context/CartContext";
import { useBodyScrollLock } from "@/modules/hooks/useBodyScrollLock";
import { useOnPageRestore } from "@/modules/hooks/useOnPageRestore";
import { hasSignedInFlag } from "@/lib/auth-flag";
import {
  clearCustomerProfile,
  getInitials,
  getProfileName,
  useCustomerProfile,
} from "@/modules/hooks/useCustomerProfile";
import SignInRedirectSkeleton from "./SignInRedirectSkeleton";
import type { ShopifyCollection } from "@/lib/products";

interface CategoryItem {
  label: string;
  href: string;
}

interface NavbarProps {
  initialCollections?: ShopifyCollection[];
}

const PRIMARY_CATEGORIES: CategoryItem[] = [
  { label: "Home Decor", href: "/collections/home-decor" },
  { label: "Personal Care", href: "/collections/personal-care" },
  { label: "Kitchen & Dining", href: "/collections/kitchen-dining" },
  { label: "Pets", href: "/collections/pets" },
  { label: "Kids", href: "/collections/kids" },
  { label: "Best Selling", href: "/collections/best-selling" },
  { label: "New Arrivals", href: "/collections/new-arrivals" },
];

const FALLBACK_ALL_CATEGORIES: CategoryItem[] = [
  ...PRIMARY_CATEGORIES,
  { label: "Women", href: "/collections/women" },
  { label: "Men", href: "/collections/men" },
  { label: "Ceramics", href: "/collections/ceramics" },
  { label: "Skincare", href: "/collections/skincare" },
  { label: "All Collections", href: "/collections/all" },
];

export default function Navbar({ initialCollections = [] }: NavbarProps) {
  const router = useRouter();
  const { cart, openCart } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const [isAllMenuOpen, setIsAllMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [fetchedCollections, setFetchedCollections] = useState<ShopifyCollection[]>([]);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [isRedirectingToSignIn, setIsRedirectingToSignIn] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const allMenuRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountCloseTimer = useRef<number | undefined>(undefined);
  const accountPointerType = useRef<string>("mouse");
  const accountMenuOpenAtPress = useRef(false);

  const { isSignedIn, profile } = useCustomerProfile();
  const initials = getInitials(profile);
  const profileName = getProfileName(profile);

  // Fetch dynamic category collections from API only if not pre-provided by layout
  useEffect(() => {
    if (initialCollections.length > 0) return;

    let isMounted = true;
    fetch("/api/collections")
      .then((res) => (res.ok ? res.json() : { collections: [] }))
      .then((data) => {
        if (isMounted && Array.isArray(data.collections)) {
          setFetchedCollections(data.collections);
        }
      })
      .catch((err) => {
        console.error("Error fetching navbar collections:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [initialCollections.length]);

  const collections =
    initialCollections.length > 0 ? initialCollections : fetchedCollections;

  const allCategories = useMemo<CategoryItem[]>(() => {
    if (collections.length === 0) return FALLBACK_ALL_CATEGORIES;

    // Dedupe by URL *and* by visible name: Shopify can have collections whose handle
    // differs from our hard-coded links but whose title is the same (e.g. "Best Selling").
    const normalize = (label: string) => label.toLowerCase().replace(/[^a-z0-9]/g, "");
    const merged = new Map<string, CategoryItem>();
    const seenLabels = new Set<string>();
    for (const item of PRIMARY_CATEGORIES) {
      merged.set(item.href, item);
      seenLabels.add(normalize(item.label));
    }
    for (const col of collections) {
      const href = `/collections/${col.handle}`;
      const key = normalize(col.title);
      if (!merged.has(href) && !seenLabels.has(key)) {
        merged.set(href, { label: col.title, href });
        seenLabels.add(key);
      }
    }
    if (!merged.has("/collections/all")) {
      merged.set("/collections/all", {
        label: "All Collections",
        href: "/collections/all",
      });
    }
    return Array.from(merged.values());
  }, [collections]);

  // Close popovers on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(event: PointerEvent) {
      const target = event.target as Node;
      if (allMenuRef.current && !allMenuRef.current.contains(target)) {
        setIsAllMenuOpen(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(target)) {
        setIsAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsAllMenuOpen(false);
        setIsAccountMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Lock body scroll when mobile navigation drawer is open
  useBodyScrollLock(isMobileMenuOpen);

  // On phones/tablets the header (logo + search + categories) is tall, so slide it
  // away while scrolling down and bring it back as soon as the user scrolls up.
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 1023.98px)");
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const delta = y - lastY;

      if (!mobileQuery.matches || y < 120) {
        setIsHeaderHidden(false);
      } else if (delta > 6) {
        setIsHeaderHidden(true);
        // Close the open dropdowns as the header slides out of view
        setIsAllMenuOpen(false);
        setIsAccountMenuOpen(false);
      } else if (delta < -6) {
        setIsHeaderHidden(false);
      }

      if (Math.abs(delta) > 6) lastY = y;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    const onQueryChange = () => {
      if (!mobileQuery.matches) setIsHeaderHidden(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    mobileQuery.addEventListener("change", onQueryChange);
    return () => {
      window.removeEventListener("scroll", onScroll);
      mobileQuery.removeEventListener("change", onQueryChange);
    };
  }, []);


  // Signed-out visitors go straight to Shopify sign-in behind a skeleton that matches
  // Shopify's page; signed-in customers navigate to /account (dashboard skeleton).
  const handleAccountClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setIsMobileMenuOpen(false);
    if (hasSignedInFlag()) return;
    clearCustomerProfile(); // never show a previous customer's name after the next sign-in
    // Let modified clicks (new tab / window) behave normally
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setIsRedirectingToSignIn(true);
    // Full-page navigation on purpose: this API route redirects off-site to Shopify,
    // which client-side router navigation can't follow.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/api/auth/login?return_to=%2Faccount");
  };

  // If the user comes back with the browser Back button, the page may be restored
  // from the back/forward cache with the skeleton still showing: hide it again.
  useOnPageRestore(() => {
    setIsRedirectingToSignIn(false);
    setIsLoggingOut(false);
    setIsAccountMenuOpen(false);
  });

  // ---- Signed-in account menu: opens on hover (mouse), tap (touch) or keyboard focus ----
  const openAccountMenu = () => {
    window.clearTimeout(accountCloseTimer.current);
    setIsAccountMenuOpen(true);
  };

  const closeAccountMenuSoon = () => {
    window.clearTimeout(accountCloseTimer.current);
    accountCloseTimer.current = window.setTimeout(() => setIsAccountMenuOpen(false), 150);
  };

  useEffect(() => () => window.clearTimeout(accountCloseTimer.current), []);

  const handleAvatarClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Touch screens have no hover: the first tap opens the menu, a second tap opens the account page
    if (accountPointerType.current !== "mouse" && !accountMenuOpenAtPress.current) {
      e.preventDefault();
      openAccountMenu();
      return;
    }
    setIsAccountMenuOpen(false);
  };

  const handleLogout = () => {
    // The API route signs out of Shopify too and then returns to the home page
    clearCustomerProfile();
    setIsLoggingOut(true);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
      setIsMobileMenuOpen(false);
    }
  };

  const totalItems = cart?.totalQuantity ?? 0;

  const headerHidden = isHeaderHidden && !isMobileMenuOpen;

  return (
    <>
    <header
      className={`sticky top-0 z-50 w-full bg-[#FAF7F2] lg:bg-[#FAF7F2]/95 lg:backdrop-blur-md border-b border-[#EDE6DC]/80 transition-transform duration-300 ease-out motion-reduce:transition-none ${
        headerHidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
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
              className="flex items-center select-none group shrink-0"
              aria-label="Adhira Mart Home"
            >
              <Image
                src="/adhira-mart-logo.webp"
                alt="Adhira Mart"
                width={256}
                height={256}
                priority
                className="h-10 sm:h-11 w-auto object-contain rounded-lg transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </Link>
          </div>

          {/* Center: Pill Search Bar (Desktop & Tablet) */}
          <div className="hidden md:flex flex-1 max-w-[580px] items-center">
            <form
              onSubmit={handleSearchSubmit}
              className="w-full h-[42px] sm:h-[44px] bg-[#E7DFD5] rounded-full flex items-center pl-5 pr-1.5 gap-2 transition-all focus-within:ring-2 focus-within:ring-[#845731]/25 focus-within:bg-[#E4DBD0]"
            >
              <input
                type="search"
                enterKeyHint="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ceramics, skincare, home decor..."
                aria-label="Search products"
                className="w-full bg-transparent text-[#2E251F] placeholder:text-[#8E8377] text-[13.5px] sm:text-sm outline-none border-none no-native-search-clear"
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

          {/* Right: Sign In & Cart */}
          <div className="flex items-center gap-1.5 sm:gap-3.5 shrink-0">
            {/* Account: initials + menu when signed in, "Sign In" otherwise */}
            {isSignedIn ? (
              <div
                ref={accountMenuRef}
                className="relative"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") openAccountMenu();
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") closeAccountMenuSoon();
                }}
                onFocus={(e) => {
                  // Keyboard users (Tab) get the menu; a tap or click focuses the link too, but that
                  // case is handled by hover / handleAvatarClick
                  if (e.target.matches(":focus-visible")) openAccountMenu();
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsAccountMenuOpen(false);
                }}
              >
                <Link
                  href="/account"
                  prefetch={false}
                  onPointerDown={(e) => {
                    accountPointerType.current = e.pointerType;
                    accountMenuOpenAtPress.current = isAccountMenuOpen;
                  }}
                  onClick={handleAvatarClick}
                  aria-haspopup="menu"
                  aria-expanded={isAccountMenuOpen}
                  aria-label={profileName ? `Your account: ${profileName}` : "Your account"}
                  className={`h-10 pl-1 pr-1.5 sm:pr-2 flex items-center gap-1 rounded-full text-[#2E251F] transition-colors ${
                    isAccountMenuOpen ? "bg-[#F3EDE5]" : "hover:bg-[#F3EDE5]"
                  }`}
                >
                  <AccountAvatar initials={initials} />
                  <svg
                    className={`w-3.5 h-3.5 text-[#6B5B4E] transition-transform duration-200 ${
                      isAccountMenuOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </Link>

                {isAccountMenuOpen && (
                  // pt-2 keeps a hover "bridge" between the avatar and the card
                  <div className="absolute right-0 top-full z-50 pt-2 w-60 sm:w-64">
                    <div
                      role="menu"
                      aria-label="Account"
                      className="bg-white border border-[#E6DDD2] rounded-2xl shadow-[0_12px_32px_rgba(44,32,20,0.14)] p-1.5 animate-fade-in"
                    >
                      {(profileName || profile?.email) && (
                        <div className="flex items-center gap-3 px-3 py-2.5 mb-1 border-b border-[#F0E8DE]">
                          <AccountAvatar initials={initials} size="lg" />
                          <div className="min-w-0">
                            {profileName && (
                              <p className="text-sm font-semibold text-[#2E251F] truncate">{profileName}</p>
                            )}
                            {profile?.email && profile.email !== profileName && (
                              <p className="text-xs text-[#8A7B6E] truncate">{profile.email}</p>
                            )}
                          </div>
                        </div>
                      )}

                      <Link
                        href="/account"
                        prefetch={false}
                        role="menuitem"
                        onClick={() => setIsAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#2E251F] hover:bg-[#F7F2EC] transition-colors"
                      >
                        <svg className="w-4 h-4 text-[#845731]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.8" aria-hidden="true">
                          <circle cx="12" cy="8" r="3.5" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 19.5a6.5 6.5 0 0113 0" />
                        </svg>
                        My Account
                      </Link>

                      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- API route that redirects to Shopify's sign-out page: needs a full page load, not client routing */}
                      <a
                        href="/api/auth/logout"
                        role="menuitem"
                        onClick={handleLogout}
                        aria-disabled={isLoggingOut || undefined}
                        className="group/logout flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#B4472A] hover:bg-[#FBEFEA] transition-colors"
                      >
                        <LogoutIcon className="w-4 h-4" />
                        <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
                        <svg
                          className="w-3.5 h-3.5 ml-auto opacity-0 -translate-x-1 group-hover/logout:opacity-100 group-hover/logout:translate-x-0 group-focus-visible/logout:opacity-100 group-focus-visible/logout:translate-x-0 transition-all"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="2.5"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/account"
                prefetch={false}
                onClick={handleAccountClick}
                aria-label="Sign in or view your account"
                className="h-10 min-w-10 px-2 flex items-center justify-center gap-1.5 rounded-full text-[#2E251F] hover:text-[#845731] hover:bg-[#F3EDE5] text-sm font-medium transition-colors"
              >
                <svg
                  className="w-5 h-5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="3.5" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5.5 19.5a6.5 6.5 0 0113 0"
                  />
                </svg>
                <span className="hidden sm:inline whitespace-nowrap">Sign In</span>
              </Link>
            )}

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
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#C85A32] text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center ring-2 ring-white">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </nav>

        {/* Mobile Search Bar (shown below pill on < md) */}
        <div className="mt-2.5 md:hidden max-w-[1160px] mx-auto">
          <form
            onSubmit={handleSearchSubmit}
            className="w-full h-11 bg-[#E7DFD5] rounded-full flex items-center pl-4 pr-1.5 gap-2 focus-within:ring-2 focus-within:ring-[#845731]/25"
          >
            <input
              type="search"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ceramics, skincare, home decor..."
              aria-label="Search products"
              className="w-full bg-transparent text-[#2E251F] placeholder:text-[#8E8377] text-base sm:text-sm outline-none border-none no-native-search-clear"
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
        <div className="mt-2.5 sm:mt-3 flex items-center justify-start lg:justify-center overflow-x-auto overscroll-x-contain no-scrollbar lg:overflow-visible pb-0.5 lg:pb-0 -mx-3 px-3 sm:mx-0 sm:px-0">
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
                onClick={() => setIsAllMenuOpen((prev) => !prev)}
                aria-haspopup="true"
                aria-expanded={isAllMenuOpen}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12.5px] font-medium text-[#845731] hover:text-[#5E3C1E] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>All</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${isAllMenuOpen ? "rotate-180" : ""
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
                <div className="absolute right-0 lg:left-0 mt-2 w-56 rounded-2xl bg-white border border-[#EAE2D7] shadow-xl p-2 z-50 grid gap-0.5 max-h-96 overflow-y-auto">
                  {allCategories.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsAllMenuOpen(false)}
                      className="px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#2E251F] hover:bg-[#FAF7F2] hover:text-[#845731] transition-colors capitalize"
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
    </header>

      {/* Mobile Full-Height Drawer Menu.
          Rendered outside <header>: the header's transform/backdrop-filter would otherwise
          become the containing block and clip this fixed overlay to the header's box. */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-[60] lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-black/45 animate-fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-[84%] max-w-sm bg-[#FAF7F2] h-full shadow-2xl p-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] flex flex-col gap-5 overflow-y-auto overscroll-contain border-r border-[#E6DDD2] animate-slide-in-left">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE2D7]">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Adhira Mart Home"
                className="flex items-center shrink-0"
              >
                <Image
                  src="/adhira-mart-logo.webp"
                  alt="Adhira Mart"
                  width={256}
                  height={256}
                  className="h-10 w-auto object-contain rounded-lg"
                />
              </Link>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 rounded-full bg-white border border-[#EAE2D7] text-[#2E251F] flex items-center justify-center cursor-pointer"
              >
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
              </button>
            </div>

            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8377]">
                Shop By Category
              </span>
              <div className="mt-2 flex flex-col divide-y divide-[#EAE2D7]">
                {allCategories.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-3.5 text-[15px] font-medium text-[#2E251F] hover:text-[#845731] flex items-center justify-between transition-colors capitalize"
                  >
                    <span>{item.label}</span>
                    <span className="text-[#94887C] text-xs">&rsaquo;</span>
                  </Link>
                ))}
              </div>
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

              {isSignedIn ? (
                <>
                  <Link
                    href="/account"
                    prefetch={false}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 py-2.5 px-3 rounded-2xl bg-white border border-[#E6DDD2] text-[#2E251F]"
                  >
                    <AccountAvatar initials={initials} size="lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold truncate">{profileName || "My Account"}</span>
                      <span className="block text-xs text-[#8A7B6E] truncate">
                        {profile?.email && profile.email !== profileName ? profile.email : "View orders & profile"}
                      </span>
                    </span>
                    <svg className="w-4 h-4 text-[#8A7B6E] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- API route that redirects to Shopify's sign-out page: needs a full page load, not client routing */}
                  <a
                    href="/api/auth/logout"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-white border border-[#E6CFC5] text-[#B4472A] font-medium text-sm"
                  >
                    <LogoutIcon className="w-4 h-4" />
                    {isLoggingOut ? "Logging out..." : "Log out"}
                  </a>
                </>
              ) : (
                <Link
                  href="/account"
                  prefetch={false}
                  onClick={handleAccountClick}
                  className="flex items-center justify-center py-3 px-4 rounded-full bg-[#845731] text-white font-medium text-sm"
                >
                  Sign In / My Account
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {isRedirectingToSignIn && <SignInRedirectSkeleton />}
    </>
  );
}

/** Round brown badge with the customer's initials (person icon until the name loads). */
function AccountAvatar({ initials, size = "md" }: { initials: string; size?: "md" | "lg" }) {
  const box = size === "lg" ? "w-10 h-10 text-sm" : "w-8 h-8 text-xs";
  return (
    <span
      className={`${box} shrink-0 rounded-full bg-[#845731] text-white font-bold tracking-wide flex items-center justify-center select-none`}
      aria-hidden="true"
    >
      {initials || (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
          <circle cx="12" cy="8" r="3.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 19.5a6.5 6.5 0 0113 0" />
        </svg>
      )}
    </span>
  );
}

function LogoutIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.9" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 4.5h2.5A1.5 1.5 0 0119 6v12a1.5 1.5 0 01-1.5 1.5H15" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 16l-4-4 4-4M6 12h9" />
    </svg>
  );
}
