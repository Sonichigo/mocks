import type { ReactNode } from "react";

export function Icon({ children, className = "size-[18px]" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {children}
    </svg>
  );
}

export const icons: Record<string, ReactNode> = {
  overview: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  start: <><path d="M4 12h12" /><path d="M12 6l6 6-6 6" /></>,
  pipelines: <><path d="M4 6h6M4 12h10M4 18h6" /><circle cx="17" cy="6" r="2" /><circle cx="19" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></>,
  executions: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M10 9l5 3-5 3z" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></>,
  env: <><circle cx="8" cy="8" r="4" /><circle cx="16" cy="16" r="4" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  box: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 12l8-4.5M12 12L4 7.5M12 12v9" /></>,
  grid: <><rect x="3" y="3" width="8" height="8" /><rect x="13" y="3" width="8" height="8" /><rect x="3" y="13" width="8" height="8" /><rect x="13" y="13" width="8" height="8" /></>,
  org: <><rect x="9" y="3" width="6" height="5" /><rect x="3" y="16" width="6" height="5" /><rect x="15" y="16" width="6" height="5" /><path d="M12 8v4M6 16v-4h12v4" /></>,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 21h4" /></>,
  help: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21l4-4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  chevDown: <path d="M6 9l6 6 6-6" />,
  chevRight: <path d="M9 6l6 6-6 6" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></>,
  pencil: <><path d="M4 20l1-4L16 5l3 3L8 19z" /></>,
  close: <path d="M5 5l14 14M19 5L5 19" />,
  sort: <><path d="M8 4v16M4 16l4 4 4-4M16 20V4M12 8l4-4 4 4" /></>,
  database: <><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6" /></>,
  git: <><circle cx="8" cy="7" r="2" /><circle cx="8" cy="17" r="2" /><circle cx="17" cy="9" r="2" /><path d="M8 9v6M17 11c0 3-9 2-9 4" /></>,
  arrowLeft: <><path d="M19 12H5M11 6l-6 6 6 6" /></>,
  arrowRight: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
};

export function K8s({ className = "size-[22px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 1.5l8.6 4.1 2.1 9.3-6 7.5H7.3l-6-7.5 2.1-9.3z" fill="#326ce5" />
      <circle cx="12" cy="12.2" r="3.3" fill="none" stroke="#fff" strokeWidth="1.4" />
      <path d="M12 5.5v3.4M12 15.5v3.2M6.2 8.8l2.9 1.7M14.9 13.9l2.9 1.7M17.8 8.8l-2.9 1.7M9.1 13.9l-2.9 1.7" stroke="#fff" strokeWidth="1.4" />
    </svg>
  );
}
