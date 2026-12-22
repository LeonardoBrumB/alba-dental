import type { Treatment } from "@/config/clinic";

export const TOOTH_PATH =
  "M100 22C72 8 30 18 28 62c-1 30 14 46 18 78 4 38 6 82 26 82 18 0 16-52 28-52s10 52 28 52c20 0 22-44 26-82 4-32 19-48 18-78-2-44-44-54-72-40Z";

export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 240" className={className}>
      <path d={TOOTH_PATH} fill="currentColor" />
    </svg>
  );
}

export function TreatmentIcon({ icon, className = "size-7" }: { icon: Treatment["icon"]; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={className}>
      {icon === "check" && (<><path {...p} d="M6 17l6 6 14-15" /><circle {...p} cx="16" cy="16" r="13" /></>)}
      {icon === "spark" && (<><path {...p} d="M16 4v6M16 22v6M4 16h6M22 16h6" /><path {...p} d="M9 9l3 3M20 20l3 3M23 9l-3 3M12 20l-3 3" /></>)}
      {icon === "align" && (<><rect {...p} x="4" y="12" width="6" height="9" rx="2" /><rect {...p} x="13" y="10" width="6" height="11" rx="2" /><rect {...p} x="22" y="12" width="6" height="9" rx="2" /><path {...p} d="M4 25h24" /></>)}
      {icon === "implant" && (<><path {...p} d="M9 5h14l-1 7H10z" /><path {...p} d="M12 14h8M12 18h8M13 22h6M15 26h2" /></>)}
      {icon === "veneer" && (<><path {...p} d="M8 6c4-2 12-2 16 0 1 7 0 14-3 20-2 1-3-4-5-4s-3 5-5 4C8 20 7 13 8 6z" /></>)}
      {icon === "alert" && (<><path {...p} d="M16 4l13 22H3z" /><path {...p} d="M16 13v7M16 24h.01" /></>)}
    </svg>
  );
}
