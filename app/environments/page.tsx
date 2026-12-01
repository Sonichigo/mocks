import Sidebar from "../sidebar";
import EnvironmentsView from "./environments-view";

export default function EnvironmentsPage() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active="Environments" />
      <EnvironmentsView />
    </div>
  );
}
