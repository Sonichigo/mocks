"use client";

import Link from "next/link";
import { useState } from "react";
import { CHANGESETS } from "../../changesets";
import { stateMeta, stateOf } from "../../cs-state";
import { Icon, icons } from "../../icons";
import { useDbInstances, useServices, type Service } from "../../store";

type Plan = { name: string; kind: string; from: string; to: string };
const tagOf = (i?: { lastTag?: string; ref?: string }) => i?.lastTag || (i?.ref && /^v?\d/.test(i.ref) ? i.ref : "v1.0.1");
const prevTag = (t: string) => {
  const m = t.match(/^(v?)(\d+)\.(\d+)\.(\d+)$/);
  return m ? (+m[4] > 0 ? `${m[1]}${m[2]}.${m[3]}.${+m[4] - 1}` : +m[3] > 0 ? `${m[1]}${m[2]}.${+m[3] - 1}.0` : "initial state") : "previous";
};

type Row = { key: string; env: string; type: string; infra: string; artifact: string; chart: string; count: number };

/** Rollback confirmation. For an application rollback with a linked schema service, asks whether the DB should be rolled back too. */
export function RollbackDialog({ service, dbSvc, scope, plan, onClose, onConfirm }: { service: Service; dbSvc?: Service; scope?: string; plan?: Plan[]; onClose: () => void; onConfirm: (withDb: boolean) => void }) {
  const isDb = service.type === "DBOps Service";
  const [withDb, setWithDb] = useState(true);
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#2b2f3a]/75" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-[520px] rounded bg-white p-7">
        <h3 className="text-[18px] font-semibold">Confirm Rollback</h3>
        <p className="mt-3 text-[13px] text-[#22222a]">
          {isDb ? <>Roll back schema <b>{scope ?? service.name}</b> to the previous version (v1 → v0)?</> : <>Roll back application <b>{service.name}</b> to the previous deployment?</>}
        </p>
        {plan && (
          <div className="mt-4 rounded border border-border p-4 text-[13px]">
            <div className="font-semibold">Matching rollback — both services go back together</div>
            <table className="mt-2 w-full text-[12px]"><tbody>
              {plan.map((p) => <tr key={p.name}><td className="py-1 pr-3"><b>{p.name}</b><div className="text-muted">{p.kind}</div></td><td className="py-1 text-right font-mono">{p.from} → {p.to}</td></tr>)}
            </tbody></table>
            <div className="mt-2 text-[12px] text-muted">The application is rolled back first, then the schema (reverse order of deployment).</div>
          </div>
        )}
        {!plan && !isDb && dbSvc && (
          <div className="mt-4 rounded border border-border p-4 text-[13px]">
            <div className="font-semibold">Should the database also be rolled back?</div>
            <label className="mt-3 flex items-start gap-2"><input type="radio" checked={withDb} onChange={() => setWithDb(true)} className="mt-0.5" /><span>Yes — also roll back <b>{dbSvc.name}</b> (schema v1 → v0, in reverse order of the deployment)</span></label>
            <label className="mt-2 flex items-start gap-2"><input type="radio" checked={!withDb} onChange={() => setWithDb(false)} className="mt-0.5" /><span>No — roll back the application only{dbSvc.hardDependency && <span className="text-[#b25e00]"> (the DB stays at v1; make sure the old app version is compatible)</span>}</span></label>
          </div>
        )}
        <div className="mt-6 flex gap-2">
          <button onClick={() => onConfirm(!!plan || (!isDb && !!dbSvc && withDb))} className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white">Confirm Rollback</button>
          <button onClick={onClose} className="h-9 rounded bg-[#f3f3fa] px-4 text-[14px] font-semibold text-[#4a4c63]">Cancel</button>
        </div>
      </div>
    </div>
  );
}

