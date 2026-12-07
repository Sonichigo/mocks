import Link from "next/link";
import { Icon, icons } from "./icons";

const nav = [
  { label: "Overview", icon: "overview" },
  { label: "Get Started", icon: "start" },
  { label: "Pipelines", icon: "pipelines" },
  { label: "Executions", icon: "executions" },
  { label: "Services", icon: "gear" },
  { label: "Environments", icon: "env" },
  { label: "Monitored Services", icon: "gear" },
  { label: "Overrides", icon: "layers" },
  { label: "GitOps Applications", icon: "box" },
  { label: "Product Usage", icon: "grid", info: true },
];

function Item({ label, icon, active, info, chevron }: { label: string; icon: string; active?: boolean; info?: boolean; chevron?: boolean }) {
  return (
    <Link
      href={label === "Services" ? "/" : label === "Pipelines" ? "/pipelines" : label === "Environments" ? "/environments" : label === "Executions" ? "/executions" : "#"}
      className={`flex h-[40px] items-center gap-3 rounded px-3 text-[14px] ${
        active ? "bg-sidebar-active text-[#3fa0f5]" : "text-sidebar-text hover:bg-sidebar-active/60"
      }`}
    >
      <Icon>{icons[icon]}</Icon>
      <span className="flex-1">{label}</span>
      {info && <Icon className="size-4 opacity-60">{icons.info}</Icon>}
      {chevron && <Icon className="size-4">{icons.chevRight}</Icon>}
    </Link>
  );
}

export default function Sidebar({ active = "Services" }: { active?: string }) {
  return (
    <aside className="flex w-[250px] shrink-0 flex-col bg-sidebar text-sidebar-text">
      <div className="px-[18px] pt-4">
        <div className="flex items-center gap-3 border-b-2 border-[#3dbf5f] pb-3">
          <div className="grid size-8 place-items-center rounded-lg bg-[#17b26a] text-white">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M7 15a4 4 0 1 1 0-6c4 0 6 6 10 6a3 3 0 1 0 0-6c-4 0-6 6-10 6z" /></svg>
          </div>
          <div className="flex-1 text-[14px] font-semibold leading-[17px] text-white">
            Continuous
            <br />
            Delivery &amp; GitOps
          </div>
          <svg viewBox="0 0 12 12" className="size-4 fill-sidebar-text"><circle cx="2" cy="2" r="1"/><circle cx="6" cy="2" r="1"/><circle cx="10" cy="2" r="1"/><circle cx="2" cy="6" r="1"/><circle cx="6" cy="6" r="1"/><circle cx="10" cy="6" r="1"/><circle cx="2" cy="10" r="1"/><circle cx="6" cy="10" r="1"/><circle cx="10" cy="10" r="1"/></svg>
        </div>

        <button className="mt-[18px] flex h-14 w-full items-center rounded border border-white/15 bg-white/[0.03] px-3 text-left">
          <div className="flex-1">
            <div className="text-[9px] font-semibold uppercase tracking-wider text-sidebar-text/70">◇ Project</div>
            <div className="text-[14px] font-semibold text-white">DBMarlin</div>
          </div>
          <Icon className="size-4">{icons.chevRight}</Icon>
        </button>
      </div>

      <nav className="mt-4 flex flex-col gap-[5px] px-[18px]">
        {nav.map((n) => (
          <Item key={n.label} {...n} active={n.label === active} />
        ))}
      </nav>

      <div className="mx-[18px] mt-5 border-t border-white/15 pt-4">
        <Link href="/dbops" className="flex h-[40px] items-center gap-3 rounded px-3 text-[14px] text-sidebar-text hover:bg-sidebar-active/60"><Icon>{icons.database}</Icon>Database DevOps</Link>
        <Item label="Project Settings" icon="gear" chevron />
      </div>
      <div className="mx-[18px] mt-4 border-t border-white/15 pt-4">
        <Item label="Account Settings" icon="layers" info />
        <Item label="Organization Settings" icon="org" info />
      </div>

      <div className="mt-auto">
        <div className="px-[22px] pb-4">
          <button className="h-8 w-full rounded border border-[#3fa0f5] text-[14px] text-[#3fa0f5]">
            Launch CD First Generation
          </button>
        </div>
        <div className="border-t border-white/15 px-[18px] py-3">
          <a href="#" className="flex h-10 items-center gap-3 px-3 text-[14px]">
            <Icon>{icons.bell}</Icon>
            <span className="flex-1">Alerts</span>
            <span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] font-semibold text-white">7</span>
          </a>
          <a href="#" className="flex h-10 items-center gap-3 px-3 text-[14px]">
            <Icon>{icons.help}</Icon>
            Help
          </a>
          <div className="flex h-10 items-center gap-3 px-1 text-[14px] font-medium text-white">
            <span className="grid size-6 place-items-center rounded-full border border-white/70 text-[9px] font-semibold">AP</span>
            Animesh Pathak
          </div>
        </div>
      </div>
    </aside>
  );
}
