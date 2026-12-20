import BlockRenderer from "./BlockRenderer";

/** Renders a CMS page's blocks. Shares BlockRenderer so every block type works on every page. */
export default function PageRenderer({ page }: { page: any }) {
  if (!page?.blocks) return null;
  return (
    <div>
      {page.blocks.map((block: any, index: number) => (
        <BlockRenderer key={block.id || index} block={block} />
      ))}
    </div>
  );
}
