import { Suspense } from "react";
import Sidebar from "../../sidebar";
import EnvironmentDetail from "./environment-detail";

async function Detail({ params }: { params: PageProps<"/environments/[id]">["params"] }) {
  const { id } = await params;
  return <EnvironmentDetail id={id} />;
}

export default function EnvironmentPage(props: PageProps<"/environments/[id]">) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active="Environments" />
      <Suspense fallback={<div className="flex-1" />}>
        <Detail params={props.params} />
      </Suspense>
    </div>
  );
}
