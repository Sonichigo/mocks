export type CsState = "deployed" | "tag" | "failed" | "none" | "rolled";
export const hash = (str: string) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const stateOf = (cs: string, inst: string): CsState => (["deployed", "deployed", "tag", "deployed", "failed", "none", "rolled"] as CsState[])[hash(cs + inst) % 7];

export const stateMeta: Record<CsState, { label: string; node: React.ReactNode }> = {
  deployed: { label: "Successfully Deployed", node: <span className="inline-grid size-4 place-items-center rounded-full bg-[#2e9e4f] text-[10px] leading-none text-white">✓</span> },
  tag: { label: "Deployed with tag", node: <span className="inline-grid size-4 place-items-center rounded-full bg-[#2e9e4f] text-[9px] leading-none text-white ring-2 ring-[#bfe6c9]">⌖</span> },
  failed: { label: "Deployment Failed", node: <span className="text-[14px] leading-none text-[#d9382c]">▲</span> },
  none: { label: "Not Deployed", node: <span className="text-muted">–</span> },
  rolled: { label: "Rolled Back", node: <span className="text-[14px] leading-none text-[#4a4c63]">↺</span> },
};

