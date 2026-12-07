"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon, icons } from "./icons";
import TypeIcon from "./type-icon";
import { useServices, type MigrationType, type Service, type ServiceInput, type ServiceType } from "./store";

export default function ServicesView() {
  const [modal, setModal] = useState<{ mode: "add" | "edit" | "view"; service?: Service } | null>(null);
  const { services: list, upsert, remove: removeService, uniqueId } = useServices();
  const router = useRouter();
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const visible = [...list]
    .sort((a, b) => b.modifiedAt - a.modifiedAt)
    .filter((s) => (s.name + s.id).toLowerCase().includes(query.toLowerCase()));

  const save = (data: ServiceInput, existing?: Service) => {
    const t = Date.now();
    if (existing) upsert({ ...existing, ...data, modifiedAt: t });
    else {
      const id = uniqueId(data.name);
      upsert({ ...data, id, createdAt: t, modifiedAt: t });
      setModal(null);
      // New services open straight into first-time configuration (Service Definition)
      router.push(`/services/${id}`);
      return;
    }
    setModal(null);
  };

  const remove = (s: Service) => {
    if (window.confirm(`Delete service "${s.name}"?`)) removeService(s.id);
  };

  return (
    <div className="relative flex min-w-0 flex-1 flex-col bg-background">
      <header className="border-b border-border/60 px-6 pb-3 pt-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-[13px] text-link">
              <span>Account: kurosakiichigo.songoku</span>
              <span className="text-muted">›</span>
              <span>Organization: default</span>
              <span className="text-muted">›</span>
              <span>Project: DBMarlin</span>
            </div>
            <h1 className="mt-1 text-[22px] font-semibold text-[#0b0b0d]">Services</h1>
          </div>
          <div className="flex items-center gap-4 pt-1 text-[14px] font-medium">
            <span className="rounded-full bg-navy px-3 py-1 text-white">Services</span>
            <span className="text-link">Analytics</span>
          </div>
        </div>
      </header>

      <div className="flex items-center gap-4 px-6 py-[18px]">
        <button className="h-9 rounded border border-[#d86ad6] bg-white px-4 text-[14px] font-semibold text-[#c150c9]">
          Create with AI <span className="ml-1 rounded-sm border border-[#7c6ad6] px-[3px] text-[9px] text-[#7c6ad6]">AI</span>
        </button>
        <div className="flex h-9 items-center overflow-hidden rounded bg-primary text-[14px] font-semibold text-white">
          <button onClick={() => setModal({ mode: "add" })} className="h-full px-4 hover:bg-primary-dark">
            + New Service
          </button>
          <span className="h-5 w-px bg-white/80" />
          <button className="grid h-full w-8 place-items-center hover:bg-primary-dark">
            <Icon className="size-4">{icons.chevDown}</Icon>
          </button>
        </div>
        <button className="flex h-9 w-[172px] items-center justify-between rounded border border-border bg-[#f3f3fa] px-3 text-[13px] text-muted">
          Select Repository
          <Icon className="size-4">{icons.chevDown}</Icon>
        </button>

        <div className="ml-auto flex items-center gap-4">
          <div className="flex h-9 w-[238px] items-center gap-2 rounded border border-border bg-white px-3 text-[13px] text-muted">
            <Icon className="size-4">{icons.search}</Icon>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="w-full bg-transparent outline-none placeholder:text-muted" />
          </div>
          <button className="flex h-9 w-[194px] items-center gap-3 rounded border border-border bg-white px-3 text-[13px] text-[#22222a]">
            <Icon className="size-4 text-muted">{icons.sort}</Icon>
            <span className="flex-1 text-left">Last Modified</span>
            <Icon className="size-4 text-muted">{icons.chevDown}</Icon>
          </button>
          <div className="flex gap-3 text-navy">
            <svg viewBox="0 0 20 20" className="size-5 fill-current text-[#4a5568]"><rect x="2" y="2" width="7" height="7" /><rect x="11" y="2" width="7" height="7" /><rect x="2" y="11" width="7" height="7" /><rect x="11" y="11" width="7" height="7" /></svg>
            <svg viewBox="0 0 20 20" className="size-5 fill-current text-primary"><rect x="2" y="3" width="16" height="2.5" /><rect x="2" y="8.7" width="16" height="2.5" /><rect x="2" y="14.5" width="16" height="2.5" /></svg>
          </div>
        </div>
      </div>

      <div className="px-[22px]">
        <div className="grid grid-cols-[687px_251px_167px_1fr_40px] px-[17px] pb-4 pt-6 text-[12px] font-semibold uppercase text-[#0b0b0d]">
          <span>Service</span>
          <span>Code Source</span>
          <span>Type</span>
          <span>Description</span>
          <span />
        </div>
        <div className="flex flex-col gap-[9px]">
          {visible.map((s) => (
            <div
              key={s.id}
              onClick={() => router.push(`/services/${s.id}`)}
              className="grid h-[85px] cursor-pointer grid-cols-[687px_251px_167px_1fr_40px] items-center rounded bg-white px-[17px] shadow-[0_1px_4px_rgba(40,41,61,0.12)]"
            >
              <div>
                <Link href={`/services/${s.id}`} className="text-[15px] text-[#0b0b0d] hover:text-link hover:underline">{s.name}</Link>
                <div className="mt-1 text-[13px] text-muted">Id: {s.id}</div>
              </div>
              <div>
                <span className="inline-flex h-[30px] items-center gap-1.5 rounded bg-[#eef0f6] px-3 text-[11px] text-[#4a4c63]">
                  <Icon className="size-3">{s.source === "inline" ? icons.database : icons.git}</Icon>{s.source === "inline" ? "Inline" : "Remote"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[13px] text-[#22222a]">
                <TypeIcon type={s.type} />
                {s.type !== "Kubernetes" && s.type}
              </div>
              <div className="truncate pr-4 text-[13px] text-muted">{s.description}</div>
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button aria-label="More" onClick={() => setMenuFor(menuFor === s.id ? null : s.id)} className="p-2 text-[#4a4c63]">
                  <svg viewBox="0 0 4 16" className="size-4 fill-current"><circle cx="2" cy="2" r="1.6" /><circle cx="2" cy="8" r="1.6" /><circle cx="2" cy="14" r="1.6" /></svg>
                </button>
                {menuFor === s.id && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuFor(null)} />
                    <div className="absolute right-0 top-9 z-20 w-32 rounded bg-white py-1 text-[14px] shadow-[0_2px_10px_rgba(40,41,61,0.25)]">
                      {([
                        ["Edit", () => setModal({ mode: "edit", service: s })],
                        ["View", () => setModal({ mode: "view", service: s })],
                        ["Delete", () => remove(s)],
                      ] as const).map(([label, fn]) => (
                        <button
                          key={label}
                          onClick={() => { setMenuFor(null); fn(); }}
                          className={`block w-full px-4 py-2 text-left hover:bg-[#f3f3fa] ${label === "Delete" ? "text-[#c0392b]" : "text-[#22222a]"}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="relative mt-[42px] flex items-center px-[17px] text-[13px]">
          <span className="font-medium text-[#0b0b0d]">{visible.length} of {list.length}</span>
          <div className="absolute left-1/2 flex -translate-x-1/2 items-center overflow-hidden rounded-full bg-white text-[14px] text-muted shadow-[0_1px_4px_rgba(40,41,61,0.15)]">
            <span className="flex h-9 items-center gap-2 px-5"><Icon className="size-4">{icons.arrowLeft}</Icon>Prev</span>
            <span className="grid h-9 w-[51px] place-items-center bg-primary font-semibold text-white">1</span>
            <span className="flex h-9 items-center gap-2 px-5">Next<Icon className="size-4">{icons.arrowRight}</Icon></span>
          </div>
          <div className="ml-auto flex items-center gap-3 text-[14px] text-muted">
            Show
            <span className="flex h-9 w-16 items-center justify-between rounded border border-border bg-white px-3 text-[13px] text-[#22222a]">
              10<Icon className="size-4 text-muted">{icons.chevDown}</Icon>
            </span>
            per page
          </div>
        </div>
      </div>

      <button className="absolute bottom-[26px] right-[50px] flex h-9 items-center gap-2 rounded-full border-2 border-[#c27ad8] bg-white px-4 text-[14px] font-semibold text-[#9b59c4] shadow">
        <span className="size-5 rounded-full bg-[#c9a5e8]" />Ask AI
      </button>

      {modal && (
        <ServiceModal
          key={modal.service?.id ?? "new"}
          mode={modal.mode}
          service={modal.service}
          onClose={() => setModal(null)}
          allServices={list}
          onSave={(d) => save(d, modal.service)}
        />
      )}
    </div>
  );
}

function ServiceModal({
  mode: viewMode,
  service,
  allServices,
  onClose,
  onSave,
}: {
  mode: "add" | "edit" | "view";
  service?: Service;
  allServices: Service[];
  onClose: () => void;
  onSave: (d: ServiceInput) => void;
}) {
  const readOnly = viewMode === "view";
  const [mode, setMode] = useState<"inline" | "remote">(service?.source ?? "inline");
  const [name, setName] = useState(service?.name ?? "");
  const [type, setType] = useState<ServiceType>(service?.type ?? "Kubernetes");
  const [description] = useState(service?.description ?? "");
  const [gitConnector, setGitConnector] = useState(service?.gitConnector ?? "");
  const [repo, setRepo] = useState(service?.repo ?? "");
  const [schemaFile, setSchemaFile] = useState(service?.schemaFile ?? "");
  const [migrationType, setMigrationType] = useState<MigrationType>(service?.migrationType ?? "Liquibase");
  const [associated, setAssociated] = useState(service?.associatedService ?? "");
  const isAdd = viewMode === "add";
  const isDb = !isAdd && type === "DBOps Service";
  const valid = name.trim() && (!isDb || (gitConnector.trim() && schemaFile.trim()));
  const title = viewMode === "add" ? "Add Service" : viewMode === "edit" ? "Edit Service" : "Service Details";

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#2b2f3a]/75" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="relative w-[862px] rounded bg-white px-[52px] pb-9 pt-[38px]"
      >
        <button onClick={onClose} aria-label="Close" className="absolute right-[34px] top-[30px] text-muted">
          <Icon className="size-5">{icons.close}</Icon>
        </button>
        <h2 className="text-[24px] font-semibold text-[#0b0b0d]">{title}</h2>

        <div className="mt-6 flex w-[377px] items-center justify-between text-[14px] font-medium text-[#22222a]">
          <span className="flex items-center gap-1">Name <Icon className="size-3.5 text-link">{icons.info}</Icon></span>
          <span className="flex items-center gap-1">Id <Icon className="size-3.5 text-link">{icons.info}</Icon> : {service ? <span className="text-muted">{service.id}</span> : <Icon className="size-3.5 text-muted">{icons.pencil}</Icon>}</span>
        </div>
        <input
          autoFocus={!readOnly}
          readOnly={readOnly}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 h-9 w-[377px] rounded border border-primary-dark px-2 text-[14px] outline-none ring-1 ring-primary-dark/30"
        />

        <div className="mt-9 flex items-center gap-2 text-[14px] font-medium text-[#22222a]">
          Description (optional) <Icon className="size-3.5 text-muted">{icons.pencil}</Icon>
        </div>
        <div className="mt-4 flex items-center gap-2 text-[14px] font-medium text-[#22222a]">
          Tags (optional) <Icon className="size-3.5 text-muted">{icons.pencil}</Icon>
        </div>
        <div className="ml-1 mt-5 w-[731px] border-t border-border" />

        {!isAdd && <div className="mt-6 text-[14px] font-semibold text-[#0b0b0d]">Select the type of service</div>}
        <div className={`mt-3 flex gap-[21px] ${isAdd ? "hidden" : ""}`}>
          {(["AI Service", "DBOps Service"] as const).map((t) => {
            const sel = type === t;
            return (
              <button
                key={t}
                disabled={readOnly}
                onClick={() => setType(t)}
                className={`relative flex h-[60px] w-[351px] items-center gap-3 overflow-hidden rounded px-6 text-left ${
                  sel ? "border border-primary bg-[#eaf3fd]" : "border border-border/50 bg-white"
                }`}
              >
                <TypeIcon type={t} className="size-5" />
                <span className={`text-[16px] font-semibold ${sel ? "text-primary" : "text-[#0b0b0d]"}`}>{t}</span>
                {sel && (
                  <span className="absolute right-0 top-0 size-0 border-l-[26px] border-t-[26px] border-l-transparent border-t-primary">
                    <span className="absolute -top-[26px] left-[8px] text-[11px] leading-[16px] text-white">✓</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {isDb && (
          <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
            <Field label="Migration Type">
              <select disabled={readOnly} value={migrationType} onChange={(e) => setMigrationType(e.target.value as MigrationType)} className={inputCls}>
                <option>Liquibase</option>
                <option>Flyway</option>
              </select>
            </Field>
            <Field label="Git Connector">
              <input readOnly={readOnly} value={gitConnector} onChange={(e) => setGitConnector(e.target.value)} placeholder="e.g. account.github_connector" className={inputCls} />
            </Field>
            <Field label="Repository">
              <input readOnly={readOnly} value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="e.g. inventory" className={inputCls} />
            </Field>
            <Field label="Path to Schema File">
              <input readOnly={readOnly} value={schemaFile} onChange={(e) => setSchemaFile(e.target.value)} placeholder="database/changelog-master.yaml" className={inputCls} />
            </Field>
            <Field label="Associated Service (Optional)">
              <select disabled={readOnly} value={associated} onChange={(e) => setAssociated(e.target.value)} className={inputCls}>
                <option value="">- Select -</option>
                {allServices.filter((x) => x.type !== "DBOps Service" && x.id !== service?.id).map((x) => (
                  <option key={x.id} value={x.id}>{x.name}</option>
                ))}
              </select>
            </Field>
          </div>
        )}

        <div className="mt-6 text-[14px] font-semibold text-[#0b0b0d]">How do you want to set up your service?</div>
        <div className="mt-4 flex gap-[21px]">
          {([
            { key: "inline", title: "Inline", desc: "Service is stored in Harness", icon: icons.database },
            { key: "remote", title: "Remote", desc: "Service is stored in your Git repository", icon: icons.git },
          ] as const).map((o) => {
            const sel = mode === o.key;
            return (
              <button
                key={o.key}
                disabled={readOnly}
                onClick={() => setMode(o.key)}
                className={`relative flex h-[89px] items-center gap-3 overflow-hidden rounded px-6 text-left ${
                  o.key === "inline" ? "w-[371px]" : "w-[351px]"
                } ${sel ? "border border-primary bg-[#eaf3fd]" : "border border-border/50 bg-white"}`}
              >
                <Icon className={`size-4 ${sel ? "text-primary" : "text-[#4a4c63]"}`}>{o.icon}</Icon>
                <span>
                  <span className={`block text-[16px] font-semibold ${sel ? "text-primary" : "text-[#0b0b0d]"}`}>{o.title}</span>
                  <span className="block text-[14px] text-[#4a4c63]">{o.desc}</span>
                </span>
                {sel && (
                  <span className="absolute right-0 top-0 size-0 border-l-[26px] border-t-[26px] border-l-transparent border-t-primary">
                    <span className="absolute -top-[26px] left-[8px] text-[11px] leading-[16px] text-white">✓</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex gap-2">
          {!readOnly && (
            <button
              disabled={!valid}
              onClick={() =>
                onSave({
                  name: name.trim(),
                  description,
                  type,
                  source: mode,
                  gitConnector: isDb ? gitConnector.trim() : "",
                  repo: isDb ? repo.trim() : "",
                  schemaFile: isDb ? schemaFile.trim() : "",
                  changelogs: isDb ? [schemaFile.trim(), ...(service?.changelogs ?? []).slice(1)] : [],
                  migrationType,
                  manifestId: service?.manifestId ?? "changelog",
                  connectType: service?.connectType ?? "Connector",
                  usePercona: service?.usePercona ?? false,
                  primaryInstance: service?.primaryInstance ?? "",
                  cpuLimit: service?.cpuLimit ?? "",
                  memoryLimit: service?.memoryLimit ?? "",
                  changeContext: service?.changeContext ?? "",
                  associatedService: isDb ? associated : "",
                  hardDependency: service?.hardDependency ?? false,
                  configured: service?.configured ?? !isAdd,
                })
              }
              className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAdd ? "Save & Configure" : "Save"}
            </button>
          )}
          <button onClick={onClose} className="h-9 rounded bg-[#f3f3fa] px-4 text-[14px] font-semibold text-[#4a4c63]">{readOnly ? "Close" : "Cancel"}</button>
        </div>
      </div>
    </div>
  );
}

const inputCls = "h-9 w-full rounded border border-border bg-white px-2 text-[14px] outline-none focus:border-primary-dark disabled:bg-[#f3f3fa]";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-[13px] font-medium text-[#22222a]">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}
