import { Suspense } from "react";
import Sidebar from "../../sidebar";
import ServiceDetail from "./service-detail";

async function Detail({ params }: { params: PageProps<"/services/[id]">["params"] }) {
  const { id } = await params;
  return <ServiceDetail id={id} />;
}

export default function ServicePage(props: PageProps<"/services/[id]">) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active="Services" />
      <Suspense fallback={<div className="flex-1" />}>
        <Detail params={props.params} />
      </Suspense>
    </div>
  );
}
