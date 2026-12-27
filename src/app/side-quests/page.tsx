import Link from "next/link";
import { getProducts } from "@/lib/products";
import { getProjects } from "@/lib/projects";
import { effectivePrice, sideQuestProducts } from "@/lib/catalog";
import Media from "@/components/site/Media";

export const revalidate = 60;

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Things made on the side (e.g. knives, for sale) and projects the studio has taken on. */
export default async function SideQuestsPage() {
  const [products, projects] = await Promise.all([getProducts(), getProjects()]);
  const items = sideQuestProducts(products as any[]);
  const work = (projects as any[]).filter(p => p.active !== false);

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-24 flex flex-col gap-24 md:gap-28">
      <header className="flex flex-col gap-4 max-w-[640px]">
        <h1 className="text-6xl md:text-7xl leading-none">Side quests</h1>
        <p className="text-[17px] leading-[1.7] text-muted">
          Projects we&apos;ve taken on, and things we make on the side when the workshop has a spare afternoon.
        </p>
      </header>

      <section aria-labelledby="made-on-the-side" className="flex flex-col gap-10">
        <div className="flex items-baseline justify-between gap-6 border-t border-rule pt-6">
          <h2 id="made-on-the-side" className="text-[40px] leading-none">Made on the side</h2>
          {items.length > 0 && <span className="text-[14px] text-muted">{items.length} {items.length === 1 ? "piece" : "pieces"}</span>}
        </div>
        {items.length === 0 ? (
          <p className="text-muted">Nothing on the bench right now. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {items.map(p => {
              const price = effectivePrice(p);
              return (
                <Link key={p.id} href={`/products/${p.slug}`} className="flex flex-col gap-3 group">
                  <Media image={(p.images || []).find(Boolean)} alt={p.name} className="aspect-[4/5]" />
                  <span className="display-font text-[28px] leading-tight group-hover:text-accent">{p.name}</span>
                  {price > 0 && <span className="text-[15px] text-muted">{rupees(price)}</span>}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="projects" className="flex flex-col gap-10">
        <div className="flex items-baseline justify-between gap-6 border-t border-rule pt-6">
          <h2 id="projects" className="text-[40px] leading-none">Projects</h2>
          {work.length > 0 && <span className="text-[14px] text-muted">{work.length} {work.length === 1 ? "project" : "projects"}</span>}
        </div>
        {work.length === 0 ? (
          <p className="text-muted">Projects will appear here.</p>
        ) : (
          <div className="flex flex-col gap-20">
            {work.map((p, i) => (
              <Link key={p.id} href={`/projects/${p.slug}`} className={`flex flex-wrap gap-10 md:gap-14 items-end group ${i % 2 ? "flex-row-reverse" : ""}`}>
                <Media image={p.coverImage || (p.images || [])[0]} alt={p.title} className="flex-[3_1_420px] min-w-0 aspect-[16/10]" />
                <div className="flex-[2_1_280px] min-w-0 flex flex-col gap-3">
                  {p.location && <span className="eyebrow">{p.location}</span>}
                  <span className="display-font text-[36px] leading-[1.1] group-hover:text-accent">{p.title}</span>
                  {p.description && <p className="text-[16px] leading-[1.7] text-muted line-clamp-3">{p.description}</p>}
                  <span className="more-link mt-2">See the project →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
