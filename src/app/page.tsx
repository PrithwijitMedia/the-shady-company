import { getPageById } from "@/lib/pages";
import BlockRenderer from "@/components/renderers/BlockRenderer";

export const revalidate = 60;

export default async function HomePage() {
  const page: any = await getPageById("home");
  if (!page) return null;
  return (
    <div className="overflow-x-clip">
      {page.blocks?.map((block: any, index: number) => (
        <BlockRenderer key={block.id || index} block={block} />
      ))}
    </div>
  );
}
