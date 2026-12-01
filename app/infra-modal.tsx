"use client";

import { useState } from "react";
import { Icon, icons } from "./icons";
import { blankInfra, type Environment, type Infra, type InfraKind } from "./store";

const inputCls = "h-9 w-full rounded border border-border bg-white px-3 text-[14px] outline-none focus:border-primary-dark";
const lbl = "mt-4 text-[13px] font-medium text-muted";

/** Create/edit an infrastructure definition under an environment. Kind "DB Instance" is the DB target of a Schema service. */
export default function InfraModal({
  environments,
  envId: fixedEnv,
  kind: fixedKind,
  infra,
  onClose,
  onSave,
}: {
  environments: Environment[];
  envId?: string;
  kind?: InfraKind;
  infra?: Infra;
  onClose: () => void;
  onSave: (envId: string, infra: Infra) => void;
}) {
  const [envId, setEnvId] = useState(fixedEnv ?? environments[0]?.id ?? "");
  const [kind, setKind] = useState<InfraKind>(infra?.kind ?? fixedKind ?? "DB Instance");
  const [name, setName] = useState(infra?.name ?? "");
  const [f, setF] = useState({ ...blankInfra, ...infra });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const id = infra?.id ?? (name.replace(/[^A-Za-z0-9]/g, "") || "infra");
  const isDb = kind === "DB Instance";
  const refLabel = f.refType === "Git Branch" ? "Branch Name" : f.refType === "Git Tag" ? "Tag Name" : "Commit SHA";
  const ok = name.trim() && f.connector.trim() && envId;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#2b2f3a]/75" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="relative max-h-[90vh] w-[664px] overflow-y-auto rounded bg-white px-[50px] py-9">
        <button onClick={onClose} aria-label="Close" className="absolute right-6 top-6 text-muted"><Icon className="size-5">{icons.close}</Icon></button>
        <h2 className="text-[20px] font-semibold">{infra ? "Edit" : "New"} Infrastructure</h2>

        {environments.length === 0 ? (
          <p className="mt-6 text-[13px] text-muted">Create an environment first — infrastructure lives under an environment.</p>
        ) : (
          <>
            {!fixedEnv && (
              <>
                <div className={lbl}>Environment</div>
                <select value={envId} onChange={(e) => setEnvId(e.target.value)} className={`${inputCls} mt-1`}>
                  {environments.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.id})</option>)}
                </select>
              </>
            )}

            <div className={lbl}>Infrastructure Type</div>
            <div className="mt-2 flex gap-3">
              {(["Kubernetes", "DB Instance"] as InfraKind[]).map((k) => (
                <button
                  key={k}
                  disabled={!!fixedKind || !!infra}
                  onClick={() => setKind(k)}
                  className={`h-11 flex-1 rounded border text-[14px] font-semibold disabled:cursor-not-allowed ${kind === k ? "border-primary bg-[#eaf3fd] text-primary" : "border-border text-[#22222a] disabled:opacity-50"}`}
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="mt-4 flex justify-between text-[13px] font-medium text-muted"><span>Name</span><span>Id : <span className="text-link">{id}</span></span></div>
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className={`${inputCls} mt-1 border-primary-dark`} />

            {isDb && (
              <>
                <div className={lbl}>Git Reference Type</div>
                <div className="mt-2 flex gap-6 text-[13px] font-medium">
                  {(["Git Branch", "Git Tag", "Git Commit SHA"] as const).map((r) => (
                    <label key={r} className="flex items-center gap-2"><input type="radio" checked={f.refType === r} onChange={() => set("refType", r)} />{r}</label>
                  ))}
                </div>
                <div className={lbl}>{refLabel}</div>
                <input value={f.ref} onChange={(e) => set("ref", e.target.value)} className={`${inputCls} mt-1`} />
              </>
            )}

            <div className={lbl}>Connector</div>
            <input value={f.connector} onChange={(e) => set("connector", e.target.value)} placeholder={isDb ? "e.g. Postgres" : "e.g. gke_connector"} className={`${inputCls} mt-1`} />

            {isDb ? (
              <>
                <div className={lbl}>Context (Optional)</div>
                <input value={f.context} onChange={(e) => set("context", e.target.value)} className={`${inputCls} mt-1`} />
                <div className={lbl}>Substitute Properties (Optional)</div>
                {f.properties.map((p, i) => (
                  <div key={i} className="mt-2 flex gap-2">
                    <input placeholder="Key" value={p.key} onChange={(e) => set("properties", f.properties.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))} className={inputCls} />
                    <input placeholder="Value" value={p.value} onChange={(e) => set("properties", f.properties.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} className={inputCls} />
                  </div>
                ))}
                <button onClick={() => set("properties", [...f.properties, { key: "", value: "" }])} className="mt-3 text-[13px] font-semibold text-link">+ Add</button>
              </>
            ) : (
              <>
                <div className={lbl}>Namespace</div>
                <input value={f.namespace} onChange={(e) => set("namespace", e.target.value)} className={`${inputCls} mt-1`} />
              </>
            )}

            <div className="mt-6 flex gap-2">
              <button
                disabled={!ok}
                onClick={() => onSave(envId, { ...f, id, name: name.trim(), kind, connector: f.connector.trim() })}
                className="h-9 rounded bg-primary px-4 text-[14px] font-semibold text-white disabled:opacity-50"
              >
                Save
              </button>
              <button onClick={onClose} className="h-9 rounded bg-[#f3f3fa] px-4 text-[14px] font-semibold text-[#4a4c63]">Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
