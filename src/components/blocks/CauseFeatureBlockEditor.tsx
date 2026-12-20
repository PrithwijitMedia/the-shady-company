"use client";

interface Props {
  block: any;
  onChange: (updated: any) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

/** The cause block's content comes from Causes (admin → Collections); only its labels are set here. */
export default function CauseFeatureBlockEditor({ block, onChange, onDelete, onMoveUp, onMoveDown }: Props) {
  return (
    <div className="border rounded-xl p-4">
      <div className="flex gap-2 mb-4">
        <button onClick={onMoveUp}>↑</button>
        <button onClick={onMoveDown}>↓</button>
        <button onClick={onDelete}>Delete</button>
      </div>
      <h3 className="font-bold mb-2">Current Cause Block</h3>
      <p className="text-sm text-neutral-400 mb-4">
        Shows the current cause, and changes to match the product on the slideshow. Edit causes under Admin → Causes.
      </p>
      <input
        className="w-full border p-2 mb-4"
        value={block.eyebrow || ""}
        placeholder="Label, e.g. This quarter's cause"
        onChange={e => onChange({ ...block, eyebrow: e.target.value })}
      />
      <input
        className="w-full border p-2"
        value={block.linkText || ""}
        placeholder="Link text, e.g. More about this cause →"
        onChange={e => onChange({ ...block, linkText: e.target.value })}
      />
    </div>
  );
}
