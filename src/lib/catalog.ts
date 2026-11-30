import { uid } from "./defaults";
import type { CatalogItem, Line } from "./types";

export function searchCatalog(items: CatalogItem[], query: string, limit = 6) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return items.slice(0, limit);
  return items
    .map((item) => {
      const name = item.name.toLowerCase();
      const haystack = `${name} ${item.spec} ${item.make} ${item.hsn}`.toLowerCase();
      if (!words.every((w) => haystack.includes(w))) return null;
      const score = name.startsWith(words[0]) ? 0 : name.includes(words[0]) ? 1 : 2;
      return { item, score };
    })
    .filter((r): r is { item: CatalogItem; score: number } => r !== null)
    .sort((a, b) => a.score - b.score || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map((r) => r.item);
}

export function lineFromItem(item: CatalogItem, qty = 1): Line {
  return {
    id: uid(),
    name: item.name,
    spec: item.spec,
    make: item.make,
    hsn: item.hsn,
    qty,
    unit: item.unit,
    rate: Number(item.rate),
  };
}
