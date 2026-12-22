import type { ShopifyProductDetail, ShopifyVideoSource } from "@/lib/products";

export interface GalleryImageItem {
  kind: "image";
  id: string;
  url: string;
  alt: string | null;
  width?: number;
  height?: number;
}

export interface GalleryVideoItem {
  kind: "video";
  id: string;
  alt: string | null;
  /** Cover image shown before the video plays */
  poster: string | null;
  /** Playable sources, best first */
  sources: Array<Pick<ShopifyVideoSource, "url" | "mimeType">>;
  width?: number;
  height?: number;
}

export interface GalleryExternalVideoItem {
  kind: "external";
  id: string;
  alt: string | null;
  poster: string | null;
  embedUrl: string;
  host: string;
}

export type GalleryItem = GalleryImageItem | GalleryVideoItem | GalleryExternalVideoItem;

/** Image to use for thumbnails / previews of any gallery item. */
export function getItemThumbnail(item: GalleryItem): string | null {
  return item.kind === "image" ? item.url : item.poster;
}

/**
 * Order video sources so every browser plays the best version it supports:
 * MP4 (all browsers), largest first, then HLS (.m3u8, Safari only) as a last resort.
 */
function orderVideoSources(sources: ShopifyVideoSource[]) {
  const mp4 = sources
    .filter((s) => s.format === "mp4" || s.mimeType === "video/mp4")
    .sort((a, b) => (b.height || 0) - (a.height || 0));
  const others = sources.filter((s) => !mp4.includes(s));
  return [...mp4, ...others].map(({ url, mimeType }) => ({ url, mimeType }));
}

/**
 * Compares Shopify media by upload time. Shopify media IDs (gid://shopify/MediaImage/123,
 * gid://shopify/Video/456, ...) increase as files are uploaded, so the larger number
 * was uploaded later. IDs without a number keep their Shopify position.
 */
function compareByUploadOrder(a: { id: string }, b: { id: string }): number {
  const numA = a.id.match(/(\d+)$/)?.[1];
  const numB = b.id.match(/(\d+)$/)?.[1];
  if (!numA || !numB) return 0;
  // Compare as digit strings so very large IDs never lose precision
  return numA.length - numB.length || (numA < numB ? -1 : numA > numB ? 1 : 0);
}

/**
 * Builds the product gallery from Shopify's media list (images + videos), shown in the
 * order the files were uploaded. Falls back to the plain image list if media is missing.
 */
export function buildGalleryItems(product: ShopifyProductDetail): GalleryItem[] {
  const media = [...(product.media?.nodes || [])].sort(compareByUploadOrder);
  const items: GalleryItem[] = [];

  for (const node of media) {
    switch (node.mediaContentType) {
      case "IMAGE":
        if (node.image) {
          items.push({
            kind: "image",
            id: node.id,
            url: node.image.url,
            alt: node.image.altText || node.alt,
            width: node.image.width,
            height: node.image.height,
          });
        }
        break;
      case "VIDEO":
        if (node.sources?.length) {
          const largest = [...node.sources].sort((a, b) => (b.height || 0) - (a.height || 0))[0];
          items.push({
            kind: "video",
            id: node.id,
            alt: node.alt,
            poster: node.previewImage?.url || null,
            sources: orderVideoSources(node.sources),
            width: largest?.width,
            height: largest?.height,
          });
        }
        break;
      case "EXTERNAL_VIDEO":
        if (node.embedUrl) {
          items.push({
            kind: "external",
            id: node.id,
            alt: node.alt,
            poster: node.previewImage?.url || null,
            embedUrl: node.embedUrl,
            host: node.host,
          });
        }
        break;
      case "MODEL_3D":
        // 3D models aren't supported here; show their preview image instead
        if (node.previewImage?.url) {
          items.push({ kind: "image", id: node.id, url: node.previewImage.url, alt: node.alt });
        }
        break;
    }
  }

  if (items.length > 0) return items;

  return (product.images?.nodes || []).map((img) => ({
    kind: "image" as const,
    id: img.id,
    url: img.url,
    alt: img.altText,
    width: img.width,
    height: img.height,
  }));
}

/** Compare Shopify CDN URLs ignoring query strings (e.g. ?v=123). */
export function isSameImageUrl(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  return a.split("?")[0] === b.split("?")[0];
}
