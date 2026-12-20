"use client";

interface Props {
  block: any;
  onChange: (updated: any) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

export default function SplitBlockEditor({ block, onChange, onDelete, onMoveUp, onMoveDown }: Props) {
  const field = (key: string, placeholder: string) => (
    <input
      className="w-full border p-2 mb-4"
      value={block[key] || ""}
      placeholder={placeholder}
      onChange={e => onChange({ ...block, [key]: e.target.value })}
    />
  );

  return (
    <div className="border rounded-xl p-4">
      <div className="flex gap-2 mb-4">
        <button onClick={onMoveUp}>↑</button>
        <button onClick={onMoveDown}>↓</button>
        <button onClick={onDelete}>Delete</button>
      </div>
      <h3 className="font-bold mb-4">Split Block (text + picture or video)</h3>
      {field("eyebrow", "Small label above the title (optional)")}
      {field("title", "Title")}
      <textarea
        className="w-full border p-2 mb-4"
        rows={5}
        value={block.content || ""}
        placeholder="Content"
        onChange={e => onChange({ ...block, content: e.target.value })}
      />
      {field("image", "Image — Drive URL")}
      {field("video", "Video — Drive, YouTube or .mp4 URL (optional, shown instead of the image)")}
      <div className="flex gap-2">
        <div className="flex-1">{field("linkText", "Link text, e.g. More about us →")}</div>
        <div className="flex-1">{field("linkHref", "Link to, e.g. /about")}</div>
      </div>
      <label className="flex gap-2">
        <input type="checkbox" checked={block.imageLeft !== false} onChange={e => onChange({ ...block, imageLeft: e.target.checked })} />
        Picture on the left
      </label>
    </div>
  );
}
