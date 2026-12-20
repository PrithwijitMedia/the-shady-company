import { getCollections } from "./collections";
import { getProducts } from "./products";
import { causePeriod, formatMonth, partnerCauses } from "./catalog";

export interface CauseView {
  slug: string;
  name: string;
  description: string;
  ngoName: string;
  ngoUrl: string;
  coverImage: string;
  video: string;
  period: string;
}

export interface SlideView {
  slug: string;
  name: string;
  month: string;
  image: string;
  causeSlug: string;
  causeName: string;
}

export function toCauseView(c: any): CauseView {
  return {
    slug: c.slug || c.id,
    name: c.name || "",
    description: c.description || "",
    ngoName: c.ngoName || "",
    ngoUrl: c.ngoUrl || "",
    coverImage: c.coverImage || "",
    video: c.video || "",
    period: causePeriod(c)
  };
}

export function toSlideView(p: any, causes: any[]): SlideView {
  const cause = causes.find(c => (c.slug || c.id) === p.collection);
  return {
    slug: p.slug || p.id,
    name: p.name || "",
    month: formatMonth(p.releaseMonth),
    image: (p.images || []).find(Boolean) || "",
    causeSlug: p.collection || "",
    causeName: cause?.startMonth ? cause.name : ""
  };
}

export async function loadCatalog() {
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  return { products: products as any[], collections: collections as any[], causes: partnerCauses(collections as any[]) };
}
