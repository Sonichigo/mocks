"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, icons } from "../../icons";
import TypeIcon from "../../type-icon";
import { CHANGESETS } from "../../changesets";
import { stateMeta, stateOf, type CsState } from "../../cs-state";
import ContextPicker from "../../context-picker";
import InstancesModal from "./instances-modal";
import InfraModal from "../../infra-modal";
import { useDbInstances, useServices, type Infra, type MigrationType, type Service } from "../../store";

const TABS = ["Summary", "Metrics", "Configuration", "Referenced by"] as const;
type Tab = (typeof TABS)[number];

const fmt = (t: number) =>
  new Date(t).toLocaleString("en-US", { month: "short", day: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function ServiceDetail({ id }: { id: string }) {
  const { services, hydrated } = useServices();
  const [tab, setTab] = useState<Tab>("Summary");
  const service = services.find((s) => s.id === id);
  const unconfigured = service?.configured === false;
  const tabNow: Tab = unconfigured ? "Configuration" : tab;

  if (!service) {
    return (
      <div className="flex-1 p-8 text-[14px]">
        {hydrated ? (
          <>
            Service “{id}” not found. <Link href="/" className="text-link">Back to Services</Link>
          </>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background">
      <header className="bg-[#eaf4fd] px-5 pb-3 pt-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-[12px] text-link">
              <span>Account: kurosakiichigo.songoku</span><span className="text-muted">›</span>
              <span>Organization: default</span><span className="text-muted">›</span>
              <span>Project: DBMarlin</span><span className="text-muted">›</span>
              <Link href="/">Services</Link>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <TypeIcon type={service.type} className="size-8" />
              <div>
                <div className="text-[14px] font-semibold text-[#0b0b0d]">{service.name}</div>
                <div className="text-[12px] text-muted">Id: {service.id}</div>
              </div>
              {!unconfigured && service.type !== "Kubernetes" && (
                <span className="ml-2 rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#4a4c63]">{service.type === "DBOps Service" ? "DBOps Service · Deployment Type: Schema" : service.type}</span>
              )}
            </div>
          </div>
          <div className="pt-6 text-[12px] text-[#22222a]">
            <div><b>Created</b>&nbsp;&nbsp;<span className="text-muted" suppressHydrationWarning>{fmt(service.createdAt)}</span></div>
            <div className="mt-1.5"><b>Last Updated</b>&nbsp;&nbsp;<span className="text-muted" suppressHydrationWarning>{fmt(service.modifiedAt)}</span></div>
          </div>
        </div>
      </header>

      <div className="sticky top-0 z-10 flex h-[41px] shrink-0 gap-6 border-b border-border/60 bg-white px-6 text-[14px]">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            disabled={unconfigured && t !== "Configuration"}
            className={`-mb-px border-b-2 px-1 disabled:opacity-40 ${tabNow === t ? "border-primary font-semibold text-[#0b0b0d]" : "border-transparent text-[#22222a]"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tabNow === "Summary" && <Summary service={service} />}
      {tabNow === "Metrics" && <Metrics service={service} />}
      {tabNow === "Configuration" && (unconfigured ? <FirstConfig key={service.id} service={service} /> : service.type === "DBOps Service" ? <DbConfig key={service.modifiedAt} service={service} /> : <AppConfig service={service} />)}
      {tabNow === "Referenced by" && <ReferencedBy service={service} />}
    </div>
  );
}

/* ---------------- Summary ---------------- */

const runs = [
  { id: 41, status: "SUCCESS", when: "2 hours ago", dur: "2m 19s" },
  { id: 40, status: "FAILED", when: "2 hours ago", dur: "1m 7s" },
  { id: 39, status: "FAILED", when: "2 hours ago", dur: "17s" },
  { id: 38, status: "FAILED", when: "1 day ago", dur: "2m 59s" },
];

function Summary({ service }: { service: Service }) {
  const isDb = service.type === "DBOps Service";
  const assoc = service.associatedService;
  const instances = useDbInstances(isDb ? service.id : assoc);
  const { services, environments } = useServices();
  const [detail, setDetail] = useState<number | null>(null);
  const [inst, setInst] = useState<{ focus?: string } | null>(null);
  // Combined CD + DBOps update: app service -> env/infra, schema service -> DB instance
  const appSvc = isDb ? services.find((x) => x.id === assoc) : service;
  const dbSvc = isDb ? service : services.find((x) => x.type === "DBOps Service" && x.associatedService === service.id);
  const env = environments[0];
  const k8s = env?.infras.find((i) => i.kind === "Kubernetes");
  const dbi = instances[0];
  const version = dbi ? (dbi.refType === "Git Tag" ? dbi.ref : "v1.0.1") : "";
  const pairs = (
    <>
      {appSvc && <div className="flex items-center gap-2"><span className="text-muted">⚙</span>{appSvc.name}<span className="text-muted">→</span>{env?.name ?? "production"}</div>}
      {dbSvc && <div className="mt-1 flex items-center gap-2"><Icon className="size-3.5 text-muted">{icons.database}</Icon>{dbSvc.name}<span className="text-muted">→</span>{dbi ? <button onClick={() => setInst({ focus: `${dbi.envId}/${dbi.id}` })} className="text-link underline">{dbi.name}</button> : "no DB instance"}</div>}
    </>
  );
  return (
    <div>
      <div className="flex items-center gap-2 bg-[#fdeee4] px-5 py-2 text-[13px]">
        <span className="size-3 rounded-full bg-orange-500" />3 Open tasks requiring your attention.
        <button className="ml-1 rounded border border-primary bg-white px-3 py-1 text-[13px] font-semibold text-primary">See Open Tasks</button>
      </div>
      <div className="px-5 py-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-semibold">{isDb ? "Schema Deployments" : "Service Deployments"}</h2>
          <div className="flex items-center gap-3 text-[13px]">
            <span className="rounded border border-border bg-white px-3 py-1.5">Prod, Pre-Prod</span>
            <span className="text-muted">View By</span>
            <span className="rounded border border-border bg-white px-3 py-1.5">{isDb ? "DB Instances" : "Environments"}</span>
            <button className="rounded border border-primary bg-white px-4 py-1.5 font-semibold text-primary">
              {isDb ? "View Schema History" : "View Instances and Rollback"}
            </button>
          </div>
        </div>
        <div className="mt-5 h-[200px] w-[330px] rounded bg-white p-4 text-[13px] shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
          <div className="text-[14px] text-muted">{isDb ? instances[0]?.name ?? "No DB instance" : "production"}</div>
          <div className="mt-2 text-[15px] font-medium">Project <span className="ml-1 rounded-full bg-[#ece6ff] px-2 py-0.5 text-[10px] text-[#6938ef]">Prod</span></div>
          <div className="mt-2">Last deployed 2 hours ago</div>
          <button onClick={() => setInst({})} className="mt-2 block text-[11px] text-link underline">{isDb ? `${instances.length} DB Instances` : "2 Instances"}</button>
          <div className="mt-5">{isDb ? `${service.migrationType} · ${service.schemaFile || "-"}` : "-"}</div>
          {assoc && isDb && <div className="mt-2 text-[12px] text-muted">App service: {assoc}</div>}
        </div>

        <div className="mt-6 flex items-center gap-2 text-[13px]">
          <div className="flex h-8 w-[180px] items-center gap-2 rounded border border-primary bg-white px-2"><Icon className="size-4">{icons.search}</Icon><span className="text-muted">Search</span></div>
          {["My Deployments", "Status", "Timeframe  Last 30 days", "Environments"].map((f) => (
            <span key={f} className="rounded border border-border bg-white px-3 py-1.5">{f}</span>
          ))}
          <button className="rounded border border-primary bg-white px-3 py-1.5 font-semibold text-primary">+ Add Filter</button>
        </div>
        <div className="mt-5 text-[14px] font-semibold">Total: {runs.length}</div>
        <div className="mt-4 grid grid-cols-[1.2fr_1fr_1.6fr_1.4fr_.7fr_.9fr] px-4 text-[11px] font-semibold uppercase">
          <span>Pipeline Name</span><span>Status</span><span>Trigger Summary</span><span>Update Summary</span><span>Duration</span><span>Timeout</span>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          {runs.map((r) => (
            <div key={r.id} className="grid grid-cols-[1.2fr_1fr_1.6fr_1.4fr_.7fr_.9fr] items-center rounded bg-white px-4 py-4 text-[12px] shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
              <div><Link href={`/executions/${r.id}`} className="text-[14px] font-semibold text-link">Reset Demo</Link><div className="text-muted">Execution Id: {r.id}</div></div>
              <div>
                <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${r.status === "SUCCESS" ? "bg-[#d8f5e2] text-[#1a7f3c]" : "bg-[#fde8e8] text-[#c0262d]"}`}>
                  {r.status === "SUCCESS" ? "✔ SUCCESS" : "▲ FAILED"}
                </span>
              </div>
              <div>This execution was triggered manually</div>
              <div>{pairs}<button onClick={() => setDetail(r.id)} className="mt-1 text-link">View Details</button></div>
              <div className="text-[11px]">{r.dur}</div>
              <div className="text-[11px]">1 month from now</div>
            </div>
          ))}
        </div>
      </div>
      {inst && <InstancesModal service={service} focus={inst.focus} onClose={() => setInst(null)} />}
      {detail !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#2b2f3a]/75" onClick={() => setDetail(null)}>
          <div onClick={(e) => e.stopPropagation()} className="relative w-[860px] max-w-[92vw] rounded bg-white p-7">
            <button onClick={() => setDetail(null)} aria-label="Close" className="absolute right-6 top-6 text-muted"><Icon className="size-5">{icons.close}</Icon></button>
            <h2 className="text-[22px] font-semibold">Update Summary</h2>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-[16px]">Reset Demo <span className="ml-1 font-medium">#{detail}</span></div>
              <Link href={`/executions/${detail}`} className="grid h-9 place-items-center rounded bg-primary px-4 text-[14px] font-semibold text-white">View Execution Details</Link>
            </div>
            {appSvc && (
              <div className="mt-5 rounded border border-border px-5 py-4 text-[14px]">
                <div className="flex items-center gap-3 font-semibold"><span className="text-muted">⚙</span>{appSvc.name}<span className="text-muted">→</span>{env?.name ?? "production"}<span className="rounded-full bg-[#ece6ff] px-2.5 py-0.5 text-[11px] text-[#6938ef]">{env?.type === "Pre-Production" ? "Pre-Prod" : "Prod"}</span></div>
                <div className="mt-1 text-[13px] text-[#22222a]">↳ Infrastructure: {k8s?.name ?? "Demo-GKE"}</div>
              </div>
            )}
            {dbSvc && (
              <div className="mt-3 rounded border border-border px-5 py-4 text-[14px]">
                <div className="flex items-center gap-3 font-semibold"><Icon className="size-4 text-muted">{icons.database}</Icon>{dbSvc.name}<span className="text-muted">→</span>{dbi ? <>{dbi.name}<span className="rounded bg-[#eaf3fd] px-2 py-0.5 text-[11px] font-medium text-primary">{version}</span></> : <span className="font-normal text-muted">no DB instance</span>}</div>
                <div className="mt-1 text-[13px] text-[#22222a]">↳ DB Connector: {dbi?.connector ?? "-"}{dbi && <span className="ml-4">Environment: {dbi.envName}</span>}</div>
                <div className="mt-1 text-[13px] text-[#22222a]">↳ Changelogs: {dbSvc.changelogs.length || 1} file(s){dbSvc.changeContext ? ` · contexts: ${dbSvc.changeContext}` : " · no context filter"}</div>
              </div>
            )}
            {!appSvc && !dbSvc && <div className="mt-5 text-[13px] text-muted">No linked services.</div>}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Metrics ---------------- */

const days = ["Nov 25", "Nov 26", "Nov 27", "Nov 28", "Nov 29", "Nov 30", "Dec 1"];

function Metrics({ service }: { service: Service }) {
  const db = service.type === "DBOps Service";
  const instances = useDbInstances(db ? service.id : undefined);
  const count = db ? instances.length : 2;
  if (db && instances.length === 0)
    return (
      <div className="flex flex-col gap-4 p-5">
        <DbMigration service={service} />
      </div>
    );

  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="rounded bg-white p-6 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
        <div className="flex gap-4">
          {[[db ? "Schema Deployments" : "Service Deployments", "4", ""], ["Failure Rate", "75", ""], [db ? "Migration Frequency" : "Deployment Frequency", "0.6", "/ Day"]].map(([l, v, u]) => (
            <div key={l} className="rounded bg-[#f6f7fb] px-3 py-2">
              <div className="text-[12px]">{l}</div>
              <div className="mt-1 flex items-baseline gap-2"><span className="text-[24px] font-semibold">{v}</span><span className="text-[11px]">{u}</span><span className="text-[10px] text-green-600">▲ N/A</span></div>
            </div>
          ))}
          <span className="ml-auto h-7 rounded border border-border px-3 text-[11px] leading-7">Last 7 days ▾</span>
        </div>
        <svg viewBox="0 0 1000 150" className="mt-6 w-full">
          {[20, 70, 120].map((y) => <line key={y} x1="30" x2="990" y1={y} y2={y} stroke="#e3e4ee" />)}
          {days.map((d, i) => <text key={d} x={80 + i * 140} y="145" fontSize="10" fill="#6b6d85" textAnchor="middle">{d}</text>)}
          <rect x="787" y="100" width="6" height="20" fill="#d9382c" />
          <rect x="927" y="55" width="6" height="45" fill="#d9382c" />
          <rect x="927" y="102" width="6" height="18" fill="#5fba46" />
        </svg>
        <div className="mt-2 flex justify-center gap-6 text-[11px]">
          <span><span className="mr-1 inline-block size-2.5 rounded-full bg-[#d9382c]" />Failed (3)</span>
          <span><span className="mr-1 inline-block size-2.5 rounded-full bg-[#5fba46]" />Success (1)</span>
        </div>
      </div>
      <div className="grid grid-cols-[1fr_1fr] gap-4 rounded bg-white p-6 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
        <div>
          <h3 className="text-[14px] font-semibold">{db ? "Active DB Instances" : "Active Service Instances"}</h3>
          <div className="mt-8 flex items-center gap-10">
            <div className="text-[44px] font-semibold">{count}</div>
            {db ? (
              instances.map((i, k) => (
                <div key={`${i.envId}/${i.id}`} className="text-center text-[11px]"><div className={`mx-auto size-[90px] rounded-full ${k % 2 ? "bg-[#8db4ee]" : "bg-[#3779dc]"}`} /><div className="mt-3">{i.name}</div></div>
              ))
            ) : (
              <>
                <div className="text-center text-[11px]"><div className="mx-auto size-[90px] rounded-full bg-[#3779dc]" /><div className="mt-3">Environment</div></div>
                <div className="text-center text-[11px]"><div className="mx-auto size-[90px] rounded-full bg-[#8db4ee]" /><div className="mt-3">Infrastructure</div></div>
              </>
            )}
          </div>
        </div>
        <div>
          <h3 className="text-[14px] font-semibold">Instance Count History</h3>
          <svg viewBox="0 0 500 150" className="mt-4 w-full">
            {[20, 70, 120].map((y) => <line key={y} x1="20" x2="490" y1={y} y2={y} stroke="#e3e4ee" />)}
            <polygon points={`400,120 480,${120 - (count / Math.max(count, 2)) * 100} 480,120`} fill="#b2d36f" />
            {days.map((d, i) => <text key={d} x={40 + i * 72} y="145" fontSize="9" fill="#6b6d85" textAnchor="middle">{d}</text>)}
          </svg>
        </div>
      </div>
      {db && <DbMigration service={service} />}
    </div>
  );
}

/* ---------------- Migration state (DBOps) ---------------- */

function Pager({ page, pages, onPage, total, size }: { page: number; pages: number; onPage: (p: number) => void; total: number; size: number }) {
  const from = total === 0 ? 0 : page * size + 1;
  return (
    <div className="relative mt-4 flex items-center px-2 text-[13px]">
      <span className="font-medium">({from} - {Math.min(total, (page + 1) * size)}) of {total}</span>
      <div className="absolute left-1/2 flex -translate-x-1/2 items-center overflow-hidden rounded-full bg-white shadow-[0_1px_4px_rgba(40,41,61,0.15)]">
        <button disabled={page === 0} onClick={() => onPage(page - 1)} className="h-8 px-4 text-muted disabled:opacity-50">← Prev</button>
        {Array.from({ length: pages }, (_, i) => (
          <button key={i} onClick={() => onPage(i)} className={`h-8 w-9 ${i === page ? "bg-primary font-semibold text-white" : "text-primary"}`}>{i + 1}</button>
        ))}
        <button disabled={page >= pages - 1} onClick={() => onPage(page + 1)} className="h-8 px-4 text-primary disabled:opacity-50">Next →</button>
      </div>
    </div>
  );
}

function DbMigration({ service }: { service: Service }) {
  const { environments, upsertInfra } = useServices();
  const [adding, setAdding] = useState(false);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string>("all"); // "all" or an instance id
  const [q, setQ] = useState("");
  const instances = useDbInstances(service.id);
  const inst = instances.find((i) => `${i.envId}/${i.id}` === selected); // undefined => all instances
  const SIZE = 10;

  const addInstance = (envId: string, i: Infra) => {
    upsertInfra(envId, i);
    setAdding(false);
  };
  const modal = adding && <InfraModal environments={environments} kind="DB Instance" onClose={() => setAdding(false)} onSave={addInstance} />;

  if (instances.length === 0) {
    return (
      <>
        <section className="grid place-items-center rounded bg-white px-6 py-14 text-center shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
          <Icon className="size-10 text-muted">{icons.database}</Icon>
          <div className="mt-3 text-[16px] font-semibold">No DB Instance configured</div>
          <p className="mt-1 max-w-md text-[13px] text-muted">Add a DB Instance (infrastructure under an environment) to see changeset state and execution history for this schema.</p>
          <button onClick={() => setAdding(true)} className="mt-5 h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white hover:bg-primary-dark">+ Add DB Instance</button>
        </section>
        {modal}
      </>
    );
  }

  const fmtDate = (i: number) =>
    new Date(Date.UTC(2026, 2, 31, 17, 21) - i * 86400000 * 0.6).toLocaleString("en-GB", {
      day: "2-digit", month: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC",
    });

  const matrixRows = CHANGESETS.slice(page * SIZE, (page + 1) * SIZE);
  const detailAll = inst ? CHANGESETS.map((c, i) => ({ c, i, st: stateOf(c, inst.name) })).filter((r) => r.st !== "none" && r.c.includes(q.toLowerCase())) : [];
  const detailRows = detailAll.slice(page * SIZE, (page + 1) * SIZE);
  const total = inst ? detailAll.length : CHANGESETS.length;

  return (
    <>
      <section className="rounded bg-white p-6 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
        <div className="flex items-center gap-3">
          <h3 className="text-[16px] font-semibold">Migration State{inst ? `: ${inst.name} (${inst.envName})` : ""}</h3>
          <div className="ml-auto flex h-9 items-center gap-2 rounded border border-border px-3 text-[12px]">
            <span className="font-semibold">DB Instance</span>
            <select value={selected} onChange={(e) => { setSelected(e.target.value); setPage(0); setQ(""); }} className="bg-transparent text-muted outline-none">
              <option value="all">All instances</option>
              {instances.map((i) => <option key={`${i.envId}/${i.id}`} value={`${i.envId}/${i.id}`}>{i.name} ({i.envName})</option>)}
            </select>
          </div>
          <button onClick={() => setAdding(true)} className="text-[13px] font-semibold text-link">+ Add DB Instance</button>
        </div>

        {!inst ? (
          <>
            <div className="mt-4 flex flex-wrap items-center gap-5 bg-[#eef6fd] px-4 py-3 text-[12px]">
              <b className="mr-auto text-[14px]">Total Changesets: {CHANGESETS.length}</b>
              {(Object.keys(stateMeta) as CsState[]).map((k) => (
                <span key={k} className="flex items-center gap-1.5">{stateMeta[k].node}{stateMeta[k].label}</span>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr className="text-left text-[11px] font-semibold uppercase">
                    <th className="w-[280px] border border-border/50 px-3 py-3">Changesets</th>
                    {instances.map((i) => <th key={`${i.envId}/${i.id}`} className="border border-border/50 px-3 py-3 text-center">{i.name}<div className="text-[10px] font-normal normal-case text-muted">{i.envName}</div></th>)}
                  </tr>
                </thead>
                <tbody>
                  {matrixRows.map((c) => (
                    <tr key={c} className="h-[52px]">
                      <td className="border border-border/50 px-3 font-medium">{c}</td>
                      {instances.map((i) => { const st = stateOf(c, i.name); return <td key={`${i.envId}/${i.id}`} title={stateMeta[st].label} className="border border-border/50 text-center">{stateMeta[st].node}</td>; })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="mt-4 flex h-9 w-[220px] items-center gap-2 rounded border border-border px-3 text-[13px]">
              <Icon className="size-4 text-muted">{icons.search}</Icon>
              <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search" className="w-full outline-none" />
            </div>
            <div className="mt-5 grid grid-cols-[1.4fr_1fr_1.6fr_1.1fr_.7fr_1fr_1fr] px-3 text-[11px] font-semibold uppercase">
              <span>Change ID</span><span>Author</span><span>Comment</span><span>Date Deployed</span><span>Label</span><span>Git Tag</span><span>Notes</span>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              {detailRows.length === 0 && <div className="px-3 py-6 text-[13px] text-muted">No executions found.</div>}
              {detailRows.map(({ c, i, st }) => (
                <div key={c} className="grid min-h-[56px] grid-cols-[1.4fr_1fr_1.6fr_1.1fr_.7fr_1fr_1fr] items-center rounded bg-white px-3 text-[13px] text-[#4a4c63] shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
                  <span className="pr-2">{c}</span>
                  <span>bbqbookkeeper</span>
                  <span className="truncate pr-2">{c.startsWith("good") ? "THE FIX: add functional indexes to existing data" : ""}</span>
                  <span>{fmtDate(i)}</span>
                  <span />
                  <span>{st === "tag" || c.startsWith("good") ? (inst.refType === "Git Tag" ? inst.ref : "v1.0.0") : ""}</span>
                  <span className="flex items-center gap-1.5">{stateMeta[st].node}{stateMeta[st].label.replace("Successfully ", "").replace("Deployed with tag", "Deployed")}</span>
                </div>
              ))}
            </div>
          </>
        )}
        <Pager page={page} pages={Math.max(1, Math.ceil(total / SIZE))} onPage={setPage} total={total} size={SIZE} />
      </section>
      {modal}
    </>
  );
}

/* ---------------- Configuration: application service ---------------- */

function Card({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="rounded bg-white p-6 shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-[14px] font-semibold text-[#22222a]">
          {title} <Icon className="size-3.5 text-link">{icons.info}</Icon>
        </h3>
        {right}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const inputCls = "h-9 w-full rounded border border-border bg-white px-3 text-[14px] outline-none focus:border-primary-dark";

function AppConfig({ service }: { service: Service }) {
  return (
    <div className="max-w-[940px] p-5">
      <h2 className="mb-3 text-[16px] font-semibold">Service Definition</h2>
      <div className="flex flex-col gap-3">
        <Card title="Deployment Type">
          <div className="grid size-[58px] place-items-center rounded border border-primary bg-[#eaf3fd]"><TypeIcon type={service.type} className="size-8" /></div>
          <div className="mt-1 text-[11px]">{service.type}</div>
        </Card>
        <Card title="Manifests">
          <div className="flex h-9 items-center gap-6 rounded border border-border px-3 text-[13px]"><span className="text-muted">ID</span><span>deploy_application</span><span className="text-muted">Store</span><span>Code</span></div>
          <div className="ml-7 mt-3 rounded border border-border px-3 py-2 text-[13px]"><span className="text-muted">Manifest Path</span> k8s/k8s-deploy-bad.yaml</div>
          <div className="mt-4 text-[13px] font-semibold text-link">+ Add Additional Override File</div>
        </Card>
        <Card title="Artifacts">
          <div className="flex gap-6 text-[13px] font-semibold text-link"><span>+ Add Artifact Source</span><span>+ Add Sidecar</span></div>
        </Card>
        <Card title="Config Files"><span className="text-[13px] font-semibold text-link">+ Add Config File</span></Card>
        <Card title="Service Hooks"><span className="text-[13px] font-semibold text-link">+ Add Service Hook</span></Card>
      </div>
    </div>
  );
}

/* ---------------- First-time configuration ---------------- */

function FirstConfig({ service }: { service: Service }) {
  const { upsert } = useServices();
  const [dt, setDt] = useState<"Kubernetes" | "Schema" | "AI Service" | null>(null);
  const types = [
    { k: "Kubernetes" as const, label: "Kubernetes", icon: <TypeIcon type="Kubernetes" className="size-8" /> },
    { k: "Schema" as const, label: "Schema", icon: <TypeIcon type="DBOps Service" className="size-8" /> },
    { k: "AI Service" as const, label: "AI Service", icon: <TypeIcon type="AI Service" className="size-8" /> },
  ];
  return (
    <div>
      <div className="max-w-[940px] p-5">
        <h2 className="mb-3 text-[16px] font-semibold">About the Service</h2>
        <Card title="Name">
          <div className="text-[14px] font-medium">{service.name} <span className="ml-3 text-[12px] text-muted">Id: {service.id}</span></div>
          <div className="mt-2 text-[12px] text-muted">{service.source === "inline" ? "Inline — stored in Harness" : "Remote — stored in your Git repository"}</div>
        </Card>
        <h2 className="mb-3 mt-6 text-[16px] font-semibold">Service Definition</h2>
        <Card title="Deployment Type">
          <p className="mb-4 text-[12px] text-muted">First-time setup: choose how this service is deployed. Pick <b>Schema</b> for a database change log.</p>
          <div className="flex gap-4">
            {types.map((t) => (
              <button key={t.k} onClick={() => setDt(t.k)} className="text-center">
                <span className={`grid size-[70px] place-items-center rounded border bg-white shadow-sm ${dt === t.k ? "border-primary ring-2 ring-primary/30" : "border-border"}`}>{t.icon}</span>
                <span className="mt-2 block text-[13px]">{t.label}</span>
              </button>
            ))}
          </div>
          {dt && dt !== "Schema" && (
            <button onClick={() => upsert({ ...service, type: dt === "AI Service" ? "AI Service" : "Kubernetes", configured: true, modifiedAt: Date.now() })} className="mt-5 h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white">Save</button>
          )}
        </Card>
      </div>
      {dt === "Schema" && <DbConfig key="first-db" first service={{ ...service, type: "DBOps Service" }} />}
    </div>
  );
}

/* ---------------- Configuration: DBOps (schema) service ---------------- */

function DbConfig({ service: stored, first }: { service: Service; first?: boolean }) {
  const service = { ...stored, changelogs: stored.changelogs.length ? stored.changelogs : [""] };
  const { services, upsert } = useServices();
  const dbInst = useDbInstances(stored.id);
  const [draft, setDraft] = useState<Service>(service);
  const ready = !first || (draft.gitConnector.trim() !== "" && (draft.changelogs[0] ?? "").trim() !== "");
  const dirty = (first || JSON.stringify(draft) !== JSON.stringify(service)) && ready;
  const set = <K extends keyof Service>(k: K, v: Service[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const apps = services.filter((s) => s.type !== "DBOps Service");
  const setLogs = (l: string[]) => setDraft((d) => ({ ...d, changelogs: l, schemaFile: l[0] ?? "" }));

  return (
    <div className="relative">
      <div className="sticky top-[41px] z-10 flex justify-end gap-2 border-b border-border/40 bg-white/90 px-5 py-2">
        <button disabled={!dirty} onClick={() => upsert({ ...draft, changelogs: draft.changelogs.filter((c) => c.trim()), configured: true, modifiedAt: Date.now() })} className="h-8 rounded bg-primary px-4 text-[13px] font-semibold text-white disabled:opacity-50">{first ? "Save & Finish" : "Save"}</button>
        <button disabled={!dirty || !!first} onClick={() => setDraft(service)} className="h-8 rounded border border-border bg-white px-4 text-[13px] font-semibold text-[#4a4c63] disabled:opacity-50">Discard</button>
      </div>
      <div className="max-w-[940px] p-5">
        {!first && <h2 className="mb-3 text-[16px] font-semibold">Service Definition</h2>}
        <div className="flex flex-col gap-3">
          {!first && (
            <Card title="Deployment Type">
              <div className="grid size-[58px] place-items-center rounded border border-primary bg-[#eaf3fd]"><TypeIcon type={service.type} className="size-8" /></div>
              <div className="mt-1 text-[11px]">Schema</div>
            </Card>
          )}

          <Card title="Migration Type">
            <div className="flex gap-3">
              {(["Liquibase", "Flyway"] as MigrationType[]).map((m) => (
                <button key={m} onClick={() => set("migrationType", m)} className={`h-12 w-[160px] rounded border text-[14px] font-semibold ${draft.migrationType === m ? "border-primary bg-[#eaf3fd] text-primary" : "border-border text-[#22222a]"}`}>{m}</button>
              ))}
            </div>
          </Card>

          <Card title="Manifests (Change Log)">
            <div className="mb-3 text-[12px] text-muted">{draft.changelogs.length} change log file(s) → {CHANGESETS.length} changesets · applied in order</div>
            <div className="grid grid-cols-2 gap-4 text-[13px] font-medium">
              <label>Manifest ID<input className={`${inputCls} mt-1`} value={draft.manifestId} onChange={(e) => set("manifestId", e.target.value)} /></label>
              <label>Git Connector<input className={`${inputCls} mt-1`} value={draft.gitConnector} onChange={(e) => set("gitConnector", e.target.value)} /></label>
              <label>Repository<input className={`${inputCls} mt-1`} value={draft.repo} onChange={(e) => set("repo", e.target.value)} /></label>
            </div>
            <div className="mt-4 text-[13px] font-medium">Changelogs</div>
            <div className="mt-1 flex flex-col gap-2">
              {draft.changelogs.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-5 text-[12px] text-muted">{i + 1}.</span>
                  <input className={inputCls} value={c} placeholder="db/changelog/changelog-master.yaml" onChange={(e) => setLogs(draft.changelogs.map((x, j) => (j === i ? e.target.value : x)))} />
                  <button disabled={i === 0} onClick={() => setLogs(draft.changelogs.map((x, j, a) => (j === i - 1 ? a[i] : j === i ? a[i - 1] : x)))} className="text-[13px] text-link disabled:opacity-30" title="Move up">↑</button>
                  <button disabled={draft.changelogs.length <= 1} onClick={() => setLogs(draft.changelogs.filter((_, j) => j !== i))} className="text-[13px] text-[#c0392b] disabled:opacity-30">Remove</button>
                </div>
              ))}
            </div>
            <button onClick={() => setLogs([...draft.changelogs, ""])} className="mt-3 text-[13px] font-semibold text-link">+ Add Changelog</button>
          </Card>

          <Card title="Change Selection (Contexts)">
            <p className="mb-3 text-[12px] text-muted">The change log holds many changesets, each tagged with contexts. Pick contexts to use as the default filter; the pipeline&apos;s Apply Schema step can override it.</p>
            <ContextPicker value={draft.changeContext} onChange={(v) => set("changeContext", v)} />
          </Card>

          <Card title="Application Dependency">
            <select className={inputCls} value={draft.associatedService} onChange={(e) => set("associatedService", e.target.value)}>
              <option value="">No application (standalone schema)</option>
              {apps.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            {draft.associatedService && (
              <div className="mt-3 flex flex-col gap-2 text-[13px]">
                <label className="flex items-start gap-2"><input type="radio" className="mt-0.5" checked={draft.hardDependency} onChange={() => set("hardDependency", true)} /><span><b>Required</b> — the app cannot deploy without this schema; the DB step is mandatory in the pipeline.</span></label>
                <label className="flex items-start gap-2"><input type="radio" className="mt-0.5" checked={!draft.hardDependency} onChange={() => set("hardDependency", false)} /><span><b>Optional</b> — preselected in the pipeline but can be skipped.</span></label>
              </div>
            )}
          </Card>

          <Card title="Target Infrastructure">
            <p className="text-[13px] text-muted">
              The target DB is not part of the service. It is chosen in the pipeline as <b>Infrastructure (kind: DB Instance)</b> under an Environment. The same instances are managed as DB Instances in Database DevOps.{" "}
              <Link href="/environments" className="font-semibold text-link">Manage in Environments</Link> · <Link href={`/dbops/${stored.id}`} className="font-semibold text-link">Open in Database DevOps</Link>
            </p>
            {dbInst.length > 0 && (
              <table className="mt-3 w-full text-[12px]">
                <thead><tr className="text-left text-[11px] uppercase"><th className="py-1">DB Instance</th><th>Environment</th><th>Release name (last tag)</th></tr></thead>
                <tbody>{dbInst.map((i) => <tr key={`${i.envId}/${i.id}`} className="border-t border-border/50"><td className="py-1.5">{i.name}{stored.primaryInstance === i.id && <span className="ml-2 rounded bg-[#e3f5ee] px-1.5 py-0.5 text-[10px] font-semibold text-[#0b8a6a]">Primary</span>}</td><td>{i.envName}</td><td>{i.lastTag ?? "-"}</td></tr>)}</tbody>
              </table>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Referenced by ---------------- */

function ReferencedBy({ service }: { service: Service }) {
  const { services } = useServices();
  const rows: { name: string; type: string; created: string }[] = [
    { name: "Reset Demo", type: "Pipelines", created: "Dec 01, 2026 10:31 am" },
    { name: "Deploy New Releases", type: "Pipelines", created: "Nov 12, 2026 08:58 pm" },
    { name: "Deploy Initial Application - App Deployment", type: "Pipelines", created: "May 12, 2026 10:15 pm" },
    { name: "Jesse - Demo", type: "Pipelines", created: "Apr 29, 2026 10:54 am" },
  ];
  // Application service <-> schema service associations
  services
    .filter((s) => (service.type === "DBOps Service" ? s.id === service.associatedService : s.associatedService === service.id))
    .forEach((s) => rows.unshift({ name: s.name, type: s.type === "DBOps Service" ? "DB Schema Service" : "Service", created: fmt(s.createdAt) }));

  return (
    <div className="p-5">
      <div className="grid grid-cols-[2fr_1fr_1.2fr_1fr] px-4 pb-3 text-[11px] font-semibold uppercase"><span>Entity</span><span>Details</span><span>Created</span><span>Scope</span></div>
      <div className="flex flex-col gap-2">
        {rows.map((r) => (
          <div key={r.name} className="grid grid-cols-[2fr_1fr_1.2fr_1fr] items-center rounded bg-white px-4 py-3 text-[13px] shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
            <div><div className="text-link">{r.name}</div><div className="text-muted">Type: {r.type}</div></div>
            <div />
            <div className="text-[#22222a]" suppressHydrationWarning>{r.created}</div>
            <div><div className="text-link">DBMarlin</div><div className="text-muted">Type: Project</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
