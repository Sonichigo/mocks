import Sidebar from "./sidebar";
import ServicesView from "./services-view";

export default function Home() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar active="Services" />
      <ServicesView />
    </div>
  );
}
