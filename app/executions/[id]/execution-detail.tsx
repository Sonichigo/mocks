"use client";

import Link from "next/link";
import { Icon, icons } from "../../icons";
import { useDbInstances, useServices } from "../../store";
import { RUNS, badge } from "../runs";

export default function ExecutionDetail({ id }: { id: string }) {
  const run = RUNS.find((r) => String(r.id) === id);
  const { services, environments } = useServices();
  const dbs = useDbInstances();
  if (!run) return <div className="flex-1 p-8 text-[14px]">Execution “{id}” not found. <Link href="/executions" className="text-link">Back</Link></div>;

  const dbSvc = services.find((s) => s.type === "DBOps Service");
  const appSvc = services.find((s) => s.id === dbSvc?.associatedService) ?? services.find((s) => s.type !== "DBOps Service");
  const env = environments[0];
  const k8s = env?.infras.find((i) => i.kind === "Kubernetes");
  const dbi = dbs[0];
  const rolled = run.status === "ROLLED BACK";
  const steps = [
    { n: "Apply Database Schema", s: rolled ? "ROLLED BACK" : run.status === "FAILED" ? "FAILED" : "SUCCESS" },
    { n: "Deploy Application", s: rolled ? "ROLLED BACK" : run.status === "FAILED" ? "SKIPPED" : "SUCCESS" },
    { n: "DBSchemaRollback_1", s: rolled ? "SUCCESS" : "NOT RUN" },
  ];

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background">
      <header className="border-b border-border/60 bg-white px-6 py-4">
        <Link href="/executions" className="text-[13px] text-link">‹ Executions</Link>
        <div className="mt-2 flex items-center gap-3">
          <h1 className="text-[20px] font-semibold">prod release pipeline <span className="text-muted">#{run.id}</span></h1>
          <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${badge(run.status)}`}>{run.status}</span>
        </div>
        <div className="mt-1 text-[12px] text-muted">{run.trigger} · {run.when} · {run.dur}</div>
      </header>
      <div className="max-w-[900px] p-6">
        <h2 className="text-[14px] font-semibold">Update Summary</h2>
        {appSvc && (
          <div className="mt-3 rounded border border-border bg-white px-5 py-4 text-[14px]">
            <div className="font-semibold">{appSvc.name} <span className="text-muted">→</span> {env?.name ?? "production"}</div>
            <div className="mt-1 text-[13px]">↳ Infrastructure: {k8s?.name ?? "Demo-GKE"}</div>
          </div>
        )}
        {dbSvc && (
          <div className="mt-3 rounded border border-border bg-white px-5 py-4 text-[14px]">
            <div className="flex items-center gap-2 font-semibold"><Icon className="size-4 text-muted">{icons.database}</Icon>{dbSvc.name} <span className="text-muted">→</span> {dbi?.name ?? "no DB instance"}</div>
            <div className="mt-1 text-[13px]">↳ DB Connector: {dbi?.connector ?? "-"} · Changelogs: {dbSvc.changelogs.length || 1} · contexts: {dbSvc.changeContext || "none"}</div>
          </div>
        )}
        <h2 className="mb-3 mt-8 text-[14px] font-semibold">Execution</h2>
        <div className="flex flex-col gap-2">
          {steps.map((s) => (
            <div key={s.n} className="flex items-center justify-between rounded bg-white px-5 py-3 text-[13px] shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
              <span>{s.n}</span><span className={`rounded px-2 py-0.5 text-[10px] font-bold ${badge(s.s)}`}>{s.s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
