export const RUNS = [
  { id: 42, status: "ROLLED BACK", when: "just now", dur: "1m 4s", trigger: "Rollback triggered manually" },
  { id: 41, status: "SUCCESS", when: "2 hours ago", dur: "2m 19s", trigger: "This execution was triggered manually" },
  { id: 40, status: "FAILED", when: "2 hours ago", dur: "1m 7s", trigger: "This execution was triggered manually" },
  { id: 39, status: "FAILED", when: "2 hours ago", dur: "17s", trigger: "This execution was triggered manually" },
  { id: 38, status: "FAILED", when: "1 day ago", dur: "2m 59s", trigger: "This execution was triggered manually" },
];
export const badge = (s: string) =>
  s === "SUCCESS" ? "bg-[#d8f5e2] text-[#1a7f3c]" : s === "FAILED" ? "bg-[#fde8e8] text-[#c0262d]" : "bg-[#eef0f6] text-[#4a4c63]";
