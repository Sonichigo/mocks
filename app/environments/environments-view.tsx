"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon, icons } from "../icons";
import { useServices, type Environment } from "../store";

export default function EnvironmentsView() {
  const { environments, addEnvironment } = useServices();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<Environment["type"]>("Production");

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background">
      <header className="border-b border-border/60 px-6 pb-3 pt-4">
        <div className="flex items-center gap-2 text-[13px] text-link">
          <span>Account: kurosakiichigo.songoku</span><span className="text-muted">›</span>
          <span>Organization: default</span><span className="text-muted">›</span><span>Project: DBMarlin</span>
        </div>
        <h1 className="mt-1 text-[22px] font-semibold">Environments</h1>
      </header>
      <div className="px-6 py-[18px]">
        <button onClick={() => setOpen(true)} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white hover:bg-primary-dark">+ New Environment</button>
      </div>
      <div className="px-[22px]">
        <div className="grid grid-cols-[1fr_200px_260px] px-[17px] pb-3 text-[11px] font-semibold uppercase"><span>Environment</span><span>Type</span><span>Infrastructure</span></div>
        <div className="flex flex-col gap-[9px]">
          {environments.map((e) => (
            <div key={e.id} onClick={() => router.push(`/environments/${e.id}`)} className="grid h-[78px] cursor-pointer grid-cols-[1fr_200px_260px] items-center rounded bg-white px-[17px] shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
              <div>
                <Link href={`/environments/${e.id}`} onClick={(ev) => ev.stopPropagation()} className="text-[15px] font-semibold text-link">{e.name}</Link>
                <div className="mt-1 text-[11px] text-muted">Id: {e.id}</div>
              </div>
              <div><span className="rounded-full bg-[#ece6ff] px-2.5 py-0.5 text-[11px] text-[#6938ef]">{e.type}</span></div>
              <div className="text-[13px] text-[#4a4c63]">
                {e.infras.filter((i) => i.kind === "Kubernetes").length} Kubernetes · {e.infras.filter((i) => i.kind === "DB Instance").length} DB Instance
              </div>
            </div>
          ))}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#2b2f3a]/75" onClick={() => setOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="relative w-[520px] rounded bg-white px-10 py-9">
            <button onClick={() => setOpen(false)} aria-label="Close" className="absolute right-6 top-6 text-muted"><Icon className="size-5">{icons.close}</Icon></button>
            <h2 className="text-[22px] font-semibold">New Environment</h2>
            <div className="mt-6 text-[13px] font-medium">Name</div>
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-9 w-full rounded border border-primary-dark px-2 text-[14px] outline-none" />
            <div className="mt-4 text-[13px] font-medium">Environment Type</div>
            <div className="mt-2 flex gap-3">
              {(["Production", "Pre-Production"] as const).map((t) => (
                <button key={t} onClick={() => setType(t)} className={`h-10 flex-1 rounded border text-[14px] font-semibold ${type === t ? "border-primary bg-[#eaf3fd] text-primary" : "border-border"}`}>{t}</button>
              ))}
            </div>
            <div className="mt-6 flex gap-2">
              <button disabled={!name.trim()} onClick={() => { const e = addEnvironment(name.trim(), type); setOpen(false); setName(""); router.push(`/environments/${e.id}`); }} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white disabled:opacity-50">Save</button>
              <button onClick={() => setOpen(false)} className="h-9 rounded bg-[#f3f3fa] px-4 text-[14px] font-semibold text-[#4a4c63]">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
