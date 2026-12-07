"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type ServiceType = "Kubernetes" | "AI Service" | "DBOps Service";
export type MigrationType = "Liquibase" | "Flyway";

export type InfraKind = "Kubernetes" | "DB Instance";

/** Infrastructure definition that lives under an Environment. A DB Instance is an infrastructure of kind "DB Instance". */
export type Infra = {
  id: string;
  name: string;
  kind: InfraKind;
  connector: string;
  namespace: string; // Kubernetes
  refType: "Git Branch" | "Git Tag" | "Git Commit SHA"; // DB Instance
  ref: string;
  context: string;
  properties: { key: string; value: string }[];
  // DB Instance only (DBOps module view of the same entity)
  schemaId?: string; // owning DB Schema (= DBOps service id); unset = shared by all schemas
  lastTag?: string; // last tag applied by a deployment; used as Release Name in CD
  updatedAt?: number;
};

export type Environment = { id: string; name: string; type: "Production" | "Pre-Production"; infras: Infra[] };

export type Service = {
  id: string;
  name: string;
  description: string;
  type: ServiceType;
  source: "inline" | "remote";
  configured: boolean; // false until the first-time Service Definition (deployment type) is saved
  createdAt: number;
  modifiedAt: number;
  // DBOps service: deployment type is always "Schema"; the change log is its manifest
  manifestId: string;
  gitConnector: string;
  repo: string;
  schemaFile: string; // root change log (= changelogs[0])
  changelogs: string[]; // full changelog[] list, applied in order
  migrationType: MigrationType;
  changeContext: string;
  associatedService: string; // id of the application service
  hardDependency: boolean;
  // DBOps module fields (DB Schema edit form)
  connectType: "Connector" | "Harness Code" | "Custom Shell";
  usePercona: boolean;
  primaryInstance: string; // Infra id of the primary DB instance
  cpuLimit: string;
  memoryLimit: string;
};

export type ServiceInput = Omit<Service, "id" | "createdAt" | "modifiedAt">;

const DAY = 86400000;
const BASE = new Date("2026-11-30T10:00:00Z").getTime();

const blank = {
  gitConnector: "",
  repo: "",
  schemaFile: "",
  changelogs: [],
  migrationType: "Liquibase" as MigrationType,
  changeContext: "",
  associatedService: "",
  hardDependency: false,
  manifestId: "changelog",
  configured: true,
  connectType: "Connector" as Service["connectType"],
  usePercona: false,
  primaryInstance: "",
  cpuLimit: "",
  memoryLimit: "",
};

const seed: Service[] = [
  { ...blank, name: "book-keeper", id: "bookkeeper", description: "", type: "DBOps Service", source: "inline", gitConnector: "inventory", repo: "inventory", schemaFile: "database/changelog-master.yaml", changelogs: ["database/changelog-master.yaml"], associatedService: "deploy", hardDependency: true, primaryInstance: "goodinstance", createdAt: BASE - 40 * DAY, modifiedAt: BASE - 21 * DAY },
  { ...blank, name: "productcatelog", id: "productcatelog", description: "", type: "DBOps Service", source: "inline", gitConnector: "inventory", repo: "catalog", schemaFile: "database/changelog-master.yaml", changelogs: ["database/changelog-master.yaml"], createdAt: BASE - 80 * DAY, modifiedAt: BASE - 60 * DAY },
  { ...blank, name: "deploy app", id: "deploy_app", description: "", type: "Kubernetes", source: "inline", createdAt: BASE - 256 * DAY, modifiedAt: BASE - 3 * DAY },
  { ...blank, name: "deploy", id: "deploy", description: "", type: "Kubernetes", source: "inline", createdAt: BASE - 260 * DAY, modifiedAt: BASE - 4 * DAY },
  { ...blank, name: "DB", id: "dcsf", description: "", type: "Kubernetes", source: "inline", createdAt: BASE - 270 * DAY, modifiedAt: BASE - 5 * DAY },
];

export const slug = (n: string) => n.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");

export type Pipeline = { id: string; name: string; createdAt: number; modifiedAt: number; seeded: boolean };
const seedPipelines: Pipeline[] = [
  { id: "prod_release_pipeline", name: "prod release pipeline", createdAt: BASE - 20 * DAY, modifiedAt: BASE - 2 * DAY, seeded: true },
];

const seedEnvs: Environment[] = [
  {
    id: "dsfd",
    name: "production",
    type: "Production",
    infras: [
      { id: "DemoGKE", name: "Demo-GKE", kind: "Kubernetes", connector: "gke_connector", namespace: "default", refType: "Git Branch", ref: "", context: "", properties: [] },
      { id: "goodinstance", name: "good-instance", kind: "DB Instance", connector: "Postgres", namespace: "", refType: "Git Branch", ref: "main", context: "good", properties: [], schemaId: "bookkeeper", lastTag: "v1.0.0", updatedAt: BASE - 8 * DAY },
      { id: "badinstance", name: "bad-instance", kind: "DB Instance", connector: "Postgres", namespace: "", refType: "Git Branch", ref: "main", context: "bad", properties: [], schemaId: "bookkeeper", lastTag: "v1.0.1", updatedAt: BASE - 8 * DAY },
    ],
  },
];

