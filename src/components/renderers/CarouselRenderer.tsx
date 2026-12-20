import CollectionCard from "@/components/site/CollectionCard";
import ProductCard from "@/components/site/ProductCard";
import ProjectCard from "@/components/site/ProjectCard";
import FullscreenSlideshow from "@/components/site/FullscreenSlideshow";
import { getProjects } from "@/lib/projects";
import { getCollections } from "@/lib/collections";
import { getProducts } from "@/lib/products";
import { latestProducts } from "@/lib/catalog";
import { toSlideView } from "@/lib/homeData";

/**
 * Carousel block. layout "fullscreen" (products only) is the home slideshow of the latest releases;
 * any other layout is the original horizontal strip of projects, collections or products.
 */
export default async function CarouselRenderer({ block }: any) {
  const source = block.source || "projects";
  const limit = Number(block.limit) || 8;

  if (block.layout === "fullscreen") {
    const [products, collections] = await Promise.all([getProducts(), getCollections()]);
    const slides = latestProducts(products as any[], limit).map(p => toSlideView(p, collections as any[]));
    return <FullscreenSlideshow slides={slides} autoPlay={block.autoScroll !== false} seconds={Number(block.seconds) || 6} />;
  }

  const all: any[] = source === "projects" ? await getProjects() : source === "collections" ? await getCollections() : await getProducts();
  const items = all.filter(i => !block.featuredOnly || i.featured === true).slice(0, limit);

  return (
    <section className="py-20 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6 md:px-12">
        {block.showTitle !== false && block.title && <h2 className="display-font font-normal text-[44px] md:text-5xl mb-4">{block.title}</h2>}
        {block.subtitle && <p className="mb-10 text-muted">{block.subtitle}</p>}
        <div className="flex gap-8 overflow-x-auto snap-x snap-mandatory pb-4 no-scrollbar">
          {items.map((item: any) => (
            <div key={item.id} className="min-w-[300px] md:min-w-[340px] max-w-fit snap-start shrink-0">
              {source === "projects" && <ProjectCard project={item} />}
              {source === "collections" && <CollectionCard collection={item} />}
              {source === "products" && <ProductCard product={item} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
