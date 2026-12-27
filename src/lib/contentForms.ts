// Helpers for the admin Monthly update page: turning products and causes into simple forms and back.
import { isMonth } from "./catalog";

export interface ProductForm {
  name: string;
  slug: string;
  releaseMonth: string;
  collection: string;
  price: number | string;
  salePrice: number | string;
  description: string;
  specsText: string;
  images: string[];
  active: boolean;
  featured: boolean;
  sideQuest: boolean;
}

export interface CauseForm {
  name: string;
  slug: string;
  ngoName: string;
  ngoUrl: string;
  startMonth: string;
  endMonth: string;
  description: string;
  coverImage: string;
  video: string;
}

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
}

function thisMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function latest(values: (string | undefined)[]): string | null {
  const ms = values.filter(isMonth).sort();
  return ms.length ? ms[ms.length - 1] : null;
}

export function causeForMonth(causes: any[], month: string): string {
  const c = causes.find(c => isMonth(c.startMonth) && c.startMonth <= month && (!isMonth(c.endMonth) || month <= c.endMonth));
  return c ? c.slug || c.id : "";
}

export function emptyProductForm(products: any[], causes: any[]): ProductForm {
  const last = latest(products.map(p => p.releaseMonth));
  const releaseMonth = last ? addMonths(last, 1) : thisMonth();
  return {
    name: "",
    slug: "",
    releaseMonth,
    collection: causeForMonth(causes, releaseMonth),
    price: 0,
    salePrice: 0,
    description: "",
    specsText: "",
    images: [""],
    active: true,
    featured: true,
    sideQuest: false
  };
}

export function emptyCauseForm(causes: any[]): CauseForm {
  const lastEnd = latest(causes.map(c => c.endMonth || c.startMonth));
  const startMonth = lastEnd ? addMonths(lastEnd, 1) : thisMonth();
  return { name: "", slug: "", ngoName: "", ngoUrl: "", startMonth, endMonth: addMonths(startMonth, 2), description: "", coverImage: "", video: "" };
}

export function productFormFromDoc(d: any): ProductForm {
  return {
    name: d.name || "",
    slug: d.slug || d.id || "",
    releaseMonth: d.releaseMonth || "",
    collection: d.collection || "",
    price: d.price ?? 0,
    salePrice: d.salePrice ?? 0,
    description: d.description || "",
    specsText: (d.specifications || []).join("\n"),
    images: (d.images || []).length ? [...d.images] : [""],
    active: d.active !== false,
    featured: d.featured === true,
    sideQuest: d.sideQuest === true
  };
}

const toNumber = (v: number | string) => Number(String(v).replace(/[^\d.]/g, "")) || 0;

export function productDocFromForm(f: ProductForm) {
  return {
    name: f.name.trim(),
    slug: f.slug.trim(),
    releaseMonth: f.releaseMonth,
    collection: f.collection,
    price: toNumber(f.price),
    salePrice: toNumber(f.salePrice),
    description: f.description.trim(),
    specifications: f.specsText.split("\n").map(s => s.trim()).filter(Boolean),
    images: f.images.map(s => s.trim()).filter(Boolean),
    active: f.active,
    featured: f.featured,
    sideQuest: f.sideQuest
  };
}

export function causeFormFromDoc(d: any): CauseForm {
  return {
    name: d.name || "",
    slug: d.slug || d.id || "",
    ngoName: d.ngoName || "",
    ngoUrl: d.ngoUrl || "",
    startMonth: d.startMonth || "",
    endMonth: d.endMonth || "",
    description: d.description || "",
    coverImage: d.coverImage || "",
    video: d.video || ""
  };
}

export function causeDocFromForm(f: CauseForm) {
  const t = (s: string) => s.trim();
  return {
    name: t(f.name),
    slug: t(f.slug),
    ngoName: t(f.ngoName),
    ngoUrl: t(f.ngoUrl),
    startMonth: f.startMonth,
    endMonth: f.endMonth,
    description: t(f.description),
    coverImage: t(f.coverImage),
    video: t(f.video)
  };
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function slugProblems(slug: string): string[] {
  if (!slug.trim()) return ["Add a web address name (slug)."];
  if (!SLUG.test(slug.trim())) return ["The web address name can only use small letters, numbers and dashes."];
  return [];
}

export function validateProduct(f: ProductForm): string[] {
  return [
    ...(f.name.trim() ? [] : ["Add a name."]),
    ...slugProblems(f.slug),
    ...(f.sideQuest || isMonth(f.releaseMonth) ? [] : ["Pick a release month."])
  ];
}

export function validateCause(f: CauseForm): string[] {
  return [
    ...(f.name.trim() ? [] : ["Add a name."]),
    ...slugProblems(f.slug),
    ...(isMonth(f.startMonth) ? [] : ["Pick a start month."]),
    ...(isMonth(f.endMonth) ? [] : ["Pick an end month."]),
    ...(isMonth(f.startMonth) && isMonth(f.endMonth) && f.endMonth < f.startMonth ? ["The end month must be on or after the start month."] : [])
  ];
}
