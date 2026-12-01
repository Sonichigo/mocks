"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, icons } from "../../icons";
import { useServices, type Service } from "../../store";
import TypeIcon from "../../type-icon";

const STAGE_TABS = ["Overview", "Service", "Environment", "Execution", "Advanced"] as const;

function Dot() {
  return <span className="size-2.5 rounded-full border-2 border-[#4aa3f0] bg-white" />;
}
function Line({ w = 60, dashed }: { w?: number; dashed?: boolean }) {
  return <span style={{ width: w }} className={`h-0 border-t-2 ${dashed ? "border-dashed border-[#9aa3b8]" : "border-[#4aa3f0]"}`} />;
}
function Start() {
  return <span className="grid size-8 place-items-center rounded-full border border-border bg-white text-[#5fba46]">▶</span>;
}
function End() {
  return <span className="grid size-8 place-items-center rounded-full border border-border bg-white text-[#6b6d85]">■</span>;
}
function Node({ label, children, tone = "white" }: { label: string; children: React.ReactNode; tone?: "white" | "blue" }) {
  return (
    <div className="flex w-[120px] flex-col items-center gap-2 text-center text-[13px] text-[#4a4c63]">
      <div className={`grid size-[70px] place-items-center rounded-lg border ${tone === "blue" ? "border-primary bg-primary text-white" : "border-border bg-white shadow-sm"}`}>{children}</div>
      {label}
    </div>
  );
}
function AddBox({ label }: { label: string }) {
  return (
    <div className="flex w-[110px] flex-col items-center gap-2 text-[13px] text-[#4a4c63]">
      <div className="grid size-[60px] place-items-center rounded border-2 border-dashed border-[#9aa3b8] bg-white text-[22px] text-[#6b6d85]">+</div>
      {label}
    </div>
  );
}

