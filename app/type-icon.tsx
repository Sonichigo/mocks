import { Icon, K8s, icons } from "./icons";
import type { ServiceType } from "./store";

export default function TypeIcon({ type, className = "size-[22px]" }: { type: ServiceType; className?: string }) {
  if (type === "AI Service")
    return (
      <Icon className={`${className} text-[#9b59c4]`}>
        <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
        <path d="M18 16l.7 1.8L20.5 18.5l-1.8.7L18 21l-.7-1.8-1.8-.7 1.8-.7z" />
      </Icon>
    );
  if (type === "DBOps Service") return <Icon className={`${className} text-[#0b8a6a]`}>{icons.database}</Icon>;
  return <K8s className={className} />;
}
