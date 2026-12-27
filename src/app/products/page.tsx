import Link from "next/link";
import { getProducts } from "@/lib/products";
import { getCollections } from "@/lib/collections";
import { catalogueProducts, effectivePrice, formatMonth, groupProductsByMonth, monthName } from "@/lib/catalog";
import Media from "@/components/site/Media";
import Timeline, { TimelineEntry } from "@/components/site/Timeline";

export const revalidate = 60;

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default async function ProductsPage() {
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  const groups = groupProductsByMonth(catalogueProducts(products as any[]));
  const causeName = (slug?: string) => (collections as any[]).find(c => c.slug === slug && c.startMonth)?.name;

  const entries: TimelineEntry[] = groups.map((g, i) => {
    const year = g.month ? g.month.slice(0, 4) : "";
    const prevYear = i > 0 ? groups[i - 1].month?.slice(0, 4) || "" : "";
    return {
      id: g.month ? `m-${g.month}` : "m-earlier",
      label: g.month ? monthName(g.month) : "Earlier",
      heading: year && year !== prevYear ? year : undefined
    };
  });

  return (
    <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-24 flex gap-20 items-start">
      <div className="flex-1 min-w-0 flex flex-col gap-28 md:gap-32">
        <header className="flex flex-col gap-4 max-w-[640px]">
          <h1 className="text-6xl md:text-7xl leading-none">Products</h1>
          <p className="text-[17px] leading-[1.7] text-muted">
            One new piece every month, each made for the cause we&apos;re supporting that quarter. Newest first.
          </p>
        </header>

        {groups.length === 0 && <p className="text-muted">New pieces are on their way.</p>}

        {groups.map((g, gi) =>
          g.products.map((p, pi) => {
            const href = `/products/${p.slug}`;
            const cause = causeName(p.collection);
            const price = effectivePrice(p);
            return (
              <article
                key={p.id}
                id={pi === 0 ? entries[gi].id : undefined}
                className="flex flex-wrap gap-10 md:gap-14 items-end scroll-mt-[120px]"
              >
                <Link href={href} aria-label={`Open ${p.name}`} className="flex-[3_1_420px] min-w-0">
                  <Media image={(p.images || []).find(Boolean)} alt={p.name} className="aspect-[4/3] w-full" />
                </Link>
                <div className="flex-[2_1_280px] min-w-0 flex flex-col gap-4">
                  <span className="eyebrow">
                    {g.month ? formatMonth(g.month) : "Earlier"}
                    {gi === 0 && pi === 0 && g.month ? " · New" : ""}
                  </span>
                  <h2 className="text-[40px] md:text-[44px] leading-[1.1]">
                    <Link href={href} className="hover:text-accent">{p.name}</Link>
                  </h2>
                  <span className="text-[15px] text-muted">
                    {[cause && `For ${cause}`, price > 0 && rupees(price)].filter(Boolean).join(" · ")}
                  </span>
                  <Link href={href} className="more-link mt-2">View piece →</Link>
                </div>
              </article>
            );
          })
        )}
      </div>
      <Timeline entries={entries} label="Product timeline" />
    </div>
  );
}
