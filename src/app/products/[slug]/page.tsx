import Link from "next/link";
import { notFound } from "next/navigation";
import { getProducts } from "@/lib/products";
import { getCollections } from "@/lib/collections";
import { causePeriod, effectivePrice, formatMonth, productsForCause } from "@/lib/catalog";
import ProductEnquiryModal from "@/components/site/ProductEnquiryModal";
import ProductGallery from "@/components/site/ProductGallery";
import AddToCartButton from "@/components/site/AddToCartButton";
import Media from "@/components/site/Media";

export const revalidate = 60;

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  const product: any = (products as any[]).find(p => p.slug === slug);
  if (!product) notFound();

  const collection: any = (collections as any[]).find(c => c.slug === product.collection);
  const cause = collection?.startMonth ? collection : null;
  const more = productsForCause(products as any[], product.collection).filter(p => p.slug !== product.slug).slice(0, 2);
  const images: string[] = (product.images || []).filter(Boolean);
  const price = effectivePrice(product);
  const onSale = Number(product.salePrice) > 0 && Number(product.salePrice) < Number(product.price);
  const month = formatMonth(product.releaseMonth);

  return (
    <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-12 flex flex-col gap-24 md:gap-28">
      <div className="flex flex-col gap-8">
        <nav aria-label="Breadcrumb" className="text-[13px] tracking-[0.12em] text-muted">
          {product.sideQuest ? (
            <Link href="/side-quests" className="underline hover:text-ink">Side quests</Link>
          ) : (
            <>
              <Link href="/products" className="underline hover:text-ink">Products</Link>
              {month && <> / {month}</>}
            </>
          )}
        </nav>

        <div className="flex flex-wrap gap-12 md:gap-20 items-start">
          <div className="flex-[3_1_520px] min-w-0">
            <ProductGallery images={images} name={product.name} />
          </div>

          <div className="flex-[2_1_340px] min-w-0 flex flex-col gap-6 lg:sticky lg:top-[136px]">
            {product.sideQuest ? <span className="eyebrow">Side quest</span> : month && <span className="eyebrow">{month}</span>}
            <h1 className="text-5xl md:text-[64px] leading-[1.02]">{product.name}</h1>
            {cause && (
              <Link href={`/causes#${cause.slug}`} className="text-[15px] underline hover:text-accent">
                Made for {cause.name}
                {cause.ngoName ? `, with ${cause.ngoName}` : ""} →
              </Link>
            )}
            {price > 0 && (
              <div className="flex items-baseline gap-4 display-font text-[28px]">
                <span>{rupees(price)}</span>
                {onSale && <span className="text-[20px] line-through text-muted">{rupees(Number(product.price))}</span>}
              </div>
            )}
            {product.description && <p className="text-[17px] leading-[1.7] text-muted whitespace-pre-line">{product.description}</p>}

            <div className="flex flex-col gap-3">
              <AddToCartButton item={{ slug: product.slug, name: product.name, price, image: images[0] || "" }} />
              <ProductEnquiryModal product={product} />
            </div>

            {(product.specifications || []).filter(Boolean).length > 0 && (
              <ul className="flex flex-col mt-2 border-t border-rule">
                {product.specifications.filter(Boolean).map((spec: string, i: number) => {
                  const [k, ...rest] = spec.split(":");
                  return (
                    <li key={i} className="flex justify-between gap-6 py-3.5 border-b border-rule text-[15px]">
                      {rest.length ? (
                        <>
                          <span className="text-muted">{k.trim()}</span>
                          <span className="text-right">{rest.join(":").trim()}</span>
                        </>
                      ) : (
                        <span>{spec}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {cause && (
        <section aria-label="The cause behind this piece" className="flex flex-wrap gap-12 md:gap-14 items-center border-t border-rule pt-16">
          <Media image={cause.coverImage} video={cause.video} alt={cause.name} className="flex-[1_1_360px] min-w-0 aspect-video" />
          <div className="flex-[1_1_360px] min-w-0 flex flex-col gap-4">
            <span className="eyebrow">The cause behind this piece · {causePeriod(cause)}</span>
            <h2 className="text-[40px] leading-[1.1]">{cause.name}</h2>
            {cause.description && <p className="text-[16px] leading-[1.7] text-muted line-clamp-4">{cause.description}</p>}
            <Link href={`/causes#${cause.slug}`} className="more-link mt-2">Read about the cause →</Link>
          </div>
        </section>
      )}

      {more.length > 0 && (
        <section aria-label={cause ? "More for this cause" : "More pieces"} className="flex flex-col gap-8">
          <h2 className="text-[36px]">{cause ? "More for this cause" : "More pieces"}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {more.map(p => (
              <Link key={p.id} href={`/products/${p.slug}`} className="flex flex-col gap-3 group">
                <Media image={(p.images || []).find(Boolean)} alt={p.name} className="aspect-[4/3]" />
                {p.releaseMonth && <span className="eyebrow">{formatMonth(p.releaseMonth)}</span>}
                <span className="display-font text-[28px] group-hover:text-accent">{p.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
