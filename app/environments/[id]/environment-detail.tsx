"use client";

import Link from "next/link";
import { useState } from "react";
import InfraModal from "../../infra-modal";
import { Icon, K8s, icons } from "../../icons";
import { useServices, type Infra } from "../../store";

export default function EnvironmentDetail({ id }: { id: string }) {
  const { environments, hydrated, upsertInfra, removeInfra } = useServices();
  const env = environments.find((e) => e.id === id);
  const [modal, setModal] = useState<{ infra?: Infra } | null>(null);

  if (!env) return <div className="flex-1 p-8 text-[14px]">{hydrated && <>Environment “{id}” not found. <Link href="/environments" className="text-link">Back</Link></>}</div>;

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background">
      <header className="bg-[#eaf4fd] px-5 pb-3 pt-4">
        <div className="flex items-center gap-2 text-[12px] text-link">
          <span>Project: DBMarlin</span><span className="text-muted">›</span><Link href="/environments">Environments</Link>
        </div>
        <div className="mt-3 text-[16px] font-semibold">{env.name}</div>
        <div className="text-[12px] text-muted">Id: {env.id} · {env.type}</div>
      </header>
      <div className="flex h-[41px] gap-6 border-b border-border/60 bg-white px-6 text-[14px]">
        <span className="-mb-px border-b-2 border-primary px-1 pt-2.5 font-semibold">Infrastructure Definitions</span>
      </div>
      <div className="p-5">
        <button onClick={() => setModal({})} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white">+ New Infrastructure</button>
        <div className="mt-5 flex flex-col gap-2">
          {env.infras.length === 0 && <div className="text-[13px] text-muted">No infrastructure defined.</div>}
          {env.infras.map((i) => (
            <div key={i.id} className="flex items-center gap-4 rounded bg-white px-5 py-4 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
              {i.kind === "Kubernetes" ? <K8s className="size-6" /> : <Icon className="size-6 text-[#0b8a6a]">{icons.database}</Icon>}
              <div className="flex-1">
                <div className="text-[15px] text-link">{i.name}</div>
                <div className="text-[12px] text-muted">Id: {i.id}</div>
              </div>
              <span className="rounded bg-[#eef0f6] px-2 py-0.5 text-[11px]">{i.kind}</span>
              <div className="w-[320px] text-[12px] text-[#4a4c63]">
                {i.connector}
                {i.kind === "DB Instance" ? ` · ${i.refType}: ${i.ref}${i.context ? ` · context: ${i.context}` : ""}` : ` · ns: ${i.namespace}`}
              </div>
              <button onClick={() => setModal({ infra: i })} className="text-[13px] text-link">Edit</button>
              <button onClick={() => window.confirm(`Delete "${i.name}"?`) && removeInfra(env.id, i.id)} className="text-[13px] text-[#c0392b]">Delete</button>
            </div>
          ))}
        </div>
      </div>
      {modal && <InfraModal environments={environments} envId={env.id} infra={modal.infra} onClose={() => setModal(null)} onSave={(e, i) => { upsertInfra(e, i); setModal(null); }} />}
    </div>
  );
}
