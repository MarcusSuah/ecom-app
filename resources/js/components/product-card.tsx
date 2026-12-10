import { Link } from '@inertiajs/react';
import type { MouseEvent } from 'react';
import { ListedPrice } from '@/components/approx-price';
import { useStorefrontPanels } from '@/components/storefront/storefront-panels';
import { hueStyle, initials } from '@/lib/hue';
import { show as productShow } from '@/routes/products';
import type { ProductCard as ProductCardData } from '@/types';

/**
 * A wholesale listing kept to the essentials: the featured photo (or the
 * category's colour), the name and the from-price per unit. Everything else
 * (MOQ, lead time, stock, tiers, supplier) lives on the product page and in
 * the product modal, which opening the card shows over the page (a new tab
 * still gets the full page).
 */
export function ProductCard({ product }: { product: ProductCardData }) {
    const { openProduct } = useStorefrontPanels();
    const open = (event: MouseEvent) => {
        if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.button !== 0
        ) {
            return;
        }

        event.preventDefault();
        openProduct(product.slug);
    };

    return (
        <article className="sf-card h-full">
            <Link
                href={productShow(product.slug)}
                onClick={open}
                className="sf-thumb"
                style={hueStyle(product.category.slug)}
                aria-label={product.thumbnail_url ? undefined : product.name}
            >
                {product.thumbnail_url ? (
                    <img
                        src={product.thumbnail_url}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        width={400}
                        height={300}
                    />
                ) : (
                    <span className="sf-glyph" aria-hidden="true">
                        {initials(product.category.name)}
                    </span>
                )}
            </Link>
            <div className="flex flex-1 flex-col gap-1.5 px-3 pt-2.5 pb-3 sm:gap-2 sm:px-3.5 sm:pt-3 sm:pb-3.5">
                <h3 className="line-clamp-2 text-[15px] leading-tight font-semibold tracking-[-0.01em] sm:text-[16.5px]">
                    <Link
                        href={productShow(product.slug)}
                        onClick={open}
                        className="hover:underline"
                    >
                        {product.name}
                    </Link>
                </h3>
                {product.from_price && (
                    <div className="mt-auto">
                        <div className="sf-price">
                            {product.from_price} <small>/ {product.unit}</small>
                        </div>
                        <ListedPrice value={product.from_price_listed} />
                    </div>
                )}
            </div>
        </article>
    );
}