export const blankInfra = { connector: "", namespace: "default", refType: "Git Branch" as Infra["refType"], ref: "main", context: "", properties: [] as Infra["properties"] };

export type DbInstanceRef = Infra & { envId: string; envName: string };

type Store = {
  environments: Environment[];
  addEnvironment: (name: string, type: Environment["type"]) => Environment;
  upsertInfra: (envId: string, infra: Infra) => void;
  removeInfra: (envId: string, infraId: string) => void;
  pipelines: Pipeline[];
  addPipeline: (name: string) => Pipeline;
  services: Service[];
  hydrated: boolean;
  upsert: (s: Service) => void;
  remove: (id: string) => void;
  uniqueId: (name: string) => string;
};

const Ctx = createContext<Store | null>(null);
const KEY = "mock-services-v4";
const EKEY = "mock-envs-v2";
const PKEY = "mock-pipelines-v1";

export function ServicesProvider({ children }: { children: ReactNode }) {
  const [services, setServices] = useState<Service[]>(seed);
  const [pipelines, setPipelines] = useState<Pipeline[]>(seedPipelines);
  const [environments, setEnvironments] = useState<Environment[]>(seedEnvs);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setServices((JSON.parse(raw) as Service[]).map((x) => ({ ...blank, ...x, changelogs: x.changelogs ?? (x.schemaFile ? [x.schemaFile] : []), configured: x.configured ?? true })));
      const er = localStorage.getItem(EKEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (er) setEnvironments(JSON.parse(er));
      const pr = localStorage.getItem(PKEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (pr) setPipelines(JSON.parse(pr));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(services));
  }, [services, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(PKEY, JSON.stringify(pipelines));
  }, [pipelines, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(EKEY, JSON.stringify(environments));
  }, [environments, hydrated]);

  const addEnvironment = useCallback(
    (name: string, type: Environment["type"]) => {
      const base = slug(name) || "env";
      let id = base;
      for (let i = 1; environments.some((e) => e.id === id); i++) id = `${base}_${i}`;
      const env: Environment = { id, name, type, infras: [] };
      setEnvironments((prev) => [...prev, env]);
      return env;
    },
    [environments],
  );
  const upsertInfra = useCallback((envId: string, infra: Infra) => {
    setEnvironments((prev) =>
      prev.map((e) =>
        e.id !== envId ? e : { ...e, infras: e.infras.some((i) => i.id === infra.id) ? e.infras.map((i) => (i.id === infra.id ? infra : i)) : [...e.infras, infra] },
      ),
    );
  }, []);
  const removeInfra = useCallback((envId: string, infraId: string) => {
    setEnvironments((prev) => prev.map((e) => (e.id === envId ? { ...e, infras: e.infras.filter((i) => i.id !== infraId) } : e)));
  }, []);

  const addPipeline = useCallback(
    (name: string) => {
      const base = slug(name) || "pipeline";
      let id = base;
      for (let i = 1; pipelines.some((p) => p.id === id); i++) id = `${base}_${i}`;
      const p: Pipeline = { id, name, createdAt: Date.now(), modifiedAt: Date.now(), seeded: false };
      setPipelines((prev) => [p, ...prev]);
      return p;
    },
    [pipelines],
  );

  const upsert = useCallback((s: Service) => {
    setServices((prev) => (prev.some((x) => x.id === s.id) ? prev.map((x) => (x.id === s.id ? s : x)) : [s, ...prev]));
  }, []);
  const remove = useCallback((id: string) => setServices((prev) => prev.filter((x) => x.id !== id)), []);
  const uniqueId = useCallback(
    (name: string) => {
      const base = slug(name) || "service";
      let id = base;
      for (let i = 1; services.some((s) => s.id === id); i++) id = `${base}_${i}`;
      return id;
    },
    [services],
  );

  return <Ctx.Provider value={{ environments, addEnvironment, upsertInfra, removeInfra, services, hydrated, upsert, remove, uniqueId, pipelines, addPipeline }}>{children}</Ctx.Provider>;
}

export function useServices() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useServices outside provider");
  return c;
}

/** All DB Instance infrastructure across environments. */
export function useDbInstances(schemaId?: string): DbInstanceRef[] {
  const { environments } = useServices();
  return environments.flatMap((e) => e.infras.filter((i) => i.kind === "DB Instance" && (!schemaId || !i.schemaId || i.schemaId === schemaId)).map((i) => ({ ...i, envId: e.id, envName: e.name })));
}
