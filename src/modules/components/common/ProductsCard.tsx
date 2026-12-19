"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShopifyProduct } from "@/lib/products";
import { useCart } from "@/modules/context/CartContext";

interface ProductsCardProps {
  product: ShopifyProduct;
  badgeLabel?: string;
  categoryLabel?: string;
  rating?: string;
  reviewCount?: string;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
};

export default function ProductsCard({
  product,
  badgeLabel,
  categoryLabel,
  rating,
  reviewCount,
}: ProductsCardProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const primaryImage = product.featuredImage;
  const minPrice = product.priceRange.minVariantPrice;
  const currency =
    CURRENCY_SYMBOLS[minPrice.currencyCode] || `${minPrice.currencyCode} `;
  const currentPrice = parseFloat(minPrice.amount);

  const firstVariant = product.variants?.nodes?.[0];
  const compareAtAmount =
    firstVariant?.compareAtPrice?.amount ||
    product.compareAtPriceRange?.minVariantPrice?.amount;
  const compareAtPrice = compareAtAmount ? parseFloat(compareAtAmount) : 0;

  const discountPercent =
    compareAtPrice > currentPrice
      ? Math.round(((compareAtPrice - currentPrice) / compareAtPrice) * 100)
      : null;

  const topLeftBadge = badgeLabel || product.tags?.[0] || "best‑selling";
  const displayCategory = categoryLabel || product.productType || "Curated";
  const productHref = `/product/${product.handle}`;

  const handleAddToCart = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!firstVariant?.id || !firstVariant.availableForSale) {
      router.push(productHref);
      return;
    }

    setIsAdding(true);
    const success = await addToCart(firstVariant.id, 1);
    setIsAdding(false);

    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  return (
    <article className="group bg-white rounded-2xl border border-[#EAE1D6] shadow-[0_2px_12px_rgba(44,32,20,0.04)] hover:shadow-[0_12px_28px_rgba(44,32,20,0.09)] overflow-hidden flex flex-col transition-all duration-300">
      {/* Product Image Area */}
      <Link
        href={productHref}
        className="relative w-full aspect-square sm:aspect-[4/3.6] bg-[#FAF6F0] overflow-hidden block"
      >
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.altText || product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#94887C] text-xs sm:text-sm font-medium">
            No Image Available
          </div>
        )}

        {/* Top-left Status / Collection Pill */}
        {topLeftBadge && (
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 bg-[#7C5230]/88 backdrop-blur-xs text-white text-[10px] sm:text-[11px] font-medium px-2 sm:px-3 py-0.5 sm:py-1 rounded-full max-w-[68%] truncate">
            {topLeftBadge}
          </span>
        )}

        {/* Top-right Discount Pill */}
        {discountPercent !== null && discountPercent > 0 && (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 bg-[#C8643B] text-white text-[10px] sm:text-[11px] font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full">
            -{discountPercent}%
          </span>
        )}
      </Link>

      {/* Card Content */}
      <div className="p-3 sm:p-4 lg:p-5 flex-1 flex flex-col">
        <span className="text-[10.5px] sm:text-[11.5px] font-medium text-[#8E7B6B] mb-0.5 sm:mb-1 truncate">
          {displayCategory}
        </span>

        <Link href={productHref} className="block">
          <h3 className="font-editorial font-bold text-[13.5px] sm:text-base lg:text-[17px] text-[#2E251F] group-hover:text-[#845731] transition-colors line-clamp-1 mb-1 sm:mb-1.5">
            {product.title}
          </h3>
        </Link>

        {/* Star Rating Row */}
        <div className="flex items-center gap-1 sm:gap-1.5 mb-2 sm:mb-2.5">
          <div
            className="flex items-center gap-0.5 text-[#E0A12E] text-[11px] sm:text-xs leading-none"
            aria-label={rating ? `Rated ${rating} out of 5` : "5 star curated pick"}
          >
            <span>★</span>
            <span>★</span>
            <span>★</span>
            <span>★</span>
            <span>★</span>
          </div>
          {(reviewCount || rating) && (
            <span className="text-[10.5px] sm:text-[11.5px] text-[#8E8377]">
              {reviewCount ? `(${reviewCount})` : `(${rating})`}
            </span>
          )}
        </div>

        {/* Price & Compare-At Price */}
        <div className="flex items-baseline gap-1.5 sm:gap-2 mb-3 sm:mb-4">
          <span className="text-[15px] sm:text-[17px] font-bold text-[#2E251F]">
            {currency}
            {Number.isInteger(currentPrice)
              ? currentPrice.toLocaleString()
              : currentPrice.toFixed(2)}
          </span>
          {compareAtPrice > currentPrice && (
            <span className="text-[11px] sm:text-xs text-[#9B9186] line-through">
              {currency}
              {Number.isInteger(compareAtPrice)
                ? compareAtPrice.toLocaleString()
                : compareAtPrice.toFixed(2)}
            </span>
          )}
        </div>

        {/* Add to Cart Button */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isAdding || (firstVariant ? !firstVariant.availableForSale : false)}
          className="mt-auto w-full min-h-[38px] sm:min-h-[42px] rounded-xl bg-[#845731] hover:bg-[#6E4726] active:scale-[0.98] disabled:opacity-55 text-white font-medium text-[12px] sm:text-[13px] py-2 sm:py-2.5 px-3 sm:px-4 flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer shadow-2xs"
        >
          <svg
            className="w-3.5 h-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="9" cy="20" r="1.4" fill="currentColor" />
            <circle cx="18" cy="20" r="1.4" fill="currentColor" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.5 4h2.5l2.3 10.2a1.4 1.4 0 001.36 1.1h8.24a1.4 1.4 0 001.36-1.08l1.6-6.92H6"
            />
          </svg>
          <span>
            {isAdding
              ? "Adding..."
              : added
                ? "Added to Cart"
                : firstVariant && !firstVariant.availableForSale
                  ? "Out of Stock"
                  : "Add to Cart"}
          </span>
        </button>
      </div>
    </article>
  );
}
