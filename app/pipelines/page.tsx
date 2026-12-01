import Sidebar from "../sidebar";
import PipelinesView from "./pipelines-view";

export default function PipelinesPage() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active="Pipelines" />
      <PipelinesView />
    </div>
  );
}
