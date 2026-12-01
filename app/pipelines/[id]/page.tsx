import { Suspense } from "react";
import Sidebar from "../../sidebar";
import PipelineStudio from "./pipeline-studio";

async function Studio({ params }: { params: PageProps<"/pipelines/[id]">["params"] }) {
  const { id } = await params;
  return <PipelineStudio id={id} />;
}

export default function PipelinePage(props: PageProps<"/pipelines/[id]">) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active="Pipelines" />
      <Suspense fallback={<div className="flex-1" />}>
        <Studio params={props.params} />
      </Suspense>
    </div>
  );
}
