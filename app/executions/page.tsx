import Sidebar from "../sidebar";
import ExecutionsView from "./executions-view";

export default function ExecutionsPage() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active="Executions" />
      <ExecutionsView />
    </div>
  );
}
