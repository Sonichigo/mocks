"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, icons } from "../icons";
import InfraModal from "../infra-modal";
import { useDbInstances, useServices, type DbInstanceRef } from "../store";
import { Crumbs, fmtDate } from "./dbops-shell";

export default function InstancesView({ id }: { id: string }) {
  const { services, environments, upsertInfra, removeInfra, upsert, hydrated } = useServices();
  const schema = services.find((s) => s.id === id);
  const list = useDbInstances(id);
  const [q, setQ] = useState("");
  const [modal, setModal] = useState<{ inst?: DbInstanceRef } | null>(null);
  const [menu, setMenu] = useState<string | null>(null);

  if (!schema) return <div className="p-6 text-muted">{hydrated ? "Schema not found." : ""}</div>;
  const rows = list.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <Crumbs schema={schema.name} title="Database Instances" />
      <div className="flex items-center justify-between border-b border-border/60 bg-white px-6 py-3">
        <button onClick={() => setModal({})} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white">Add New DB Instance</button>
        <div className="flex h-9 w-[220px] items-center gap-2 rounded border border-border px-3"><Icon className="size-4 text-muted">{icons.search}</Icon><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full text-[13px] outline-none" /></div>
      </div>
      <div className="px-6 py-5">
        <div className="grid grid-cols-[1.3fr_.8fr_1fr_1fr_1fr_40px] px-4 text-[11px] font-semibold uppercase"><span>DB Instance</span><span>Last Tag Applied</span><span>Environment (CD)</span><span>Git Ref</span><span>Last Updated</span><span /></div>
        <div className="mt-2 flex flex-col gap-2">
          {rows.length === 0 && <div className="rounded bg-white px-4 py-6 text-[13px] text-muted">No DB instances for this schema yet.</div>}
          {rows.map((i) => (
            <div key={`${i.envId}/${i.id}`} className="relative grid grid-cols-[1.3fr_.8fr_1fr_1fr_1fr_40px] items-center rounded bg-white px-4 py-4 text-[14px] shadow-[0_1px_3px_rgba(40,41,61,0.1)]">
              <Link href={`/dbops/${id}/state?instance=${i.envId}/${i.id}`} className="text-[#4a4c63] hover:text-link">{i.name}{schema.primaryInstance === i.id && <span className="ml-2 rounded bg-[#e3f5ee] px-1.5 py-0.5 text-[10px] font-semibold text-[#0b8a6a]">Primary</span>}</Link>
              <span>{i.lastTag ?? "-"}</span>
              <Link href={`/environments/${i.envId}`} className="hover:text-link">{i.envName}</Link>
              <span className="truncate text-[13px] text-muted">{i.refType.replace("Git ", "")}: {i.ref || "-"}</span>
              <span>{i.updatedAt ? fmtDate(i.updatedAt) : "-"}</span>
              <button onClick={() => setMenu(menu === `${i.envId}/${i.id}` ? null : `${i.envId}/${i.id}`)} className="text-muted">⋮</button>
              {menu === `${i.envId}/${i.id}` && (
                <div className="absolute right-12 top-3 z-10 w-[170px] rounded bg-[#22252f] py-2 text-[13px] text-white shadow-lg">
                  <button onClick={() => { setMenu(null); setModal({ inst: i }); }} className="block w-full px-4 py-1.5 text-left hover:bg-white/10">Edit</button>
                  <button onClick={() => { setMenu(null); upsert({ ...schema, primaryInstance: i.id }); }} className="block w-full px-4 py-1.5 text-left hover:bg-white/10">Make primary</button>
                  <button onClick={() => { setMenu(null); if (window.confirm(`Delete DB instance "${i.name}"?`)) removeInfra(i.envId, i.id); }} className="block w-full px-4 py-1.5 text-left hover:bg-white/10">Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 text-[12px]">{rows.length} of {rows.length}</div>
      </div>
      {modal && (
        <InfraModal
          environments={environments}
          envId={modal.inst?.envId}
          kind="DB Instance"
          infra={modal.inst}
          onClose={() => setModal(null)}
          onSave={(envId, infra) => { upsertInfra(envId, { ...infra, schemaId: id, lastTag: modal.inst?.lastTag, updatedAt: Date.now() }); setModal(null); }}
        />
      )}
    </>
  );
}
