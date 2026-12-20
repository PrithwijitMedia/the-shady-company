import Link from "next/link";
import { getProducts } from "@/lib/products";
import { getCollections } from "@/lib/collections";
import { causePeriod, currentCause, monthName, partnerCauses, productsForCause, quarterLabel } from "@/lib/catalog";
import Media from "@/components/site/Media";
import Timeline, { TimelineEntry } from "@/components/site/Timeline";

export const revalidate = 60;

export default async function CausesPage() {
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  const causes = partnerCauses(collections as any[]);
  const now = currentCause(causes);

  const entries: TimelineEntry[] = causes.map(c => ({
    id: c.slug || c.id,
    label: quarterLabel(c.startMonth),
    sub: causePeriod(c).replace(/\s\d{4}$/, "")
  }));

  return (
    <div className="max-w-[1280px] mx-auto px-6 md:px-12 pt-24 flex gap-20 items-start">
      <div className="flex-1 min-w-0 flex flex-col gap-24 md:gap-28">
        <header className="flex flex-col gap-4 max-w-[640px]">
          <h1 className="text-6xl md:text-7xl leading-none">Causes</h1>
          <p className="text-[17px] leading-[1.7] text-muted">
            Every three months we partner with an NGO and make a piece each month for their cause. Newest first.
          </p>
        </header>

        {causes.length === 0 && <p className="text-muted">Our first cause is on its way.</p>}

        {causes.map(c => {
          const slug = c.slug || c.id;
          const pieces = productsForCause(products as any[], slug).reverse();
          return (
            <article key={slug} id={slug} className="flex flex-col gap-10 pt-10 border-t border-rule scroll-mt-[120px]">
              <div className="flex flex-wrap gap-10 md:gap-14 items-end">
                <Media image={c.coverImage} video={c.video} alt={c.name} className="flex-[1_1_340px] min-w-0 aspect-[16/10]" />
                <div className="flex-[1_1_340px] min-w-0 flex flex-col gap-4">
                  <span className="eyebrow">
                    {causePeriod(c)}
                    {now && (now.slug || now.id) === slug ? " · Now" : ""}
                  </span>
                  <h2 className="text-[40px] md:text-[48px] leading-[1.08]">{c.name}</h2>
                  {c.ngoName && (
                    <span className="text-[15px]">
                      With {c.ngoName}
                      {c.ngoUrl && (
                        <>
                          {" · "}
                          <a href={c.ngoUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">
                            Visit their site ↗
                          </a>
                        </>
                      )}
                    </span>
                  )}
                  {c.description && <p className="text-[16px] leading-[1.7] text-muted whitespace-pre-line">{c.description}</p>}
                </div>
              </div>

              {pieces.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {pieces.map(p => (
                    <Link key={p.id} href={`/products/${p.slug}`} className="flex flex-col gap-2.5 group">
                      <Media image={(p.images || []).find(Boolean)} alt={p.name} className="aspect-square" />
                      <span className="text-[14px] group-hover:text-accent">
                        {[monthName(p.releaseMonth), p.name].filter(Boolean).join(" · ")}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
      <Timeline entries={entries} label="Cause timeline" />
    </div>
  );
}
