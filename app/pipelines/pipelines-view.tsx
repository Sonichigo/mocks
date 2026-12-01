"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon, icons } from "../icons";
import { useServices } from "../store";

const RECENT = ["#b9bdc9", "ok", "ok", "bad", "bad", "bad", "bad", "bad", "ok"];
const color = (s: string) => (s === "ok" ? "bg-[#5fba46]" : s === "bad" ? "bg-[#fbd4d0] text-[#d9382c]" : "bg-[#dfe1e9]");

const dateFmt = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric", timeZone: "UTC" });

export default function PipelinesView() {
  const { pipelines, addPipeline } = useServices();
  const router = useRouter();
  const [modal, setModal] = useState<"create" | "ai" | null>(null);
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [q, setQ] = useState("");

  const visible = pipelines.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const close = () => { setModal(null); setName(""); setPrompt(""); };
  const create = (n: string) => {
    const p = addPipeline(n.trim());
    close();
    router.push(`/pipelines/${p.id}`);
  };
  const aiName = prompt.trim().split(/\s+/).slice(0, 4).join(" ");

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background">
      <header className="border-b border-border/60 px-6 pb-3 pt-4">
        <div className="flex items-center gap-2 text-[13px] text-link">
          <span>Account: kurosakiichigo.songoku</span><span className="text-muted">›</span>
          <span>Organization: default</span><span className="text-muted">›</span>
          <span>Project: DBMarlin</span>
        </div>
        <h1 className="mt-1 text-[22px] font-semibold text-[#0b0b0d]">Pipelines</h1>
      </header>

      <div className="flex items-center gap-4 px-6 py-[18px]">
        <button onClick={() => setModal("ai")} className="h-9 rounded border border-[#d86ad6] bg-white px-4 text-[14px] font-semibold text-[#c150c9]">
          Create with AI <span className="ml-1 rounded-sm border border-[#7c6ad6] px-[3px] text-[9px] text-[#7c6ad6]">AI</span>
        </button>
        <div className="flex h-9 items-center overflow-hidden rounded bg-primary text-[14px] font-semibold text-white">
          <button onClick={() => setModal("create")} className="h-full px-4 hover:bg-primary-dark">+ Create a Pipeline</button>
          <span className="h-5 w-px bg-white/80" />
          <span className="grid h-full w-8 place-items-center"><Icon className="size-4">{icons.chevDown}</Icon></span>
        </div>
        <span className="flex h-9 w-[172px] items-center justify-between rounded border border-border bg-[#f3f3fa] px-3 text-[13px] text-muted">Select Repository<Icon className="size-4">{icons.chevDown}</Icon></span>
        <div className="ml-auto flex h-9 w-[238px] items-center gap-2 rounded border border-primary bg-white px-3 text-[13px]">
          <Icon className="size-4 text-muted">{icons.search}</Icon>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full bg-transparent outline-none" />
        </div>
      </div>

      <div className="px-[22px]">
        <div className="px-[17px] pb-2 text-[14px] font-semibold">Total: {visible.length}</div>
        <div className="grid grid-cols-[480px_200px_1fr_1fr_160px_40px] px-[17px] pb-3 pt-4 text-[11px] font-semibold uppercase">
          <span>Pipeline Name</span><span>Code Source</span><span>Recent Executions</span><span>Last Execution</span><span>Last Modified</span><span />
        </div>
        <div className="flex flex-col gap-[9px]">
          {visible.map((p) => (
            <div key={p.id} onClick={() => router.push(`/pipelines/${p.id}`)} className="grid h-[78px] cursor-pointer grid-cols-[480px_200px_1fr_1fr_160px_40px] items-center rounded bg-white px-[17px] shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
              <div>
                <Link href={`/pipelines/${p.id}`} onClick={(e) => e.stopPropagation()} className="text-[15px] font-semibold text-link">{p.name}</Link>
                <div className="mt-1 text-[11px] text-muted">Id: {p.id}</div>
              </div>
              <div><span className="inline-flex h-[26px] items-center gap-1.5 rounded bg-[#eef0f6] px-3 text-[11px] text-[#4a4c63]"><Icon className="size-3">{icons.database}</Icon>Inline</span></div>
              <div className="flex gap-1">
                {p.seeded ? RECENT.map((s, i) => <span key={i} className={`grid size-[17px] place-items-center rounded-sm text-[9px] ${color(s)}`}>{s === "bad" ? "▲" : ""}</span>) : <span className="text-[12px] text-muted">No executions</span>}
              </div>
              <div className="text-[13px]">
                {p.seeded ? <><div>Animesh Pathak</div><div className="text-[11px] text-muted">3 hours ago</div></> : <span className="text-muted">This pipeline never ran</span>}
              </div>
              <div className="text-[13px]" suppressHydrationWarning>{dateFmt(p.modifiedAt)}</div>
              <span className="text-[#4a4c63]">⋮</span>
            </div>
          ))}
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#2b2f3a]/75" onClick={close}>
          <div onClick={(e) => e.stopPropagation()} className="relative w-[560px] rounded bg-white px-10 py-9">
            <button onClick={close} aria-label="Close" className="absolute right-6 top-6 text-muted"><Icon className="size-5">{icons.close}</Icon></button>
            {modal === "create" ? (
              <>
                <h2 className="text-[22px] font-semibold">Create new Pipeline</h2>
                <div className="mt-6 text-[13px] font-medium">Name</div>
                <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-9 w-full rounded border border-primary-dark px-2 text-[14px] outline-none" />
                <div className="mt-6 flex gap-2">
                  <button disabled={!name.trim()} onClick={() => create(name)} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white disabled:opacity-50">Start</button>
                  <button onClick={close} className="h-9 rounded bg-[#f3f3fa] px-4 text-[14px] font-semibold text-[#4a4c63]">Cancel</button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-[22px] font-semibold text-[#c150c9]">Create Pipeline with AI</h2>
                <div className="mt-6 text-[13px] font-medium">Describe the pipeline you want</div>
                <textarea autoFocus value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} placeholder="e.g. Deploy DB schema then the application to production, with rollback on failure" className="mt-1 w-full rounded border border-border p-2 text-[14px] outline-none focus:border-primary-dark" />
                <div className="mt-1 text-[11px] text-muted">Mock: creates an empty pipeline named from your description.</div>
                <div className="mt-5 flex gap-2">
                  <button disabled={!prompt.trim()} onClick={() => create(aiName)} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white disabled:opacity-50">Generate</button>
                  <button onClick={close} className="h-9 rounded bg-[#f3f3fa] px-4 text-[14px] font-semibold text-[#4a4c63]">Cancel</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
