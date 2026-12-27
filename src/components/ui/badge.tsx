import { cn } from "@/lib/cn";

const TONES = {
  green: "bg-leaf-tint text-leaf-dark",
  amber: "bg-marigold-tint text-[#7a4d00]",
  red: "bg-brick-tint text-brick",
  blue: "bg-sky-tint text-sky",
  gray: "bg-line/60 text-muted",
} as const;
type Tone = keyof typeof TONES;

export const Badge = ({ tone = "gray", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) => (
  <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-sm font-semibold whitespace-nowrap", TONES[tone], className)}>
    {children}
  </span>
);

const STATUS: Record<string, [Tone, string]> = {
  pending: ["amber", "Pending"],
  approved: ["green", "Approved"],
  active: ["green", "Active"],
  rejected: ["red", "Rejected"],
  sold: ["blue", "Sold"],
  confirmed: ["blue", "Confirmed"],
  shipped: ["blue", "Shipped"],
  delivered: ["green", "Delivered"],
  cancelled: ["gray", "Cancelled"],
  refunded: ["gray", "Refunded"],
  unpaid: ["amber", "Unpaid"],
  paid: ["green", "Paid"],
  failed: ["red", "Failed"],
  requested: ["amber", "Refund requested"],
  declined: ["red", "Refund declined"],
};

export function StatusBadge({ status }: { status: string }) {
  const [tone, label] = STATUS[status] ?? ["gray", status];
  return <Badge tone={tone}>{label}</Badge>;
}