/** "N Instances" popup: deployment table (same structure for app and DB infra) + instance details. */
export default function InstancesModal({ service, focus, onClose }: { service: Service; focus?: string; onClose: () => void }) {
  const { services, environments } = useServices();
  const isDb = service.type === "DBOps Service";
  const dbSvc = isDb ? service : services.find((x) => x.type === "DBOps Service" && x.associatedService === service.id);
  const dbInstances = useDbInstances(isDb ? service.id : services.find((x) => x.type === "DBOps Service" && x.associatedService === service.id)?.id);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(focus ?? null);
  const appSvc = isDb ? services.find((x) => x.id === service.associatedService) : service;
  const [rollback, setRollback] = useState<string | null>(null); // scope label
  const [matching, setMatching] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  // One row per environment, same columns for Kubernetes infra and DB Instance infra.
  const rows: Row[] = environments
    .map((e) => {
      const list = isDb ? dbInstances.filter((i) => i.envId === e.id) : e.infras.filter((i) => i.kind === "Kubernetes");
      return {
        key: e.id,
        env: e.name,
        type: e.type === "Production" ? "Prod" : "Pre-Prod",
        infra: list.map((i) => i.name).join(", "),
        artifact: isDb ? service.schemaFile || "-" : "-",
        chart: isDb ? "-" : "-",
        count: isDb ? list.length : list.length ? 2 : 0,
      };
    })
    .filter((r) => r.count > 0 && (r.env + r.infra).toLowerCase().includes(q.toLowerCase()));
  const [sel, setSel] = useState<string>(rows[0]?.key ?? "");
  const row = rows.find((r) => r.key === sel) ?? rows[0];
  const env = environments.find((e) => e.id === row?.key);
  const dbs = dbInstances.filter((i) => i.envId === row?.key);
  const dbTag = tagOf(dbs[0]);
  const plan: Plan[] = [
    ...(appSvc ? [{ name: appSvc.name, kind: "Application · release", from: "current", to: "previous" }] : []),
    ...(dbSvc ? [{ name: `${dbSvc.name} on ${dbs[0]?.name ?? "DB instance"}`, kind: "Schema · Release Name (DB instance tag)", from: dbTag, to: prevTag(dbTag) }] : []),
  ];
  const when = "Dec 01, 2026 10:50 am";

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#2b2f3a]/75" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="relative grid h-[82vh] w-[1180px] max-w-[95vw] grid-cols-[1.05fr_1fr] overflow-hidden rounded bg-white">
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 text-muted"><Icon className="size-5">{icons.close}</Icon></button>

        <div className="overflow-y-auto border-r border-border/60 p-6">
          <div className="flex h-9 items-center gap-2 rounded border border-border px-3"><Icon className="size-4 text-muted">{icons.search}</Icon><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full text-[13px] outline-none" /></div>
          <div className="mt-5 grid grid-cols-[1.2fr_.6fr_.7fr_1.3fr_.8fr_.9fr_.5fr] px-2 text-[11px] font-semibold uppercase"><span>Environment</span><span>Group</span><span>Type</span><span>Infra</span><span>Artifact</span><span>Chart Version</span><span>Inst</span></div>
          <div className="mt-2 flex flex-col gap-1">
            {rows.length === 0 && <div className="px-2 py-6 text-[13px] text-muted">{isDb ? "No DB Instance infrastructure deployed to yet." : "No infrastructure deployed to yet."}</div>}
            {rows.map((r) => (
              <button key={r.key} onClick={() => setSel(r.key)} className={`grid grid-cols-[1.2fr_.6fr_.7fr_1.3fr_.8fr_.9fr_.5fr] items-center rounded border px-2 py-3 text-left text-[13px] ${row?.key === r.key ? "border-primary bg-[#eaf3fd]" : "border-transparent hover:bg-[#f6f9fd]"}`}>
                <span className="truncate">{r.env}</span><span>-</span>
                <span><span className="rounded-full bg-[#ece6ff] px-2 py-0.5 text-[10px] font-semibold text-[#6938ef]">{r.type}</span></span>
                <span className="truncate pr-2" title={r.infra}>{r.infra}</span><span className="truncate pr-1" title={r.artifact}>{r.artifact}</span><span>{r.chart}</span><span>{r.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-y-auto p-6">
          <h3 className="text-[16px] font-semibold">Instance Details</h3>
          {row && env ? (
            <>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-[13px]">
                <Icon className="size-4 text-muted">{isDb ? icons.database : icons.gear}</Icon>
                Environment: <b>{env.name}</b> | {isDb ? "DB Instance" : "Infra"}: <b>{row.infra}</b> | Artifact: <b>{row.artifact}</b> | Chart Version: <b>-</b>
              </div>
              {done && <div className="mt-4 rounded bg-[#d8f5e2] px-3 py-2 text-[13px] text-[#1a7f3c]">{done} <Link href="/executions/42" className="font-semibold underline">View execution</Link></div>}
              <div className="mt-4 flex items-start gap-3">
                <div className="rounded border border-primary bg-[#eaf3fd] px-3 py-2 text-[13px]"><div className="font-semibold text-primary">Reset_De… (2)</div><div className="mt-1 text-[11px] text-muted">2 days ago</div></div>
                <Link href="/executions/41" className="mt-1 rounded border border-primary px-3 py-1.5 text-[13px] font-semibold text-primary">↗ Open Execution</Link>
                <button onClick={() => { setMatching(true); setRollback(service.name); }} className="mt-1 rounded border border-primary px-3 py-1.5 text-[13px] font-semibold text-primary">↺ Rollback</button>
              </div>
              <div className="mt-5 border-t border-border/60 pt-3 text-[11px] font-semibold uppercase">Instances</div>

              {isDb ? (
                dbs.map((i, n) => {
                  const k = `${i.envId}/${i.id}`;
                  const cs = CHANGESETS.map((c) => ({ c, st: stateOf(c, i.name) })).filter((x) => x.st !== "none").slice(0, 5);
                  return (
                    <div key={k} className="mt-3 rounded border border-border/60 bg-white shadow-sm">
                      <button onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[13px]"><span>{open === k ? "⌄" : "›"}</span>Instance - {n + 1} <b>{i.name}</b></button>
                      {open === k && (
                        <div className="px-4 pb-4 text-[13px]">
                          <div className="font-semibold">DB Instance Details</div>
                          <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-1"><dt className="text-muted">DB Instance:</dt><dd>{i.name}</dd><dt className="text-muted">Schema File:</dt><dd>{service.schemaFile || "-"}</dd></dl>
                          <div className="mt-4 font-semibold">Infrastructure</div>
                          <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-1"><dt className="text-muted">Connector:</dt><dd>{i.connector}</dd><dt className="text-muted">Context:</dt><dd>{i.context || "-"}</dd><dt className="text-muted">Releasename:</dt><dd>{tagOf(i)} <span className="text-muted">(DB instance tag)</span></dd></dl>
                          <div className="mt-4 font-semibold">Changesets</div>
                          <table className="mt-2 w-full border-collapse text-[12px]">
                            <thead><tr className="text-left text-[11px] uppercase"><th className="border border-border/50 px-2 py-1.5">Changeset</th><th className="border border-border/50 px-2 py-1.5">Instance</th><th className="border border-border/50 px-2 py-1.5">State</th><th className="border border-border/50 px-2 py-1.5">Rollback</th></tr></thead>
                            <tbody>
                              {cs.map(({ c, st }) => (
                                <tr key={c}>
                                  <td className="border border-border/50 px-2 py-1.5">{c}</td><td className="border border-border/50 px-2 py-1.5">{i.name}</td>
                                  <td className="border border-border/50 px-2 py-1.5"><span className="flex items-center gap-1.5">{stateMeta[st].node}{stateMeta[st].label}</span></td>
                                  <td className="border border-border/50 px-2 py-1.5">{st === "rolled" ? <span className="text-muted">v0</span> : <button onClick={() => setRollback(`${c} on ${i.name}`)} className="font-semibold text-link">v1 → v0</button>}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <div className="mt-4 font-semibold">Deployment</div>
                          <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-1"><dt className="text-muted">Deployed At:</dt><dd>{when}</dd><dt className="text-muted">Deployed By:</dt><dd>Animesh Pathak</dd><dt className="text-muted">Pipeline:</dt><dd>Reset_Demo</dd></dl>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                [1, 2].map((n) => {
                  const k = `app-${n}`;
                  return (
                    <div key={k} className="mt-3 rounded border border-border/60 bg-white shadow-sm">
                      <button onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[13px]"><span>{open === k ? "⌄" : "›"}</span>Instance - {n}</button>
                      {open === k && (
                        <div className="px-4 pb-4 text-[13px]">
                          <div className="font-semibold">Instance Details</div>
                          <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-1"><dt className="text-muted">Pod:</dt><dd>bbqbookkeeper-web-56fcf8f7c-6lzpt</dd><dt className="text-muted">Container List:</dt><dd>ghcr.io/sonichigo/bbqbookkeeper:bad</dd></dl>
                          <div className="mt-4 font-semibold">Infrastructure</div>
                          <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-1"><dt className="text-muted">Namespace:</dt><dd>default</dd><dt className="text-muted">Releasename:</dt><dd>release-0b2c37</dd></dl>
                          {dbSvc && <div className="mt-4 rounded bg-[#f6f9fd] p-3 text-[12px]">Schema: <b>{dbSvc.name}</b>{dbs[0] && <> on <b>{dbs[0].name}</b></>} · Releasename (DB tag): <b>{dbTag}</b> · artifact: <b>{dbSvc.schemaFile || "-"}</b></div>}
                          <div className="mt-4 font-semibold">Deployment</div>
                          <dl className="mt-2 grid grid-cols-[110px_1fr] gap-y-1"><dt className="text-muted">Deployed At:</dt><dd>{when}</dd><dt className="text-muted">Deployed By:</dt><dd>Animesh Pathak</dd><dt className="text-muted">Pipeline:</dt><dd>Reset_Demo</dd></dl>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </>
          ) : (
            <div className="mt-6 text-[13px] text-muted">Select a row to see instance details.</div>
          )}
        </div>
      </div>
      {rollback && (
        <RollbackDialog
          service={service}
          dbSvc={dbSvc && !isDb ? dbSvc : undefined}
          scope={rollback}
          plan={matching ? plan : undefined}
          onClose={() => { setRollback(null); setMatching(false); }}
          onConfirm={(withDb) => {
            setDone(matching ? `Rollback started: ${plan.map((p) => `${p.name} (${p.from} → ${p.to})`).join(" and ")}.` : isDb ? `Schema rollback started for ${rollback}.` : `Rollback started for ${service.name}${withDb && dbSvc ? ` and database ${dbSvc.name}` : " (application only)"}.`);
            setRollback(null);
            setMatching(false);
          }}
        />
      )}
    </div>
  );
}
