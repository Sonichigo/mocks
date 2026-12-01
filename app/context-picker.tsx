"use client";

import { ALL_CONTEXTS, CHANGESETS, contextsOf, matching, parseCtx } from "./changesets";

/** Context chips used as a changeset filter; shows which changesets of the changelog would be applied. */
export default function ContextPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const sel = parseCtx(value);
  const hit = matching(sel);
  const toggle = (c: string) => onChange((sel.includes(c) ? sel.filter((x) => x !== c) : [...sel, c]).join(","));
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {ALL_CONTEXTS.map((c) => (
          <button key={c} onClick={() => toggle(c)} className={`rounded-full border px-3 py-1 text-[12px] font-semibold ${sel.includes(c) ? "border-primary bg-[#eaf3fd] text-primary" : "border-border text-[#4a4c63]"}`}>
            {c} <span className="font-normal text-muted">({CHANGESETS.filter((x) => contextsOf(x).includes(c)).length})</span>
          </button>
        ))}
        {sel.length > 0 && <button onClick={() => onChange("")} className="text-[12px] font-semibold text-link">Clear</button>}
      </div>
      <div className="mt-3 text-[12px] text-muted">
        Filter: <code className="rounded bg-[#f3f3fa] px-1">{sel.length ? `contexts = ${sel.join(" OR ")}` : "none (all changesets)"}</code> → <b className="text-[#22222a]">{hit.length} of {CHANGESETS.length}</b> changesets will be applied
      </div>
      <div className="mt-2 max-h-[140px] overflow-y-auto rounded border border-border/60 text-[12px]">
        {hit.map((c) => (
          <div key={c} className="flex items-center justify-between border-b border-border/40 px-3 py-1 last:border-0">
            <span>{c}</span><span className="text-muted">{contextsOf(c).join(", ")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
