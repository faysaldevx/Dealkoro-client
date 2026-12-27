import Link from "next/link";
import { cn } from "@/lib/cn";

type Stat = { label: string; value: string | number; href?: string; alert?: boolean };

// The first figure is the one that matters most, so it gets the most room.
export function Stats({ lead, items }: { lead: Stat; items: Stat[] }) {
  const Tile = ({ stat }: { stat: Stat }) => (
    <>
      <dt className="text-sm text-muted">{stat.label}</dt>
      <dd className={cn("font-display text-2xl font-bold", stat.alert && Number(stat.value) > 0 && "text-brick")}>
        {stat.href ? <Link href={stat.href} className="hover:underline">{stat.value}</Link> : stat.value}
      </dd>
    </>
  );
  return (
    <dl className="grid overflow-hidden rounded-card bg-white shadow-card lg:grid-cols-[1fr_2.4fr]">
      <div className="flex flex-col justify-center bg-leaf px-6 py-6 text-white">
        <dt className="text-white/85">{lead.label}</dt>
        <dd className="font-display text-4xl font-extrabold">{lead.value}</dd>
      </div>
      <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
        {items.map((stat) => <div key={stat.label} className="bg-white px-5 py-4 max-sm:last:odd:col-span-2"><Tile stat={stat} /></div>)}
      </div>
    </dl>
  );
}

export const Panel = ({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) => (
  <section className={cn("rounded-card bg-white p-5 shadow-card", className)}>
    <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-semibold">{title}</h2>{action}</div>
    {children}
  </section>
);