export default function PipelineStudio({ id }: { id: string }) {
  const { pipelines, hydrated } = useServices();
  const p = pipelines.find((x) => x.id === id);
  const [stageOpen, setStageOpen] = useState(false);
  const [tab, setTab] = useState<(typeof STAGE_TABS)[number]>("Service");
  const { services } = useServices();
  const apps = services.filter((x) => x.type !== "DBOps Service");
  const dbServices = services.filter((x) => x.type === "DBOps Service");
  const { environments } = useServices();
  const [appId, setAppId] = useState("deploy_app");
  const [multi, setMulti] = useState(false);
  const [deployDbRaw, setDeployDb] = useState(true); // mandatory, on by default
  const [dbId, setDbId] = useState("");
  const [envId, setEnvId] = useState("");
  const [k8sId, setK8sId] = useState("");
  const [dbInfraId, setDbInfraId] = useState("");
  const app = apps.find((a) => a.id === appId) ?? apps[0];
  // Associated schema services first; preselect the first associated one.
  const orderedDb = [...dbServices].sort((x, y) => Number(y.associatedService === app?.id) - Number(x.associatedService === app?.id));
  const dbService = dbServices.find((d) => d.id === dbId) ?? orderedDb[0];
  const associated = !!dbService && dbService.associatedService === app?.id;
  const hard = associated && dbService.hardDependency;
  const deployDb = hard ? true : deployDbRaw;
  const env = environments.find((e) => e.id === envId) ?? environments[0];
  const k8sInfras = env?.infras.filter((i) => i.kind === "Kubernetes") ?? [];
  const dbInfras = env?.infras.filter((i) => i.kind === "DB Instance") ?? [];
  const k8s = k8sInfras.find((i) => i.id === k8sId) ?? k8sInfras[0];
  const dbInfra = dbInfras.find((i) => i.id === dbInfraId) ?? dbInfras[0];
  const dbOk = deployDb && !!dbService && !!dbInfra;
  const idx = STAGE_TABS.indexOf(tab);
  const nav = (
    <div className="mt-10 flex gap-3">
      <button disabled={idx === 0} onClick={() => setTab(STAGE_TABS[idx - 1])} className="h-9 rounded border border-primary bg-white px-4 text-[14px] font-semibold text-primary disabled:opacity-50">‹ Back</button>
      <button disabled={tab === "Service" || tab === "Environment" ? !dbOk : false} onClick={() => setTab(STAGE_TABS[Math.min(idx + 1, 4)])} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white disabled:opacity-50">Continue ›</button>
    </div>
  );

  if (!p) {
    return <div className="flex-1 p-8 text-[14px]">{hydrated && <>Pipeline “{id}” not found. <Link href="/pipelines" className="text-link">Back to Pipelines</Link></>}</div>;
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-[#fafbfd]">
      <header className="flex items-center gap-3 border-b border-border/60 bg-white px-6 py-3">
        <Link href="/pipelines" className="text-link">‹ Pipelines</Link>
        <span className="text-[16px] font-semibold">{p.name}</span>
        <span className="text-[12px] text-muted">Id: {p.id}</span>
        <div className="ml-auto flex gap-2">
          <button className="h-8 rounded bg-primary px-4 text-[13px] font-semibold text-white">Save</button>
          <button className="h-8 rounded border border-primary bg-white px-4 text-[13px] font-semibold text-primary">Run</button>
        </div>
      </header>

      <div className="bg-[radial-gradient(#d8dce8_1px,transparent_1px)] [background-size:16px_16px]">
        <div className="flex items-center gap-0 px-8 py-16">
          <Start /><Line w={30} /><Dot />
          {p.seeded ? (
            <>
              <Line w={14} />
              <button onClick={() => setStageOpen(true)} className="flex flex-col items-center gap-2 text-[13px] text-[#4a4c63]">
                <span className={`grid h-[52px] w-[100px] place-items-center rounded-lg bg-primary text-white shadow ${stageOpen ? "ring-2 ring-primary/40" : ""}`}>
                  <Icon className="size-6">{icons.executions}</Icon>
                </span>
                <span className="w-[140px]">Deploy DB and Application -...</span>
              </button>
              <Dot /><Line w={50} /><Dot />
            </>
          ) : (
            <Line w={50} />
          )}
          <AddBox label="Add Stage" /><Dot /><Line w={30} /><End />
        </div>
      </div>

      {stageOpen && p.seeded && (
        <div className="border-t border-border bg-white">
          <div className="flex gap-10 border-b border-border px-8 text-[14px]">
            {STAGE_TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`-mb-px flex items-center gap-2 border-b-2 py-3 ${tab === t ? "border-primary font-semibold" : "border-transparent"}`}>
                <span className="text-[#2e9e4f]">✓</span>{t}
              </button>
            ))}
          </div>
          {tab === "Execution" ? (
            <div className="bg-[radial-gradient(#d8dce8_1px,transparent_1px)] px-8 py-14 [background-size:16px_16px]">
              <div className="relative inline-block rounded border border-dashed border-[#4aa3f0] px-4 pb-6 pt-2">
                <div className="mb-3 flex items-center gap-2 text-[13px] text-[#4a4c63]"><span className="text-primary">−</span>Deploy db</div>
                <div className="flex items-center">
                  <Dot /><Line w={20} dashed />
                  <Node label="Apply Database Schema"><Icon className="size-8 text-[#4a4c63]">{icons.database}</Icon></Node>
                  <Line w={30} dashed />
                  <Node label="Deploy Application"><span className="text-[28px] text-primary">⟳</span></Node>
                  <Line w={30} />
                  <Node label="DBSchemaRollback_1"><Icon className="size-8 text-[#4a4c63]">{icons.database}</Icon></Node>
                  <Dot />
                </div>
              </div>
              <span className="ml-0 inline-flex translate-y-[-20px] items-center">
                <Line w={50} dashed /><AddBox label="Add Step" /><Dot /><Line w={30} /><End />
              </span>
            </div>
          ) : tab === "Service" ? (
            <div className="bg-[#f6f9fd] px-8 py-8">
              <div className="max-w-[1100px]">
                <h3 className="text-[18px] font-semibold">Configuration <span className="text-primary">⌃</span></h3>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <Label>Select Service</Label>
                    <SelectBox value={appId} onChange={(v) => { setAppId(v); setDbId(""); }} options={apps.map((a) => ({ value: a.id, label: `${a.name} (${a.id})` }))} />
                    <Link href="/" className="ml-5 text-[13px] font-semibold text-link">+ Add Service</Link>
                  </div>
                  <Toggle label="Deploy multiple Services" on={multi} onChange={setMulti} />
                </div>
                <label className="mt-6 flex items-center gap-2 text-[14px]"><input type="checkbox" className="size-4" />Disable artifact in this stage</label>
                {app && <EntityCard svc={app} />}

                <div className="mt-8 border-t border-border pt-6">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[15px] font-semibold">DB Service <span className="text-[#d9382c]">*</span></h4>
                    <Toggle label="Deploy DB Service" on={deployDb} onChange={(v) => !hard && setDeployDb(v)} />
                  </div>
                  {hard && <div className="mt-2 text-[12px] text-muted">Hard dependency: “{dbService.name}” is required for “{app?.name}” and cannot be skipped.</div>}
                  {dbService && !associated && <div className="mt-2 text-[12px] text-[#b25e00]">⚠ “{dbService.name}” is not associated with “{app?.name}”. Associate it on the service Configuration tab.</div>}
                  {!deployDb && <div className="mt-2 text-[12px] text-[#d9382c]">DB Service is mandatory for this pipeline — enable it to continue.</div>}
                  {deployDb && (
                    dbServices.length === 0 ? (
                      <div className="mt-3 text-[13px] text-muted">No DBOps services yet. <Link href="/" className="font-semibold text-link">+ Add DBOps Service</Link></div>
                    ) : (
                      <>
                        <div className="mt-3">
                          <Label>Select DB Service</Label>
                          <SelectBox value={dbService?.id ?? ""} onChange={setDbId} options={orderedDb.map((d) => ({ value: d.id, label: `${d.name} (${d.id})${d.associatedService === app?.id ? " · associated" : ""}` }))} />
                        </div>
                        {dbService && <EntityCard svc={dbService} extra={`${dbService.migrationType} · ${dbService.schemaFile || "-"}${dbService.associatedService ? ` · app: ${dbService.associatedService}` : ""} · deployment type: Schema`} />}
                      </>
                    )
                  )}
                </div>
                <div className="mt-8 flex items-center gap-2 text-[18px] font-semibold">Failure Strategy <span className="grid size-7 place-items-center rounded bg-[#eaf1fb] text-[12px] text-primary">📌</span><span className="text-[14px] text-primary">⌄</span></div>
                {nav}
              </div>
            </div>
          ) : tab === "Environment" ? (
            <div className="bg-[#f6f9fd] px-8 py-8">
              <div className="max-w-[1100px]">
                <h3 className="text-[18px] font-semibold">Configuration <span className="text-primary">⌃</span></h3>
                <Label>Specify Environment</Label>
                <SelectBox value={env?.id ?? ""} onChange={(v) => { setEnvId(v); setK8sId(""); setDbInfraId(""); }} options={environments.map((e) => ({ value: e.id, label: `${e.name} (${e.id})` }))} />
                <Link href="/environments" className="ml-5 text-[13px] font-semibold text-link">+ New Environment</Link>
                {env && <PlainCard name={env.name} id={env.id} extra={env.type} />}
                <label className="mt-4 flex items-center gap-2 text-[13px]"><input type="checkbox" className="size-4" />Provision your target infrastructure dynamically during the execution of your Pipeline</label>
                <hr className="my-5 border-border" />

                <Label>Specify Infrastructure</Label>
                <SelectBox value={k8s?.id ?? ""} onChange={setK8sId} options={k8sInfras.map((i) => ({ value: i.id, label: `${i.name} (Kubernetes)` }))} />
                {env && <Link href={`/environments/${env.id}`} className="ml-5 text-[13px] font-semibold text-link">+ New Infrastructure</Link>}
                {k8s && <PlainCard name={k8s.name} id={k8s.id} extra={`${k8s.connector} · ns: ${k8s.namespace}`} />}

                {deployDb && (
                  <div className="mt-6 border-t border-border pt-5">
                    <Label>Specify Infrastructure — DB Instance <span className="text-[#d9382c]">*</span></Label>
                    {dbInfra ? (
                      <>
                        <SelectBox value={dbInfra.id} onChange={setDbInfraId} options={dbInfras.map((i) => ({ value: i.id, label: `${i.name} (DB Instance)` }))} />
                        <Link href={`/environments/${env!.id}`} className="ml-5 text-[13px] font-semibold text-link">+ New Infrastructure</Link>
                        <PlainCard name={dbInfra.name} id={dbInfra.id} extra={`${dbInfra.connector} · ${dbInfra.refType}: ${dbInfra.ref}${dbInfra.context ? ` · context: ${dbInfra.context}` : ""}`} />
                      </>
                    ) : (
                      <div className="mt-2 text-[13px] text-muted">
                        No DB Instance infrastructure in environment “{env?.name}”.{" "}
                        {env && <Link href={`/environments/${env.id}`} className="font-semibold text-link">+ New Infrastructure (DB Instance)</Link>}
                      </div>
                    )}
                  </div>
                )}
                <div className="mt-8 flex items-center gap-2 text-[18px] font-semibold">Failure Strategy <span className="text-[14px] text-primary">⌄</span></div>
                {nav}
              </div>
            </div>
          ) : (
            <div className="bg-[#f6f9fd] px-8 py-10 text-[14px] text-muted">{tab} configuration{nav}</div>
          )}
        </div>
      )}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-1 mt-4 text-[13px] font-medium text-[#22222a]">{children}</div>;
}

function SelectBox({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <span className="inline-flex h-10 w-[330px] items-center overflow-hidden rounded border border-border bg-white align-middle">
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-full min-w-0 flex-1 bg-transparent px-3 text-[14px] outline-none">
        {options.length === 0 && <option value="">- Select -</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <span className="mr-1 rounded border border-border px-2 py-0.5 text-[11px] text-[#22222a]">PROJECT</span>
      <span className="grid h-full w-9 place-items-center border-l border-border bg-[#eaf1fb] text-primary">📌</span>
    </span>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px]">
      <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className={`relative h-[18px] w-[30px] rounded-full ${on ? "bg-primary" : "bg-[#d5d7e3]"}`}>
        <span className={`absolute top-0.5 size-[14px] rounded-full bg-white transition-all ${on ? "left-[14px]" : "left-0.5"}`} />
      </button>
      {label}
    </label>
  );
}

function PlainCard({ name, id, extra }: { name: string; id: string; extra?: string }) {
  return (
    <div className="mt-4 flex items-center rounded bg-white px-5 py-5 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
      <div className="flex-1"><div className="text-[15px] text-link">{name}</div><div className="text-[12px] text-muted">Id: {id}</div>{extra && <div className="mt-1 text-[12px] text-muted">{extra}</div>}</div>
      <span className="text-muted">✎</span><span className="ml-5 text-muted">⊖</span>
    </div>
  );
}

function EntityCard({ svc, extra }: { svc: Service; extra?: string }) {
  return (
    <div className="mt-4 flex items-center gap-3 rounded bg-white px-5 py-4 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
      <TypeIcon type={svc.type} className="size-6" />
      <div className="flex-1"><Link href={`/services/${svc.id}`} className="text-[14px] text-link">{svc.name}</Link><div className="text-[12px] text-muted">Id: {svc.id}</div>{extra && <div className="mt-0.5 text-[12px] text-muted">{extra}</div>}</div>
      <span className="text-muted">✎</span><span className="ml-5 text-muted">🗑</span>
    </div>
  );
}
