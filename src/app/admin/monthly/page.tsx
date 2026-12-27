"use client";

import Link from "next/link";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoutes";
import { db } from "@/lib/firebase";
import { driveToImageUrl } from "@/lib/images";
import { causePeriod, formatMonth, sortProducts } from "@/lib/catalog";
import {
  CauseForm,
  causeDocFromForm,
  causeFormFromDoc,
  emptyCauseForm,
  emptyProductForm,
  ProductForm,
  productDocFromForm,
  productFormFromDoc,
  slugify,
  validateCause,
  validateProduct
} from "@/lib/contentForms";

type Tab = "products" | "sidequests" | "causes";
type Editing<T> = { id: string | null; form: T } | null; // id null = new

const input = "w-full border border-white/20 rounded p-2.5 bg-transparent";
const label = "block text-sm text-neutral-300 mb-1";

/** One place to add each month's product and each quarter's cause, and to edit any of them later. */
export default function MonthlyUpdatePage() {
  const [tab, setTab] = useState<Tab>("products");
  const [products, setProducts] = useState<any[]>([]);
  const [causes, setCauses] = useState<any[]>([]);
  const [product, setProduct] = useState<Editing<ProductForm>>(null);
  const [cause, setCause] = useState<Editing<CauseForm>>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([getDocs(collection(db, "products")), getDocs(collection(db, "collections"))]);
    setProducts(p.docs.map(d => ({ id: d.id, ...(d.data() as any) })));
    setCauses(c.docs.map(d => ({ id: d.id, ...(d.data() as any) })));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads data once; state is set after the fetch resolves
    load();
  }, [load]);

  const partner = causes.filter(c => c.startMonth).sort((a, b) => (a.startMonth < b.startMonth ? 1 : -1));
  const others = causes.filter(c => !c.startMonth);
  const causeName = (slug: string) => causes.find(c => (c.slug || c.id) === slug)?.name || "—";

  async function saveProduct() {
    if (!product) return;
    const problems = validateProduct(product.form);
    if (problems.length) return setMessage(problems.join(" "));
    const data = productDocFromForm(product.form);
    const id = product.id ?? data.slug;
    setSaving(true);
    try {
      if (!product.id && (await getDoc(doc(db, "products", id))).exists()) {
        setMessage(`A product with the web address "${id}" already exists. Pick another name, or edit that product.`);
        return;
      }
      await setDoc(doc(db, "products", id), data, { merge: true });
      setMessage(`Saved "${data.name}". The site shows it within a minute.`);
      setProduct({ id, form: productFormFromDoc({ id, ...data }) });
      await load();
    } catch (e: any) {
      setMessage(`Couldn't save: ${e.message}`);
    } finally {
      setSaving(false);
    }
  }

  async function saveCause() {
    if (!cause) return;
    const problems = validateCause(cause.form);
    if (problems.length) return setMessage(problems.join(" "));
    const data = causeDocFromForm(cause.form);
    const id = cause.id ?? data.slug;
    setSaving(true);
    try {
      if (!cause.id && (await getDoc(doc(db, "collections", id))).exists()) {
        setMessage(`A cause or collection with the web address "${id}" already exists. Pick another name, or edit it.`);
        return;
      }
      await setDoc(doc(db, "collections", id), data, { merge: true });
      setMessage(`Saved "${data.name}". The site shows it within a minute.`);
      setCause({ id, form: causeFormFromDoc({ id, ...data }) });
      await load();
    } catch (e: any) {
      setMessage(`Couldn't save: ${e.message}`);
    } finally {
      setSaving(false);
    }
  }

  const setP = (patch: Partial<ProductForm>) =>
    product &&
    setProduct({
      ...product,
      form: { ...product.form, ...patch, ...(product.id === null && patch.name !== undefined ? { slug: slugify(patch.name) } : {}) }
    });
  const setC = (patch: Partial<CauseForm>) =>
    cause &&
    setCause({
      ...cause,
      form: { ...cause.form, ...patch, ...(cause.id === null && patch.name !== undefined ? { slug: slugify(patch.name) } : {}) }
    });

  return (
    <ProtectedRoute>
      <main className="max-w-6xl mx-auto p-6 md:p-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Monthly update</h1>
          <p className="text-neutral-400">Add this month&apos;s product and this quarter&apos;s cause, or edit any existing one.</p>
        </div>

        <div role="tablist" className="flex gap-2">
          {(["products", "sidequests", "causes"] as Tab[]).map(t => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                setTab(t);
                setMessage("");
                setProduct(null);
              }}
              className={`px-5 py-2 rounded border ${tab === t ? "bg-white text-black" : "border-white/20"}`}
            >
              {t === "products" ? "Products" : t === "sidequests" ? "Side quests" : "Causes"}
            </button>
          ))}
        </div>

        {message && (
          <p aria-live="polite" className="border border-white/20 rounded p-3">
            {message}
          </p>
        )}

        <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
          {/* List */}
          <aside className="border border-white/10 rounded-2xl p-4 space-y-2">
            {tab === "products" || tab === "sidequests" ? (
              <>
                {tab === "products" ? (
                  <button className="w-full border rounded p-2.5 bg-white text-black font-medium" onClick={() => { setMessage(""); setProduct({ id: null, form: emptyProductForm(products, partner) }); }}>
                    + New month&apos;s product
                  </button>
                ) : (
                  <>
                    <button className="w-full border rounded p-2.5 bg-white text-black font-medium" onClick={() => { setMessage(""); setProduct({ id: null, form: { ...emptyProductForm(products, partner), releaseMonth: "", collection: "", featured: false, sideQuest: true } }); }}>
                      + New side quest item
                    </button>
                    <Link href="/admin/projects" className="block w-full text-center border border-white/30 rounded p-2.5">
                      Edit projects (shown on Side quests) →
                    </Link>
                  </>
                )}
                {sortProducts(products.filter(p => (tab === "sidequests") === (p.sideQuest === true))).map(p => (
                  <button
                    key={p.id}
                    onClick={() => { setMessage(""); setProduct({ id: p.id, form: productFormFromDoc(p) }); }}
                    className={`w-full text-left rounded p-2.5 hover:bg-white/5 ${product?.id === p.id ? "bg-white/10" : ""}`}
                  >
                    <span className="block text-xs text-neutral-400">{p.sideQuest ? "Side quest" : formatMonth(p.releaseMonth) || "No month"}{p.active === false ? " · hidden" : ""}</span>
                    <span className="block">{p.name}</span>
                    <span className="block text-xs text-neutral-400">{causeName(p.collection)}</span>
                  </button>
                ))}
              </>
            ) : (
              <>
                <button className="w-full border rounded p-2.5 bg-white text-black font-medium" onClick={() => { setMessage(""); setCause({ id: null, form: emptyCauseForm(partner) }); }}>
                  + New cause
                </button>
                {partner.map(c => (
                  <button key={c.id} onClick={() => { setMessage(""); setCause({ id: c.id, form: causeFormFromDoc(c) }); }} className={`w-full text-left rounded p-2.5 hover:bg-white/5 ${cause?.id === c.id ? "bg-white/10" : ""}`}>
                    <span className="block text-xs text-neutral-400">{causePeriod(c)}</span>
                    <span className="block">{c.name}</span>
                  </button>
                ))}
                {others.length > 0 && (
                  <>
                    <p className="text-xs text-neutral-400 pt-3">Not on the Causes page yet (no months set):</p>
                    {others.map(c => (
                      <button key={c.id} onClick={() => { setMessage(""); setCause({ id: c.id, form: causeFormFromDoc(c) }); }} className={`w-full text-left rounded p-2.5 hover:bg-white/5 ${cause?.id === c.id ? "bg-white/10" : ""}`}>
                        {c.name}
                      </button>
                    ))}
                  </>
                )}
              </>
            )}
          </aside>

          {/* Form */}
          <section className="border border-white/10 rounded-2xl p-5 md:p-6">
            {tab === "products" && !product && <p className="text-neutral-400">Pick a product on the left, or add this month&apos;s.</p>}
            {tab === "sidequests" && !product && <p className="text-neutral-400">Pick a side quest item on the left, or add a new one. Projects are edited on the Projects page.</p>}
            {tab === "causes" && !cause && <p className="text-neutral-400">Pick a cause on the left, or add a new one.</p>}

            {(tab === "products" || tab === "sidequests") && product && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">{product.id ? `Edit ${product.form.name || "product"}` : "New product"}</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className={label} htmlFor="p-name">Name</label>
                    <input id="p-name" className={input} value={product.form.name} onChange={e => setP({ name: e.target.value })} />
                  </div>
                  <div>
                    <label className={label} htmlFor="p-slug">Web address name {product.id && "(fixed after creating)"}</label>
                    <input id="p-slug" className={input} value={product.form.slug} disabled={!!product.id} onChange={e => setP({ slug: e.target.value })} />
                  </div>
                  <div>
                    <label className={label} htmlFor="p-month">Release month{product.form.sideQuest ? " (optional for side quests)" : ""}</label>
                    <input id="p-month" type="month" className={input} value={product.form.releaseMonth} onChange={e => setP({ releaseMonth: e.target.value })} />
                  </div>
                  <div>
                    <label className={label} htmlFor="p-cause">Cause</label>
                    <select id="p-cause" className={input} value={product.form.collection} onChange={e => setP({ collection: e.target.value })}>
                      <option value="">None</option>
                      {[...partner, ...others].map(c => (
                        <option key={c.id} value={c.slug || c.id}>
                          {c.name}
                          {c.startMonth ? ` (${causePeriod(c)})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={label} htmlFor="p-price">Price (₹)</label>
                    <input id="p-price" inputMode="numeric" className={input} value={product.form.price} onChange={e => setP({ price: e.target.value })} />
                  </div>
                  <div>
                    <label className={label} htmlFor="p-sale">Sale price (₹, 0 for none)</label>
                    <input id="p-sale" inputMode="numeric" className={input} value={product.form.salePrice} onChange={e => setP({ salePrice: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label className={label} htmlFor="p-desc">Description</label>
                  <textarea id="p-desc" rows={5} className={input} value={product.form.description} onChange={e => setP({ description: e.target.value })} />
                </div>
                <div>
                  <label className={label} htmlFor="p-specs">Details, one per line (e.g. &ldquo;Wood: Reclaimed teak&rdquo;)</label>
                  <textarea id="p-specs" rows={4} className={input} value={product.form.specsText} onChange={e => setP({ specsText: e.target.value })} />
                </div>

                <ImageList images={product.form.images} onChange={images => setP({ images })} />

                <div className="flex flex-wrap gap-6">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={product.form.active} onChange={e => setP({ active: e.target.checked })} /> Show on the site
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={product.form.sideQuest} onChange={e => setP({ sideQuest: e.target.checked })} /> Side quest item (shown on Side quests, not in the monthly products)
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={product.form.featured} onChange={e => setP({ featured: e.target.checked })} /> Featured
                  </label>
                </div>

                <div className="flex gap-3">
                  <button disabled={saving} onClick={saveProduct} className="px-6 py-2.5 rounded bg-white text-black font-medium disabled:opacity-50">
                    {saving ? "Saving…" : "Save product"}
                  </button>
                  {product.id && (
                    <a href={`/products/${product.id}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded border border-white/20">
                      View on site ↗
                    </a>
                  )}
                </div>
              </div>
            )}

            {tab === "causes" && cause && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">{cause.id ? `Edit ${cause.form.name || "cause"}` : "New cause"}</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className={label} htmlFor="c-name">Cause name</label>
                    <input id="c-name" className={input} value={cause.form.name} onChange={e => setC({ name: e.target.value })} />
                  </div>
                  <div>
                    <label className={label} htmlFor="c-slug">Web address name {cause.id && "(fixed after creating)"}</label>
                    <input id="c-slug" className={input} value={cause.form.slug} disabled={!!cause.id} onChange={e => setC({ slug: e.target.value })} />
                  </div>
                  <div>
                    <label className={label} htmlFor="c-ngo">NGO name</label>
                    <input id="c-ngo" className={input} value={cause.form.ngoName} onChange={e => setC({ ngoName: e.target.value })} />
                  </div>
                  <div>
                    <label className={label} htmlFor="c-url">NGO website</label>
                    <input id="c-url" className={input} placeholder="https://…" value={cause.form.ngoUrl} onChange={e => setC({ ngoUrl: e.target.value })} />
                  </div>
                  <div>
                    <label className={label} htmlFor="c-start">Start month</label>
                    <input id="c-start" type="month" className={input} value={cause.form.startMonth} onChange={e => setC({ startMonth: e.target.value })} />
                  </div>
                  <div>
                    <label className={label} htmlFor="c-end">End month</label>
                    <input id="c-end" type="month" className={input} value={cause.form.endMonth} onChange={e => setC({ endMonth: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className={label} htmlFor="c-desc">Why this cause (shown on the home and Causes pages)</label>
                  <textarea id="c-desc" rows={5} className={input} value={cause.form.description} onChange={e => setC({ description: e.target.value })} />
                </div>
                <ImageList images={[cause.form.coverImage]} single onChange={imgs => setC({ coverImage: imgs[0] || "" })} />
                <div>
                  <label className={label} htmlFor="c-video">Video link (optional; Google Drive, YouTube or .mp4 — shown instead of the photo)</label>
                  <input id="c-video" className={input} value={cause.form.video} onChange={e => setC({ video: e.target.value })} />
                </div>
                <div className="flex gap-3">
                  <button disabled={saving} onClick={saveCause} className="px-6 py-2.5 rounded bg-white text-black font-medium disabled:opacity-50">
                    {saving ? "Saving…" : "Save cause"}
                  </button>
                  {cause.id && cause.form.startMonth && (
                    <a href={`/causes#${cause.id}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded border border-white/20">
                      View on site ↗
                    </a>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}

/** Picture links (Google Drive share links work) with previews; the first is the main picture. */
function ImageList({ images, onChange, single = false }: { images: string[]; onChange: (next: string[]) => void; single?: boolean }) {
  const list = images.length ? images : [""];
  const set = (i: number, v: string) => onChange(list.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <fieldset className="space-y-3">
      <legend className={label}>
        {single ? "Photo" : "Photos (the first is the main one)"} — paste a Google Drive share link set to &ldquo;Anyone with the link&rdquo;
      </legend>
      {list.map((url, i) => (
        <div key={i} className="flex gap-3 items-start">
          <div className="w-20 h-20 shrink-0 rounded bg-white/5 overflow-hidden">
            {url.trim() && <img src={driveToImageUrl(url.trim())} alt="" className="w-full h-full object-cover" />}
          </div>
          <div className="flex-1 space-y-2">
            <input aria-label={`Photo ${i + 1} link`} className={input} value={url} placeholder="https://drive.google.com/file/d/…/view" onChange={e => set(i, e.target.value)} />
            {!single && (
              <div className="flex gap-3 text-sm">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="disabled:opacity-30">↑ Move up</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} className="disabled:opacity-30">↓ Move down</button>
                <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))}>Remove</button>
              </div>
            )}
          </div>
        </div>
      ))}
      {!single && (
        <button type="button" onClick={() => onChange([...list, ""])} className="border border-white/20 rounded px-4 py-2 text-sm">
          + Add photo
        </button>
      )}
    </fieldset>
  );
}
