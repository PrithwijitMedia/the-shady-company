import { currentCause } from "@/lib/catalog";
import { loadCatalog, toCauseView } from "@/lib/homeData";
import CauseFeatureClient from "@/components/site/CauseFeatureClient";

/** "This quarter's cause": starts on the current cause and follows the home slideshow. */
export default async function CauseFeatureRenderer({ block }: { block: any }) {
  const { causes } = await loadCatalog();
  if (causes.length === 0) return null;
  const initial = currentCause(causes);
  return (
    <CauseFeatureClient
      causes={causes.map(toCauseView)}
      initialSlug={initial ? initial.slug || initial.id : ""}
      eyebrow={block.eyebrow || "This quarter's cause"}
      linkText={block.linkText || "More about this cause →"}
    />
  );
}
