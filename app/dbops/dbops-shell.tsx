import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, icons } from "../icons";

function Item({ href, icon, label, active, sub }: { href: string; icon?: string; label: string; active?: boolean; sub?: boolean }) {
  return (
    <Link href={href} className={`flex h-10 items-center gap-3 rounded px-3 text-[14px] ${sub ? "ml-5" : ""} ${active ? "bg-sidebar-active text-[#3fa0f5]" : "text-sidebar-text hover:bg-sidebar-active/60"}`}>
      {icon && <Icon>{icons[icon]}</Icon>}
      {label}
    </Link>
  );
}

/** Database DevOps module chrome. Same Project/Account as CD; schemas, instances and pipelines are shared entities. */
export default function DbopsShell({ active, schema, children }: { active: "schemas" | "instances" | "state"; schema?: { id: string; name: string }; children: ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="flex w-[232px] shrink-0 flex-col bg-sidebar text-sidebar-text">
        <div className="px-[16px] pt-4">
          <div className="flex items-center gap-3 border-b-2 border-[#3dbf5f] pb-3 text-[14px] font-semibold text-white">
            <span className="grid size-8 place-items-center rounded-lg bg-[#17b26a]"><Icon className="size-5">{icons.database}</Icon></span>
            Database DevOps
          </div>
          <div className="mt-4 rounded border border-white/15 bg-white/[0.03] px-3 py-2">
            <div className="text-[9px] font-semibold uppercase tracking-wider text-sidebar-text/70">◇ Project</div>
            <div className="text-[14px] font-semibold text-white">DBMarlin</div>
          </div>
        </div>
        <nav className="mt-4 flex flex-col gap-1 px-[16px]">
          <Item href="/dbops" icon="overview" label="Overview" />
          {schema ? (
            <>
              <div className="flex items-center gap-3 px-3 py-2 text-[14px]"><Icon>{icons.database}</Icon><div><div className="text-[10px] uppercase text-sidebar-text/70">DB Schemas</div><div className="text-white">{schema.name}</div></div></div>
              <Item sub href={`/dbops/${schema.id}`} label="DB Instances" active={active === "instances"} />
              <Item sub href={`/dbops/${schema.id}/state`} label="Migration State" active={active === "state"} />
            </>
          ) : (
            <Item href="/dbops" icon="database" label="DB Schemas" active />
          )}
          <Item href="/pipelines" icon="pipelines" label="Pipelines" />
          <Item href="/executions" icon="executions" label="Executions" />
          <Item href="#" icon="gear" label="DB Governance" />
        </nav>
        <div className="mx-[16px] mt-5 border-t border-white/15 pt-4"><Item href="/environments" icon="env" label="Environments (CD)" /><Item href="/" icon="gear" label="Services (CD)" /></div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-background">{children}</div>
    </div>
  );
}

export const fmtDate = (t: number) => {
  const d = new Date(t);
  const h = d.getHours();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
};

export function Crumbs({ schema, instance, title }: { schema?: string; instance?: string; title: string }) {
  return (
    <header className="border-b border-border/60 bg-[#f1f8fe] px-6 pb-3 pt-4">
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-link">
        <span>Account: kurosakiichigo.songoku</span><span className="text-muted">›</span><span>Organization: default</span><span className="text-muted">›</span><span>Project: DBMarlin</span>
        {schema && <><span className="text-muted">›</span><span>DB Schema: {schema}</span></>}
        {instance && <><span className="text-muted">›</span><span>DB Instance: {instance}</span></>}
      </div>
      <h1 className="mt-1 text-[22px] font-semibold text-[#0b0b0d]">{title}</h1>
    </header>
  );
}
