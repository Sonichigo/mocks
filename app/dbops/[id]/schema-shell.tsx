"use client";

import type { ReactNode } from "react";
import { useServices } from "../../store";
import DbopsShell from "../dbops-shell";

export function DbopsSchemaShell({ id, active, children }: { id: string; active: "instances" | "state"; children: ReactNode }) {
  const { services } = useServices();
  const s = services.find((x) => x.id === id);
  return <DbopsShell active={active} schema={{ id, name: s?.name ?? id }}>{children}</DbopsShell>;
}
