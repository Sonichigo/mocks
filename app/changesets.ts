// Mock change log: one changelog holds many changesets, each tagged with contexts (Liquibase contexts / labels).
const BASE = [
  "create-idx-lower-location-suppliers", "dbmarlin-perf-idx-lower-inventory-name", "dbmarlin-perf-idx-lower-inventory-location",
  "dbmarlin-perf-idx-lower-supplier-location", "create-idx-suppliers-item", "create-idx-suppliers-location",
  "create-idx-suppliers-location-trgm", "add-idx-lower-item-suppliers", "state-1-create-tables", "state-2-reseed-locations",
  "state-3-drop-constraints", "bad-1-drop-indexes", "bad-2-seed-inventory", "bad-3-bulk-inventory", "bad-4-seed-suppliers",
  "bad-5-bulk-suppliers", "good-1-create-indexes",
];
export const CHANGESETS = Array.from({ length: 34 }, (_, i) => (i < BASE.length ? BASE[i] : `${BASE[i % BASE.length]}-v2`));

export const contextsOf = (cs: string): string[] =>
  cs.startsWith("bad") ? ["bad"] : cs.startsWith("good") ? ["good", "perf"] : cs.startsWith("state") ? ["state"] : ["perf"];

export const ALL_CONTEXTS = ["good", "bad", "perf", "state"];

export const parseCtx = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

/** Empty selection = no filter (all changesets deploy). */
export const matching = (selected: string[]) =>
  CHANGESETS.filter((c) => selected.length === 0 || contextsOf(c).some((x) => selected.includes(x)));
