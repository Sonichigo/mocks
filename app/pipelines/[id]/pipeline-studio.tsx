"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, icons } from "../../icons";
import { useServices, type Service } from "../../store";
import TypeIcon from "../../type-icon";

const DEPLOY_TYPES: [string, string][] = [
  ["Kubernetes", "#326ce5"], ["Native Helm", "#0f1689"], ["Serverless Lambda", "#e0523e"], ["Secure Shell", "#e8d86a"], ["WinRM", "#4a4c63"],
  ["AWS Auto Scaling Group", "#e8833a"], ["Spot Elastigroup", "#7b4bf0"], ["AWS Lambda", "#e8833a"], ["AWS SAM", "#c7a27a"], ["Google Cloud Functions", "#4285f4"],
  ["Amazon ECS", "#e8833a"], ["Azure Web Apps", "#2f7fe0"], ["Tanzu Application Services", "#4aa89c"], ["Azure Function", "#f5c400"], ["Google Cloud Run", "#4285f4"],
  ["Google Managed Instance Group", "#e8833a"], ["Azure Container Apps", "#7b4bf0"],
];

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
  const [tab, setTab] = useState<(typeof STAGE_TABS)[number]>("Overview");
  const { services } = useServices();
  const apps = services.filter((x) => x.type !== "DBOps Service");
  const dbServices = services.filter((x) => x.type === "DBOps Service");
  const { environments } = useServices();
  const [appId, setAppId] = useState("deploy_app");
  const [multi, setMulti] = useState(true);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [parallel, setParallel] = useState(false);
  const [deployDbRaw, setDeployDb] = useState(true); // mandatory, on by default
  const [dbId, setDbId] = useState("");
  const [envId, setEnvId] = useState("");
  const [k8sId, setK8sId] = useState("");
  const [picked, setPicked] = useState<string[] | null>(null); // explicit infra selection (multiInfra mode)
  const [multiRaw, setMultiRaw] = useState(true);
  const [stageName, setStageName] = useState("Deploy DB and Application - Performance Issue");
  const [depType, setDepType] = useState("Kubernetes");
  const app = apps.find((a) => a.id === appId) ?? apps[0];
  // Associated schema services first; preselect the first associated one.
  const orderedDb = [...dbServices].sort((x, y) => Number(y.associatedService === app?.id) - Number(x.associatedService === app?.id));
  const dbService = dbServices.find((d) => d.id === dbId) ?? orderedDb[0];
  const associated = !!dbService && dbService.associatedService === app?.id;
  const hard = associated && dbService.hardDependency;
  const multiSvc = hard ? true : multi;
  const deployDb = hard ? true : multiSvc && deployDbRaw;
  const env = environments.find((e) => e.id === envId) ?? environments[0];
  const k8sInfras = env?.infras.filter((i) => i.kind === "Kubernetes") ?? [];
  const dbInfras = env?.infras.filter((i) => i.kind === "DB Instance" && (!i.schemaId || i.schemaId === dbService?.id)) ?? [];
  const k8s = k8sInfras.find((i) => i.id === k8sId) ?? k8sInfras[0];
  const multiInfra = hard ? true : multiRaw;
  // Defaults: the app's Kubernetes infra plus, when a DB service is deployed, the env's DB Instance (auto-added by the mapping).
  let ids = picked ?? [k8s?.id, deployDb ? dbInfras[0]?.id : undefined].filter((x): x is string => !!x);
  const autoAdded = hard && dbInfras.length > 0 && !ids.some((i) => dbInfras.some((d) => d.id === i));
  if (autoAdded) ids = [...ids, dbInfras[0].id];
  const chosen = multiInfra ? ids.map((i) => env?.infras.find((x) => x.id === i)).filter((x): x is NonNullable<typeof x> => !!x) : k8s ? [k8s] : [];
  const dbInfra = chosen.find((i) => i.kind === "DB Instance");
  const dbOk = deployDb && !!dbService && !!dbInfra;
  const idx = STAGE_TABS.indexOf(tab);
  const nav = (
    <div className="mt-10 flex gap-3">
      <button disabled={idx === 0} onClick={() => setTab(STAGE_TABS[idx - 1])} className="h-9 rounded border border-primary bg-white px-4 text-[14px] font-semibold text-primary disabled:opacity-50">‹ Back</button>
      <button disabled={(tab === "Service" || tab === "Environment") && multiSvc ? !dbOk : false} onClick={() => setTab(STAGE_TABS[Math.min(idx + 1, 4)])} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white disabled:opacity-50">Continue ›</button>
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
        <div className="mx-auto flex overflow-hidden rounded-full border border-[#4a4c63] text-[11px] font-bold"><span className="bg-[#2b2f3a] px-4 py-1 text-white">VISUAL</span><span className="px-4 py-1">YAML</span></div>
        <span className="rounded border border-[#cfe3f7] bg-[#f4faff] px-3 py-1 text-[12px]"><span className="text-primary">✓</span> <b>Validated</b> <span className="text-muted">19s ago</span></span>
        <div className="flex gap-2">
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
                <div className="mt-3 flex items-start justify-between">
                  <div>
                    <Label>{multiSvc ? "Select Services" : "Select Service"}</Label>
                    <span className="inline-flex h-10 w-[330px] items-center overflow-hidden rounded border border-border bg-white align-middle">
                      {multiSvc ? (
                        <select
                          value=""
                          onChange={(e) => { if (e.target.value) { setDbId(e.target.value); setDeployDb(true); } }}
                          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[14px] outline-none"
                        >
                          <option value="">{`PROJECT ${1 + (deployDb && dbService ? 1 : 0)} selected${deployDb ? "" : " — add DB service…"}`}</option>
                          {orderedDb.filter((d) => !(deployDb && d.id === dbService?.id)).map((d) => <option key={d.id} value={d.id}>{d.name} (Schema){d.associatedService === app?.id ? " · associated" : ""}</option>)}
                        </select>
                      ) : (
                        <select value={app?.id ?? ""} onChange={(e) => { setAppId(e.target.value); setDbId(""); }} className="h-full min-w-0 flex-1 bg-transparent px-3 text-[14px] outline-none">
                          {apps.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
                        </select>
                      )}
                      <span className="grid h-full w-9 place-items-center border-l border-border bg-[#eaf1fb] text-primary">📌</span>
                    </span>
                    <Link href="/" className="ml-5 text-[13px] font-semibold text-link">+ Add Service</Link>
                  </div>
                  <div className="text-right">
                    <Toggle label="Deploy multiple Services" on={multiSvc} onChange={(v) => !hard && setMulti(v)} />
                    {hard && <div className="mt-1 max-w-[320px] text-[11px] text-muted">Enabled — “{dbService?.name}” is a required dependency of “{app?.name}” and is added automatically.</div>}
                  </div>
                </div>
                <label className="mt-6 flex items-center gap-2 text-[14px]"><input type="checkbox" className="size-4" />Disable artifact in this stage</label>
                {multiSvc && <label className="mt-3 flex w-[330px] items-center gap-2 bg-[#f1f3f9] px-3 py-2 text-[13px]"><input type="checkbox" className="size-4" checked={parallel} onChange={(e) => setParallel(e.target.checked)} />Deploy Services in parallel?</label>}
                {multiSvc && parallel && deployDb && <div className="mt-2 text-[12px] text-[#b25e00]">Schema runs before the application, so these two are always deployed in order.</div>}

                {[
                  app && { svc: app, key: "app", removable: false },
                  multiSvc && deployDb && dbService && { svc: dbService, key: "db", removable: !hard },
                ].filter((x): x is { svc: Service; key: string; removable: boolean } => !!x).map(({ svc, key, removable }) => {
                  const isSchema = svc.type === "DBOps Service";
                  const shown = open[key] ?? isSchema;
                  return (
                    <div key={key} className="mt-4 rounded bg-white px-6 py-5 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
                      <div className="flex items-center gap-3">
                        <TypeIcon type={svc.type} className="size-7" />
                        <div className="flex-1">
                          <div className="text-[16px]"><Link href={`/services/${svc.id}`} className="text-link">{svc.name}</Link>{isSchema && <span className="ml-3 rounded bg-[#e3f5ee] px-2 py-0.5 text-[10px] font-semibold text-[#0b8a6a]">Schema</span>}{isSchema && hard && <span className="ml-2 rounded bg-[#fdeee4] px-2 py-0.5 text-[10px] font-semibold text-[#b25e00]">Required</span>}</div>
                          <div className="text-[12px] text-muted">Id: {svc.id}{isSchema && ` · ${svc.migrationType}`}</div>
                        </div>
                        <span className="text-muted">✎</span>
                        <button disabled={key === "app" || !removable} title={key === "db" && !removable ? "Required by the schema dependency" : "Remove"} onClick={() => setDeployDb(false)} className="ml-5 text-muted disabled:opacity-30">🗑</button>
                      </div>
                      <button onClick={() => setOpen({ ...open, [key]: !shown })} className="mx-auto mt-2 block text-[13px] font-semibold text-link">{shown ? "⌃ Hide Service inputs" : "⌄ Show Service inputs"}</button>
                      {shown && (
                        <div className="mt-3 border-t border-border pt-5">
                          <div className="text-[15px] font-semibold">Service inputs</div>
                          <div className="mt-4 text-[13px] font-medium">{isSchema ? "Schema File (artifact)" : "Primary Artifact"} <span className="text-link">ⓘ</span></div>
                          {isSchema ? (
                            <div className="mt-1 flex max-w-[700px] flex-col gap-1">
                              {(svc.changelogs.length ? svc.changelogs : [svc.schemaFile || "<+input>"]).map((c, i) => <div key={i} className="h-10 rounded border border-border bg-[#f6f7fb] px-3 text-[14px] leading-10 text-[#22222a]">{c}</div>)}
                              <div className="mt-1 text-[12px] text-muted">Contexts: {svc.changeContext || "none (all changesets)"} · edit on the service Configuration tab</div>
                            </div>
                          ) : (
                            <div className="mt-1 flex h-10 max-w-[700px] items-center rounded border border-border bg-[#f6f7fb] px-3 text-[14px] text-muted">&lt;+input&gt;<span className="ml-auto text-[#6938ef]">Σx</span></div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {multiSvc && !deployDb && <div className="mt-4 text-[13px] text-muted">No DB service in this stage. {dbServices.length === 0 ? <Link href="/" className="font-semibold text-link">+ Add DBOps Service</Link> : "Pick one from Select Services."}</div>}
                {deployDb && dbService && !associated && <div className="mt-3 text-[12px] text-[#b25e00]">⚠ “{dbService.name}” is not associated with “{app?.name}”. Associate it on the service Configuration tab.</div>}
                {!multiSvc && <div className="mt-3 text-[12px] text-muted">Single-service mode: no schema is applied in this stage. Turn on “Deploy multiple Services” to include a DB service.</div>}
                <div className="mt-8 flex items-center gap-2 text-[18px] font-semibold">Failure Strategy <span className="grid size-7 place-items-center rounded bg-[#eaf1fb] text-[12px] text-primary">📌</span><span className="text-[14px] text-primary">⌄</span></div>
                {nav}
              </div>
            </div>
          ) : tab === "Environment" ? (
            <div className="bg-[#f6f9fd] px-8 py-8">
              <div className="max-w-[1100px]">
                <h3 className="text-[18px] font-semibold">Configuration <span className="text-primary">⌃</span></h3>
                <div className="flex items-start justify-between">
                  <div>
                    <Label>{multiInfra ? "Specify Environments" : "Specify Environment"}</Label>
                    <SelectBox value={env?.id ?? ""} onChange={(v) => { setEnvId(v); setK8sId(""); setPicked(null); }} options={environments.map((e) => ({ value: e.id, label: `${e.name} (${e.id})` }))} />
                    <Link href="/environments" className="ml-5 text-[13px] font-semibold text-link">+ New Environment</Link>
                  </div>
                  <div className="pt-4 text-right">
                    <Toggle label="Deploy to multiple Environments or Infrastructures" on={multiInfra} onChange={(v) => !hard && setMultiRaw(v)} />
                    {hard && <div className="mt-1 text-[11px] text-muted">Enabled — “{dbService?.name}” is a required dependency, so its DB Instance is deployed alongside.</div>}
                  </div>
                </div>
                {env && <PlainCard name={env.name} id={env.id} />}
                <label className="mt-4 flex items-center gap-2 text-[13px]"><input type="checkbox" className="size-4" />Provision your target infrastructure dynamically during the execution of your Pipeline</label>
                <hr className="my-5 border-border" />

                {!multiInfra ? (
                  <>
                    <Label>Specify Infrastructure</Label>
                    <SelectBox value={k8s?.id ?? ""} onChange={setK8sId} options={k8sInfras.map((i) => ({ value: i.id, label: i.name }))} />
                    {env && <Link href={`/environments/${env.id}`} className="ml-5 text-[13px] font-semibold text-link">+ New Infrastructure</Link>}
                    {k8s && <PlainCard name={k8s.name} id={k8s.id} />}
                    {deployDb && <div className="mt-3 text-[12px] text-[#b25e00]">DB service is on for this stage — enable “Deploy to multiple Environments or Infrastructures” and add a DB Instance.</div>}
                  </>
                ) : (
                  <>
                    <div className="text-[15px] font-semibold">Infrastructures</div>
                    <Label>Specify Infrastructures</Label>
                    <span className="inline-flex h-10 w-[330px] items-center overflow-hidden rounded border border-border bg-white align-middle">
                      <select
                        value=""
                        onChange={(e) => e.target.value && setPicked([...ids, e.target.value])}
                        className="h-full min-w-0 flex-1 bg-transparent px-3 text-[14px] outline-none"
                      >
                        <option value="">{`PROJECT ${chosen.length} selected — add…`}</option>
                        {(env?.infras ?? []).filter((i) => !ids.includes(i.id)).map((i) => <option key={i.id} value={i.id}>{i.name} ({i.kind})</option>)}
                      </select>
                      <span className="grid h-full w-9 place-items-center border-l border-border bg-[#eaf1fb] text-primary">📌</span>
                    </span>
                    <span className="mx-4 text-[14px] font-semibold text-muted">OR</span>
                    <label className="inline-flex items-center gap-2 text-[13px]"><input type="checkbox" className="size-4" checked={!!env && ids.length === env.infras.length} onChange={(e) => setPicked(e.target.checked ? (env?.infras ?? []).map((i) => i.id) : [])} />All Infrastructures</label>
                    {env && <Link href={`/environments/${env.id}`} className="ml-5 text-[13px] font-semibold text-link">+ New Infrastructure</Link>}
                    {chosen.map((i) => {
                      const locked = hard && i.kind === "DB Instance";
                      return (
                        <div key={i.id} className="mt-3 flex items-center rounded bg-white px-5 py-4 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
                          <div className="flex-1">
                            <div className="text-[15px] text-link">{i.name} <span className="ml-2 rounded bg-[#eef0f6] px-1.5 py-0.5 text-[10px] text-[#4a4c63]">{i.kind}</span>{locked && <span className="ml-2 rounded bg-[#e3f5ee] px-1.5 py-0.5 text-[10px] text-[#0b8a6a]">{autoAdded || !picked ? "auto-added · " : ""}required by {dbService?.name}</span>}</div>
                            <div className="text-[12px] text-muted">Id: {i.id}</div>
                          </div>
                          <span className="text-muted">✎</span>
                          <button disabled={locked} title={locked ? "Required by the schema service" : "Remove"} onClick={() => setPicked(ids.filter((x) => x !== i.id))} className="ml-5 text-muted disabled:opacity-30">⊖</button>
                        </div>
                      );
                    })}
                    {deployDb && !dbInfra && (
                      <div className="mt-3 text-[12px] text-[#b25e00]">Add a DB Instance for “{dbService?.name}”{env && dbInfras.length === 0 && <> — none in this environment. <Link href={`/environments/${env.id}`} className="font-semibold text-link">+ New DB Instance</Link></>}.</div>
                    )}
                  </>
                )}
                <div className="mt-8 flex items-center gap-2 text-[18px] font-semibold">Failure Strategy <span className="text-[14px] text-primary">⌄</span></div>
                {nav}
              </div>
            </div>
          ) : (
            tab === "Overview" ? (
              <div className="bg-[#f6f9fd] px-8 py-8">
                <div className="max-w-[1100px]">
                  <h3 className="text-[18px] font-semibold">Stage Overview</h3>
                  <div className="mt-4 rounded bg-white p-8 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
                    <div className="flex max-w-[680px] items-center justify-between text-[14px] font-medium"><span>Stage Name <span className="text-link">ⓘ</span></span><span className="text-[13px] text-muted">Id <span className="text-link">ⓘ</span> : <span className="text-link">deploy_appli...</span></span></div>
                    <input value={stageName} onChange={(e) => setStageName(e.target.value)} className="mt-2 h-10 w-full max-w-[680px] rounded border border-border px-3 text-[14px] outline-none focus:border-primary-dark" />
                    <div className="mt-6 text-[14px] font-medium text-[#4a4c63]">Description (optional) <span className="text-muted">✎</span></div>
                    <div className="mt-4 text-[14px] font-medium text-[#4a4c63]">Tags (optional) <span className="text-muted">✎</span></div>
                  </div>
                  <div className="mt-5 rounded bg-white p-8 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
                    <div className="text-[16px] font-semibold">Deployment Type <span className="text-[13px] text-link">ⓘ</span></div>
                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-5">
                      {DEPLOY_TYPES.map(([n, c]) => (
                        <button key={n} onClick={() => setDepType(n)} className="w-[88px] text-center text-[13px] text-[#4a4c63]">
                          <span className={`relative mx-auto grid size-[56px] place-items-center overflow-hidden rounded bg-white shadow-sm ${depType === n ? "border border-primary bg-[#eaf3fd]" : ""}`}>
                            <span style={{ background: c }} className="size-7 rounded-full" />
                            {depType === n && <span className="absolute right-0 top-0 size-0 border-l-[20px] border-t-[20px] border-l-transparent border-t-primary"><span className="absolute -top-[20px] left-[6px] text-[10px] leading-[14px] text-white">✓</span></span>}
                          </span>
                          <span className="mt-2 block leading-tight">{n}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="mt-5 flex items-center gap-2 text-[14px]"><input type="checkbox" className="size-4" />GitOps <span className="text-link">ⓘ</span></label>
                  {nav}
                </div>
              </div>
            ) : (
              <div className="bg-[#f6f9fd] px-8 py-10 text-[14px] text-muted">{tab} configuration{nav}</div>
            )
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
