"use client";

import { doc, getDoc, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { NavItem, placementOf } from "@/lib/navigation";

/** Edits settings/navigation.items: label, link and where it shows (header, ⋯ menu, hidden). */
export default function NavigationEditor() {
  const [items, setItems] = useState<NavItem[] | null>(null);

  useEffect(() => {
    getDoc(doc(db, "settings", "navigation")).then(snap => {
      const list = (snap.data()?.items as NavItem[]) || [];
      setItems(list.map(i => ({ ...i, placement: placementOf(i) })));
    });
  }, []);

  if (!items) return null;

  const change = (index: number, patch: Partial<NavItem>) =>
    setItems(items.map((it, i) => (i === index ? { ...it, ...patch } : it)));

  const move = (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[index], next[j]] = [next[j], next[index]];
    setItems(next);
  };

  async function save() {
    await setDoc(doc(db, "settings", "navigation"), { items }, { merge: true });
    alert("Navigation saved");
  }

  return (
    <section className="mt-16 space-y-4">
      <h2 className="text-2xl font-bold">Navigation</h2>
      <p className="text-neutral-400 text-sm">
        &ldquo;Header&rdquo; links sit next to the logo. &ldquo;⋯ menu&rdquo; links open from the three dots. Hidden links stay saved but are not shown.
      </p>

      {items.map((item, index) => (
        <div key={index} className="flex flex-wrap gap-2 items-center border border-white/10 rounded-xl p-3">
          <input className="flex-1 min-w-32 border p-2" value={item.label} placeholder="Label" onChange={e => change(index, { label: e.target.value })} />
          <input className="flex-[2] min-w-48 border p-2" value={item.href} placeholder="/page or https://…" onChange={e => change(index, { href: e.target.value })} />
          <select className="p-2 rounded" value={placementOf(item)} onChange={e => change(index, { placement: e.target.value as NavItem["placement"] })}>
            <option value="main">Header</option>
            <option value="menu">⋯ menu</option>
            <option value="hidden">Hidden</option>
          </select>
          <button className="px-2" onClick={() => move(index, -1)} aria-label="Move up">↑</button>
          <button className="px-2" onClick={() => move(index, 1)} aria-label="Move down">↓</button>
          <button className="px-2" onClick={() => setItems(items.filter((_, i) => i !== index))}>Delete</button>
        </div>
      ))}

      <div className="flex gap-3">
        <button className="border px-4 py-2 rounded" onClick={() => setItems([...items, { label: "", href: "/", placement: "menu" }])}>
          Add link
        </button>
        <button className="border px-6 py-2 rounded" onClick={save}>
          Save Navigation
        </button>
      </div>
    </section>
  );
}
