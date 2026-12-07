import { Suspense } from "react";
import { DbopsSchemaShell } from "../schema-shell";
import StateView from "./state-view";

async function Inner({ params, searchParams }: { params: PageProps<"/dbops/[id]/state">["params"]; searchParams: PageProps<"/dbops/[id]/state">["searchParams"] }) {
  const { id } = await params;
  const sp = await searchParams;
  const inst = typeof sp.instance === "string" ? sp.instance : undefined;
  return (
    <DbopsSchemaShell id={id} active="state">
      <StateView id={id} initial={inst} />
    </DbopsSchemaShell>
  );
}

export default function Page(props: PageProps<"/dbops/[id]/state">) {
  return (
    <Suspense fallback={<div className="h-screen" />}>
      <Inner params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}
