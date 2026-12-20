"use client";

import { collection, doc, getDoc, getDocs, setDoc, writeBatch } from "firebase/firestore";
import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoutes";
import { db } from "@/lib/firebase";
import { planStarterContent, StarterPlan } from "@/lib/starterContent";

/** One-time tool: fills the redesign's new fields from the current placeholder content. */
export default function ToolsPage() {
  const [plan, setPlan] = useState<StarterPlan | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function preview() {
    setBusy(true);
    setStatus("Reading current content…");
    try {
      const [productsSnap, collectionsSnap, navSnap, homeSnap, siteSnap] = await Promise.all([
        getDocs(collection(db, "products")),
        getDocs(collection(db, "collections")),
        getDoc(doc(db, "settings", "navigation")),
        getDoc(doc(db, "pages", "home")),
        getDoc(doc(db, "settings", "site"))
      ]);
      const products = productsSnap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
      const blocks: any[] = homeSnap.data()?.blocks || [];
      const firstProductImage = products.flatMap(p => p.images || []).find(Boolean) || "";
      const splitImage = blocks.find(b => b.type === "split")?.image || firstProductImage;
      const heroImage = blocks.find(b => b.type === "hero")?.backgroundImage || blocks.find(b => b.type === "hero")?.image || firstProductImage;
      setPlan(
        planStarterContent({
          products,
          collections: collectionsSnap.docs.map(d => ({ id: d.id, ...(d.data() as any) })),
          navItems: navSnap.data()?.items || [],
          homeBlocks: blocks,
          instagram: siteSnap.data()?.instagram,
          images: { first: splitImage, second: heroImage },
          year: new Date().getFullYear()
        })
      );
      setStatus("");
    } catch (e: any) {
      setStatus(`Couldn't read content: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function apply() {
    if (!plan) return;
    setBusy(true);
    setStatus("Saving…");
    try {
      const backupRef = doc(db, "pages", "home_backup");
      if (!(await getDoc(backupRef)).exists()) {
        await setDoc(backupRef, {
          title: "Home (before redesign)",
          slug: "home_backup",
          status: "draft",
          savedAt: new Date().toISOString(),
          ...plan.backup
        });
      }
      const batch = writeBatch(db);
      batch.set(doc(db, "pages", "home"), { blocks: plan.homeBlocks }, { merge: true });
      batch.set(doc(db, "settings", "navigation"), { items: plan.navItems }, { merge: true });
      plan.productUpdates.forEach(u => batch.set(doc(db, "products", u.id), { releaseMonth: u.releaseMonth, collection: u.collection }, { merge: true }));
      plan.causeUpdates.forEach(u => batch.set(doc(db, "collections", u.id), { ngoName: u.ngoName, startMonth: u.startMonth, endMonth: u.endMonth }, { merge: true }));
      await batch.commit();
      setStatus("Done. The site shows the changes within a minute.");
    } catch (e: any) {
      setStatus(`Couldn't save: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ProtectedRoute>
      <main className="max-w-4xl mx-auto p-8 space-y-6">
        <h1 className="text-3xl font-bold">Tools</h1>
        <section className="border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-semibold">Redesign starter content</h2>
          <p className="text-neutral-400">
            Sets up the new header, home page, causes and product months from the current placeholder content. The old home
            page, links and product collections are saved first in Pages → home_backup. Nothing is deleted.
          </p>
          <div className="flex gap-3">
            <button disabled={busy} onClick={preview} className="border px-5 py-2 rounded disabled:opacity-50">
              Preview changes
            </button>
            {plan && (
              <button disabled={busy} onClick={apply} className="border px-5 py-2 rounded bg-white text-black disabled:opacity-50">
                Apply
              </button>
            )}
          </div>
          {status && <p aria-live="polite">{status}</p>}
          {plan && (
            <div className="text-sm space-y-3">
              <p><b>Header:</b> {plan.navItems.filter(i => i.placement === "main").map(i => i.label).join(", ")}. <b>⋯ menu:</b> {plan.navItems.filter(i => i.placement === "menu").map(i => i.label).join(", ")}. <b>Hidden:</b> {plan.navItems.filter(i => i.placement === "hidden").map(i => i.label).join(", ") || "none"}.</p>
              <p><b>Home blocks:</b> {plan.homeBlocks.map(b => (b.type === "carousel" ? "slideshow" : b.type === "causeFeature" ? "current cause" : `split “${b.title}”`)).join(" → ")}</p>
              <p><b>Causes:</b> {plan.causeUpdates.map(c => `${c.id} (${c.startMonth} to ${c.endMonth})`).join(", ")}</p>
              <p><b>Product months:</b> {plan.productUpdates.map(p => `${p.id} ${p.releaseMonth} → ${p.collection}`).join("; ")}</p>
            </div>
          )}
        </section>
      </main>
    </ProtectedRoute>
  );
}
