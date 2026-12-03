import { Suspense } from "react";
import Sidebar from "../../sidebar";
import ExecutionDetail from "./execution-detail";

async function Detail({ params }: { params: PageProps<"/executions/[id]">["params"] }) {
  const { id } = await params;
  return <ExecutionDetail id={id} />;
}

export default function ExecutionPage(props: PageProps<"/executions/[id]">) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active="Executions" />
      <Suspense fallback={<div className="flex-1" />}>
        <Detail params={props.params} />
      </Suspense>
    </div>
  );
}
