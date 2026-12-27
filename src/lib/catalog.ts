// Pure helpers for products and causes (causes are stored in the "collections" collection).
// Every field used here is optional, so pages keep working with older data.

export interface ProductLike {
  id?: string;
  slug?: string;
  name?: string;
  releaseMonth?: string;
  collection?: string;
  active?: boolean;
  sideQuest?: boolean;
  price?: number;
  salePrice?: number;
  [key: string]: any;
}

export interface CauseLike {
  slug?: string;
  startMonth?: string;
  endMonth?: string;
  [key: string]: any;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function isMonth(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const m = /^(\d{4})-(\d{2})$/.exec(value);
  return !!m && Number(m[2]) >= 1 && Number(m[2]) <= 12;
}

function parts(month: string): [string, number] {
  return [month.slice(0, 4), Number(month.slice(5, 7)) - 1];
}

export function formatMonth(month?: string): string {
  if (!isMonth(month)) return "";
  const [y, i] = parts(month);
  return `${MONTHS[i]} ${y}`;
}

export function formatMonthShort(month?: string): string {
  if (!isMonth(month)) return "";
  const [y, i] = parts(month);
  return `${MONTHS[i].slice(0, 3)} ${y}`;
}

export function monthName(month?: string): string {
  if (!isMonth(month)) return "";
  return MONTHS[parts(month)[1]];
}

export function currentMonth(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** Newest release first; products without a valid releaseMonth go last, by name. */
export function sortProducts<T extends ProductLike>(products: T[]): T[] {
  return [...products].sort((a, b) => {
    const am = isMonth(a.releaseMonth) ? a.releaseMonth : "";
    const bm = isMonth(b.releaseMonth) ? b.releaseMonth : "";
    if (am !== bm) {
      if (!am) return 1;
      if (!bm) return -1;
      return am < bm ? 1 : -1;
    }
    return String(a.name ?? "").localeCompare(String(b.name ?? ""));
  });
}

/** Shown on the site: active, and part of the monthly releases (not a side quest). */
export function visibleProducts<T extends ProductLike>(products: T[]): T[] {
  return sortProducts(products.filter(p => p.active !== false && p.sideQuest !== true));
}

/** The Products page: monthly releases only, newest first. */
export const catalogueProducts = visibleProducts;

/** Side quest items (made on the side, not tied to a cause), newest first. */
export function sideQuestProducts<T extends ProductLike>(products: T[]): T[] {
  return sortProducts(products.filter(p => p.active !== false && p.sideQuest === true));
}

export function latestProducts<T extends ProductLike>(products: T[], n: number): T[] {
  return visibleProducts(products).slice(0, Math.max(0, n));
}

export function groupProductsByMonth<T extends ProductLike>(products: T[]): { month: string | null; products: T[] }[] {
  const groups: { month: string | null; products: T[] }[] = [];
  for (const p of sortProducts(products)) {
    const month = isMonth(p.releaseMonth) ? p.releaseMonth : null;
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.products.push(p);
    else groups.push({ month, products: [p] });
  }
  return groups;
}

export function productsForCause<T extends ProductLike>(products: T[], slug?: string): T[] {
  if (!slug) return [];
  return visibleProducts(products.filter(p => p.collection === slug));
}

export function effectivePrice(p: { price?: number; salePrice?: number }): number {
  const sale = Number(p.salePrice) || 0;
  return sale > 0 ? sale : Number(p.price) || 0;
}

/** Collections that are partner causes (have a startMonth), newest first. */
export function partnerCauses<T extends CauseLike>(causes: T[]): T[] {
  return causes
    .filter(c => isMonth(c.startMonth))
    .sort((a, b) => (a.startMonth! < b.startMonth! ? 1 : a.startMonth! > b.startMonth! ? -1 : 0));
}

export function currentCause<T extends CauseLike>(causes: T[], nowMonth = currentMonth()): T | null {
  const list = partnerCauses(causes);
  const covering = list.find(c => c.startMonth! <= nowMonth && (!isMonth(c.endMonth) || c.endMonth >= nowMonth));
  return covering ?? list[0] ?? null;
}

export function causePeriod(c: CauseLike): string {
  if (!isMonth(c.startMonth)) return "";
  if (!isMonth(c.endMonth)) return `From ${formatMonthShort(c.startMonth)}`;
  const [sy, si] = parts(c.startMonth);
  const [ey, ei] = parts(c.endMonth);
  if (sy === ey) return `${MONTHS[si].slice(0, 3)} – ${MONTHS[ei].slice(0, 3)} ${ey}`;
  return `${formatMonthShort(c.startMonth)} – ${formatMonthShort(c.endMonth)}`;
}

export function quarterLabel(month?: string): string {
  if (!isMonth(month)) return "";
  const [y, i] = parts(month);
  return `Q${Math.floor(i / 3) + 1} ${y}`;
}
