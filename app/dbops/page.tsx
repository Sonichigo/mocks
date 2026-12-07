import DbopsShell from "./dbops-shell";
import SchemasView from "./schemas-view";

export default function DbopsPage() {
  return (
    <DbopsShell active="schemas">
      <SchemasView />
    </DbopsShell>
  );
}
