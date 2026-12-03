"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { RUNS, badge } from "./runs";

export default function ExecutionsView() {
  const router = useRouter();
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background">
      <header className="border-b border-border/60 px-6 pb-3 pt-4">
        <div className="text-[13px] text-link">Project: DBMarlin</div>
        <h1 className="mt-1 text-[22px] font-semibold">Executions</h1>
      </header>
      <div className="px-6 py-5">
        <div className="text-[14px] font-semibold">Total: {RUNS.length}</div>
        <div className="mt-4 grid grid-cols-[1.2fr_1fr_2fr_.8fr] px-4 text-[11px] font-semibold uppercase"><span>Pipeline Name</span><span>Status</span><span>Trigger Summary</span><span>Duration</span></div>
        <div className="mt-3 flex flex-col gap-2">
          {RUNS.map((r) => (
            <div key={r.id} onClick={() => router.push(`/executions/${r.id}`)} className="grid cursor-pointer grid-cols-[1.2fr_1fr_2fr_.8fr] items-center rounded bg-white px-4 py-4 text-[12px] shadow-[0_1px_4px_rgba(40,41,61,0.12)]">
              <div><Link href={`/executions/${r.id}`} className="text-[14px] font-semibold text-link">prod release pipeline</Link><div className="text-muted">Execution Id: {r.id} · {r.when}</div></div>
              <div><span className={`rounded px-2 py-0.5 text-[10px] font-bold ${badge(r.status)}`}>{r.status}</span></div>
              <div>{r.trigger}</div>
              <div>{r.dur}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
