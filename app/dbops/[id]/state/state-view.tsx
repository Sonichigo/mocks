"use client";

import { useState } from "react";
import { Icon, icons } from "../../../icons";
import { CHANGESETS, contextsOf, matching, parseCtx } from "../../../changesets";
import { stateMeta, stateOf } from "../../../cs-state";
import { useDbInstances, useServices } from "../../../store";
import { Crumbs, fmtDate } from "../../dbops-shell";

export default function StateView({ id, initial }: { id: string; initial?: string }) {
  const { services, hydrated } = useServices();
  const schema = services.find((s) => s.id === id);
  const list = useDbInstances(id);
  const [sel, setSel] = useState(initial ?? "");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  if (!schema) return <div className="p-6 text-muted">{hydrated ? "Schema not found." : ""}</div>;
  const inst = list.find((i) => `${i.envId}/${i.id}` === sel) ?? list[0];
  if (!inst) return (<><Crumbs schema={schema.name} title="Migration State" /><div className="p-6 text-[13px] text-muted">No DB instance yet — add one under DB Instances.</div></>);

  // Instance context filters which changesets apply to it (same contexts as the CD service's Change Selection)
  const mine = matching(parseCtx(inst.context));
  const rows = mine.map((c) => ({ c, st: stateOf(c, inst.name) })).filter((x) => x.st !== "none" && x.c.toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const slice = rows.slice(page * size, page * size + size);
  const when = fmtDate(inst.updatedAt ?? Date.now());

  return (
    <>
      <Crumbs schema={schema.name} instance={inst.id} title={`Migration State: ${inst.name}`} />
      <div className="flex items-center justify-between border-b border-border/60 bg-white px-6 py-3">
        <div className="flex h-9 w-[220px] items-center gap-2 rounded border border-border px-3"><Icon className="size-4 text-muted">{icons.search}</Icon><input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search" className="w-full text-[13px] outline-none" /></div>
        <label className="flex items-center gap-2 rounded border border-border px-3 py-1.5 text-[13px]">DB Instance |
          <select value={`${inst.envId}/${inst.id}`} onChange={(e) => { setSel(e.target.value); setPage(0); }} className="bg-transparent text-muted outline-none">
            {list.map((i) => <option key={`${i.envId}/${i.id}`} value={`${i.envId}/${i.id}`}>{i.id}</option>)}
          </select>
        </label>
      </div>
      <div className="px-6 py-5">
        <div className="mb-3 text-[12px] text-muted">Environment: <b>{inst.envName}</b> · Connector: <b>{inst.connector}</b> · Context: <b>{inst.context || "all"}</b> · Last tag applied: <b>{inst.lastTag ?? "-"}</b></div>
        <div className="grid grid-cols-[1.2fr_.9fr_1.6fr_1fr_.8fr_.7fr_1.2fr] px-4 text-[11px] font-semibold uppercase"><span>Change ID</span><span>Author</span><span>Comment</span><span>Date Deployed</span><span>Label</span><span>Git Tag</span><span>Notes</span></div>
        <div className="mt-2 flex flex-col gap-2">
          {slice.map(({ c, st }) => {
            const ctx = contextsOf(c);
            return (
              <div key={c} className="grid grid-cols-[1.2fr_.9fr_1.6fr_1fr_.8fr_.7fr_1.2fr] items-center rounded bg-white px-4 py-4 text-[13px] shadow-[0_1px_3px_rgba(40,41,61,0.1)]">
                <span className="truncate pr-2" title={c}>{c}</span><span className="truncate">bbqbookkeeper</span><span className="truncate pr-2 text-muted">{ctx.includes("perf") ? "Index / performance change" : ""}</span><span>{when}</span>
                <span>{ctx[0] && <span className="rounded border border-border px-1.5 py-0.5 text-[11px] text-primary">{ctx[0]}</span>}{ctx.length > 1 && <span className="ml-1 text-[11px] text-muted">+{ctx.length - 1}</span>}</span>
                <span>{st === "tag" ? inst.lastTag ?? "" : ""}</span>
                <span className="flex items-center gap-1.5">{stateMeta[st].node}{stateMeta[st].label}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-between text-[12px]">
          <span>({rows.length ? page * size + 1 : 0} - {Math.min(rows.length, page * size + size)}) of {rows.length}</span>
          <span className="flex items-center gap-1">
            <button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded border border-border px-3 py-1 disabled:opacity-40">← Prev</button>
            {Array.from({ length: pages }, (_, n) => <button key={n} onClick={() => setPage(n)} className={`rounded px-3 py-1 ${n === page ? "bg-primary text-white" : "border border-border text-link"}`}>{n + 1}</button>)}
            <button disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className="rounded border border-border px-3 py-1 disabled:opacity-40">Next →</button>
          </span>
          <span>Show <select value={size} onChange={(e) => { setSize(+e.target.value); setPage(0); }} className="mx-1 rounded border border-border px-1 py-0.5">{[10, 20, 50].map((n) => <option key={n}>{n}</option>)}</select> per page</span>
        </div>
      </div>
    </>
  );
}
