"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, icons } from "../icons";
import InfraModal from "../infra-modal";
import { slug, useServices, type MigrationType, type Service } from "../store";
import { Crumbs, fmtDate } from "./dbops-shell";

const inputCls = "h-9 w-full rounded border border-border bg-white px-3 text-[14px] outline-none focus:border-primary-dark disabled:bg-[#f3f3fa] disabled:text-muted";
const lbl = "mt-4 text-[13px] font-medium text-[#22222a]";
const CONNECT = [
  { k: "Connector", d: "Use standard Harness connector" },
  { k: "Harness Code", d: "Use Harness Code repository" },
  { k: "Custom Shell", d: "Use my own custom script" },
] as const;

/** Edit/Add Database Schema. A DB Schema is the DBOps view of a CD Service with deployment type Schema. */
export function SchemaModal({ schema, onClose }: { schema?: Service; onClose: () => void }) {
  const { services, environments, upsert, uniqueId } = useServices();
  const apps = services.filter((s) => s.type !== "DBOps Service");
  const instances = environments.flatMap((e) => e.infras.filter((i) => i.kind === "DB Instance" && (!i.schemaId || i.schemaId === schema?.id)));
  const [f, setF] = useState({
    name: schema?.name ?? "",
    migrationType: schema?.migrationType ?? ("Liquibase" as MigrationType),
    connectType: schema?.connectType ?? ("Connector" as Service["connectType"]),
    gitConnector: schema?.gitConnector ?? "",
    repo: schema?.repo ?? "",
    schemaFile: schema?.schemaFile ?? "",
    usePercona: schema?.usePercona ?? false,
    associatedService: schema?.associatedService ?? "",
    primaryInstance: schema?.primaryInstance ?? "",
    cpuLimit: schema?.cpuLimit ?? "",
    memoryLimit: schema?.memoryLimit ?? "",
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const [adv, setAdv] = useState(true);
  const valid = f.name.trim() && f.schemaFile.trim();
  const id = schema?.id ?? (f.name.trim() ? uniqueId(f.name) : "");

  const save = () => {
    const t = Date.now();
    const base: Service = schema ?? {
      id, name: "", description: "", type: "DBOps Service", source: "inline", configured: true, createdAt: t, modifiedAt: t,
      manifestId: "changelog", gitConnector: "", repo: "", schemaFile: "", changelogs: [], migrationType: "Liquibase", changeContext: "",
      associatedService: "", hardDependency: false, connectType: "Connector", usePercona: false, primaryInstance: "", cpuLimit: "", memoryLimit: "",
    };
    upsert({
      ...base, ...f, name: f.name.trim(), schemaFile: f.schemaFile.trim(),
      changelogs: [f.schemaFile.trim(), ...base.changelogs.slice(1)],
      hardDependency: f.associatedService ? base.hardDependency : false,
      modifiedAt: t,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#2b2f3a]/75" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="relative max-h-[92vh] w-[690px] overflow-y-auto rounded bg-white px-12 py-9">
        <button onClick={onClose} aria-label="Close" className="absolute right-6 top-6 text-muted"><Icon className="size-5">{icons.close}</Icon></button>
        <h2 className="text-[20px] font-semibold">{schema ? "Edit" : "New"} Database Schema</h2>
        <div className="mt-8 flex justify-between text-[13px] font-medium"><span>Name</span><span className="text-muted">Id : <span className="text-link">{id}</span></span></div>
        <input autoFocus value={f.name} onChange={(e) => set("name", e.target.value)} className={`${inputCls} mt-1`} />
        <div className={lbl + " text-muted"}>Migration Type</div>
        <select value={f.migrationType} onChange={(e) => set("migrationType", e.target.value as MigrationType)} className={`${inputCls} mt-1`}><option>Liquibase</option><option>Flyway</option></select>
        <div className={lbl}>How do you want to connect to your data schema?</div>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {CONNECT.map((c) => (
            <button key={c.k} onClick={() => set("connectType", c.k)} className={`rounded border px-3 py-3 text-left text-[12px] ${f.connectType === c.k ? "border-primary bg-[#eaf3fd] text-primary" : "border-border bg-[#f6f7fb] text-muted"}`}>
              <div className="text-[14px] font-semibold">{c.k}</div>{c.d}
            </button>
          ))}
        </div>
        <div className={lbl}>Connector</div>
        <input value={f.gitConnector} onChange={(e) => set("gitConnector", e.target.value)} className={`${inputCls} mt-1`} placeholder="e.g. inventory" />
        <div className={lbl}>Repository</div>
        <input value={f.repo} onChange={(e) => set("repo", e.target.value)} className={`${inputCls} mt-1`} />
        <div className={lbl}>Path to Schema File</div>
        <input value={f.schemaFile} onChange={(e) => set("schemaFile", e.target.value)} className={`${inputCls} mt-1`} placeholder="database/changelog-master.yaml" />
        <label className="mt-5 flex items-center gap-2 text-[13px]"><input type="checkbox" checked={f.usePercona} onChange={(e) => set("usePercona", e.target.checked)} />Use Percona Toolkit</label>
        <div className={lbl}>Associated Service (Optional) <span className="text-link">ⓘ</span></div>
        <select value={f.associatedService} onChange={(e) => set("associatedService", e.target.value)} className={`${inputCls} mt-1`}>
          <option value="">None</option>
          {apps.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        {f.associatedService && <div className="mt-1 text-[12px] text-muted">Syncs to CD: this schema is paired with “{services.find((s) => s.id === f.associatedService)?.name}” in pipelines{schema?.hardDependency ? " (required dependency)" : ""}.</div>}
        <div className={lbl}>Primary DB Instance (Optional)</div>
        <select value={f.primaryInstance} onChange={(e) => set("primaryInstance", e.target.value)} className={`${inputCls} mt-1`}>
          <option value="">None</option>
          {instances.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
        <button onClick={() => setAdv(!adv)} className="mt-6 text-[14px] font-semibold">Advanced Settings (Optional) <span className="text-primary">{adv ? "⌃" : "⌄"}</span></button>
        {adv && (
          <>
            <div className={lbl}>CPU Limit</div>
            <input value={f.cpuLimit} onChange={(e) => set("cpuLimit", e.target.value)} placeholder="e.g. 400m or 0.5" className={`${inputCls} mt-1`} />
            <div className={lbl}>Memory Limit</div>
            <input value={f.memoryLimit} onChange={(e) => set("memoryLimit", e.target.value)} placeholder="e.g. 512Mi" className={`${inputCls} mt-1`} />
          </>
        )}
        <div className="mt-6 flex gap-2">
          <button disabled={!valid} onClick={save} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white disabled:opacity-50">Save</button>
          <button onClick={onClose} className="h-9 rounded bg-[#f3f3fa] px-4 text-[14px] font-semibold text-[#4a4c63]">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function SchemasView() {
  const { services, environments, remove, upsertInfra } = useServices();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [modal, setModal] = useState<{ schema?: Service } | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [newInst, setNewInst] = useState<Service | null>(null);
  const schemas = services.filter((s) => s.type === "DBOps Service" && s.name.toLowerCase().includes(q.toLowerCase()));
  const count = (s: Service) => environments.reduce((n, e) => n + e.infras.filter((i) => i.kind === "DB Instance" && (!i.schemaId || i.schemaId === s.id)).length, 0);
  void slug;

  return (
    <>
      <Crumbs title="DB Schemas" />
      <div className="flex items-center justify-between border-b border-border/60 bg-white px-6 py-3">
        <button onClick={() => setModal({})} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white">Add New DB Schema</button>
        <div className="flex h-9 w-[220px] items-center gap-2 rounded border border-border px-3"><Icon className="size-4 text-muted">{icons.search}</Icon><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full text-[13px] outline-none" /></div>
      </div>
      <div className="px-6 py-5">
        <div className="text-[16px] font-semibold">Total: {schemas.length}</div>
        <div className="mt-6 grid grid-cols-[1.4fr_1.2fr_1fr_1fr_40px] px-4 text-[11px] font-semibold uppercase"><span>Database Schema</span><span>Associated Service (Optional)</span><span>DB Instances</span><span>Last Schema Update</span><span /></div>
        <div className="mt-2 flex flex-col gap-2">
          {schemas.map((s) => {
            const assoc = services.find((x) => x.id === s.associatedService);
            return (
              <div key={s.id} className="relative grid grid-cols-[1.4fr_1.2fr_1fr_1fr_40px] items-center rounded bg-white px-4 py-4 text-[14px] shadow-[0_1px_3px_rgba(40,41,61,0.1)]">
                <Link href={`/dbops/${s.id}`} className="text-[#4a4c63] hover:text-link">{s.name}</Link>
                <span>{assoc ? <Link href={`/services/${assoc.id}`} className="hover:text-link">{assoc.name}{s.hardDependency && <span className="ml-2 rounded bg-[#fdeee4] px-1.5 py-0.5 text-[10px] font-semibold text-[#b25e00]">Required</span>}</Link> : ""}</span>
                <span>{count(s)} <button onClick={() => setNewInst(s)} className="ml-2 text-link">+ New</button></span>
                <span>{fmtDate(s.modifiedAt)}</span>
                <button onClick={() => setMenu(menu === s.id ? null : s.id)} className="text-muted">⋮</button>
                {menu === s.id && (
                  <div className="absolute right-12 top-3 z-10 w-[190px] rounded bg-[#22252f] py-2 text-[13px] text-white shadow-lg">
                    <button onClick={() => { setMenu(null); setModal({ schema: s }); }} className="block w-full px-4 py-1.5 text-left hover:bg-white/10">Edit</button>
                    <button onClick={() => { setMenu(null); router.push(`/services/${s.id}`); }} className="block w-full px-4 py-1.5 text-left hover:bg-white/10">Open as CD Service</button>
                    <button onClick={() => { setMenu(null); if (window.confirm(`Delete schema "${s.name}"?`)) remove(s.id); }} className="block w-full px-4 py-1.5 text-left hover:bg-white/10">Delete</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-4 text-[12px]">{schemas.length} of {schemas.length}</div>
      </div>
      {modal && <SchemaModal schema={modal.schema} onClose={() => setModal(null)} />}
      {newInst && (
        <InfraModal environments={environments} kind="DB Instance" onClose={() => setNewInst(null)} onSave={(envId, infra) => { upsertInfra(envId, { ...infra, schemaId: newInst.id, updatedAt: Date.now() }); setNewInst(null); }} />
      )}
    </>
  );
}
