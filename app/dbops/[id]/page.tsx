import { Suspense } from "react";
import { DbopsSchemaShell } from "./schema-shell";
import InstancesView from "../instances-view";

async function Inner({ params }: { params: PageProps<"/dbops/[id]">["params"] }) {
  const { id } = await params;
  return (
    <DbopsSchemaShell id={id} active="instances">
      <InstancesView id={id} />
    </DbopsSchemaShell>
  );
}

export default function Page(props: PageProps<"/dbops/[id]">) {
  return (
    <Suspense fallback={<div className="h-screen" />}>
      <Inner params={props.params} />
    </Suspense>
  );
}
